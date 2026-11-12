import { connectToDb } from "@/lib/dbConnect";
import { prisma } from "@/lib/prisma";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { z } from "zod";
export const runtime = "nodejs";
export const maxDuration = 60;
const goalSchema = z.object({
    goal: z.string().trim().min(8).max(240),
});
const generatedPlanSchema = z.object({
    goal: z.string().min(1).max(240),
    total_weeks: z.number().int().min(1).max(104),
    hours_per_day: z.number().min(0.25).max(16),
    phases: z.array(z.object({
        title: z.string().min(1).max(100),
        weeks: z.number().int().min(1).max(104),
        focus: z.string().min(1).max(500),
        topics: z.array(z.object({
            name: z.string().min(1).max(100),
            focus: z.string().min(1).max(300),
            problems: z.number().int().min(0).max(100),
            difficulty: z.enum(["Easy", "Medium", "Hard"]),
        })).min(3).max(6),
    })).min(1).max(12),
}).superRefine((plan, context) => {
    const phaseWeeks = plan.phases.reduce((sum, phase) => sum + phase.weeks, 0);
    if (phaseWeeks !== plan.total_weeks) {
        context.addIssue({
            code: "custom",
            path: ["total_weeks"],
            message: "The phase durations must add up to the total plan duration.",
        });
    }
});
const preferredModels = ["gpt-oss-120b", "llama-3.3-70b", "qwen3", "llama-4", "llama-3.1-8b", "gpt-oss-20b"];
const excludedModels = ["whisper", "guard", "tts", "playai", "orpheus", "compound", "embed", "safeguard"];
async function getChatModel(apiKey) {
    const configuredModel = process.env.GROQ_MODEL;
    if (configuredModel)
        return configuredModel;
    const response = await fetch("https://api.groq.com/openai/v1/models", {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok)
        throw new Error(`Groq model discovery failed (${response.status}).`);
    const body = await response.json();
    const modelIds = (body.data ?? [])
        .map((model) => model.id)
        .filter((id) => !excludedModels.some((excluded) => id.toLowerCase().includes(excluded)));
    for (const preferred of preferredModels) {
        const match = modelIds.find((id) => id.toLowerCase().includes(preferred));
        if (match)
            return match;
    }
    if (modelIds[0])
        return modelIds[0];
    throw new Error("No chat models are available for this Groq API key.");
}
function normalize(value) {
    return value.toLowerCase().replace(/[^a-z0-9+#]+/g, " ").trim();
}
function attachProblems(topics, problems) {
    return topics.map((topic) => {
        const topicWords = normalize(topic.name).split(/\s+/).filter((word) => word.length > 2);
        const ranked = problems.map((problem) => {
            const title = normalize(problem.title);
            const tags = normalize(problem.topics);
            const score = topicWords.reduce((total, word) => {
                if (tags.split(" ").includes(word))
                    return total + 3;
                if (title.split(" ").includes(word))
                    return total + 2;
                if (tags.includes(word) || title.includes(word))
                    return total + 1;
                return total;
            }, 0) + (problem.level.toLowerCase() === topic.difficulty.toLowerCase() ? 2 : 0);
            return { problem, score };
        }).filter(({ score }) => score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, topic.targetProblems);
        return ranked.map(({ problem }) => ({
            problemId: problem.id,
            title: problem.title,
            level: problem.level,
        }));
    });
}
async function getAuthenticatedUserId(request) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    return typeof token?._id === "string" ? token._id : null;
}
export async function GET(request) {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
        return NextResponse.json({ success: false, message: "Please sign in to view your learning plan." }, { status: 401 });
    }
    try {
        await connectToDb();
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { learningPlan: true, solvedQuestions: { select: { id: true } } },
        });
        if (!user) {
            return NextResponse.json({ success: false, message: "Your account could not be found." }, { status: 404 });
        }
        const since = new Date();
        since.setUTCDate(since.getUTCDate() - 364);
        const activity = await prisma.$queryRaw `
            SELECT to_char(date_trunc('day', "createdAt" AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
                   COUNT(*)::int AS count
            FROM "Submission"
            WHERE "userId" = ${userId} AND "createdAt" >= ${since}
            GROUP BY 1
        `;
        return NextResponse.json({
            success: true,
            learningPlan: user.learningPlan ?? null,
            solvedProblemIds: user.solvedQuestions.map(({ id }) => id),
            activity: Object.fromEntries(activity.map(({ day, count }) => [day, count])),
        });
    }
    catch (error) {
        console.error("Could not load learning plan:", error);
        return NextResponse.json({ success: false, message: "We couldn't load your learning dashboard. Please try again." }, { status: 500 });
    }
}
export async function POST(request) {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
        return NextResponse.json({ success: false, message: "Please sign in to create a learning plan." }, { status: 401 });
    }
    if (!process.env.GROQ_API_KEY) {
        return NextResponse.json({
            success: false,
            message: "AI planning isn't configured yet. Add GROQ_API_KEY to the ANUX app's server environment.",
        }, { status: 503 });
    }
    try {
        const body = await request.json();
        const input = goalSchema.safeParse(body);
        if (!input.success) {
            return NextResponse.json({ success: false, message: input.error.issues[0]?.message ?? "Enter a learning goal." }, { status: 400 });
        }
        const apiKey = process.env.GROQ_API_KEY;
        const model = await getChatModel(apiKey);
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model,
                temperature: 0.3,
                max_completion_tokens: 4000,
                response_format: { type: "json_object" },
                messages: [
                    {
                        role: "system",
                        content: `You are the AI learning coach from the AI Learning Platform. Return only a JSON object with this shape:
{"reply":"short encouraging summary","plan":{"goal":"...","total_weeks":8,"hours_per_day":1,"phases":[{"title":"...","weeks":2,"focus":"...","topics":[{"name":"...","focus":"...","problems":4,"difficulty":"Easy"}]}]}}
Create 4-8 practical phases with 3-6 topics each. Phase weeks must add up exactly to total_weeks. Infer the timeframe from the user's goal (2 months is 8 weeks), and use a realistic daily study estimate if not stated. Keep the requested subject and level central. Each topic must name a concrete concept and estimate a number of practice problems. difficulty must be Easy, Medium, or Hard.`,
                    },
                    { role: "user", content: input.data.goal },
                ],
            }),
            signal: AbortSignal.timeout(60000),
        });
        if (!response.ok) {
            const upstream = await response.text();
            console.error(`Groq plan generation failed (${response.status}):`, upstream.slice(0, 1000));
            return NextResponse.json({ success: false, message: "The AI coach couldn't create a plan right now. Please try again shortly." }, { status: 502 });
        }
        const result = await response.json();
        const content = result.choices?.[0]?.message?.content;
        if (!content)
            throw new Error("The AI coach returned an empty response.");
        const generated = JSON.parse(content);
        const parsedPlan = generatedPlanSchema.safeParse(generated.plan);
        if (!parsedPlan.success) {
            console.error("The AI coach returned an invalid plan:", parsedPlan.error.issues);
            return NextResponse.json({ success: false, message: "The AI coach returned an incomplete plan. Please try again." }, { status: 502 });
        }
        await connectToDb();
        const problems = await prisma.problem.findMany({
            select: { id: true, title: true, level: true, topics: true },
        });
        const topics = parsedPlan.data.phases.flatMap((phase) => phase.topics.map((topic) => ({
            name: topic.name,
            focus: topic.focus,
            targetProblems: topic.problems,
            difficulty: topic.difficulty,
            problems: [],
            completed: false,
        })));
        const matched = attachProblems(topics, problems);
        let topicIndex = 0;
        const plan = {
            goal: parsedPlan.data.goal,
            totalWeeks: parsedPlan.data.total_weeks,
            hoursPerDay: parsedPlan.data.hours_per_day,
            startDate: new Date(),
            phases: parsedPlan.data.phases.map((phase) => ({
                title: phase.title,
                weeks: phase.weeks,
                focus: phase.focus,
                topics: phase.topics.map(() => ({
                    ...topics[topicIndex],
                    problems: matched[topicIndex++],
                })),
            })),
        };
        const learningPlan = JSON.parse(JSON.stringify(plan));
        const user = await prisma.user.update({
            where: { id: userId },
            data: { learningPlan },
            select: { learningPlan: true },
        });
        if (!user) {
            return NextResponse.json({ success: false, message: "Your account could not be found." }, { status: 404 });
        }
        return NextResponse.json({ success: true, learningPlan: user.learningPlan }, { status: 201 });
    }
    catch (error) {
        console.error("Could not create learning plan:", error);
        return NextResponse.json({ success: false, message: "We couldn't create your plan. Please check the AI service and try again." }, { status: 500 });
    }
}
