import { connectToDb } from "@/lib/dbConnect";
import { prisma } from "@/lib/prisma";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import { z } from "zod";
const progressSchema = z.object({
    phaseIndex: z.number().int().min(0).max(11),
    topicIndex: z.number().int().min(0).max(7),
    completed: z.boolean(),
});
export async function PATCH(request) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
    if (typeof token?._id !== "string") {
        return NextResponse.json({ success: false, message: "Please sign in to update your progress." }, { status: 401 });
    }
    try {
        const input = progressSchema.safeParse(await request.json());
        if (!input.success) {
            return NextResponse.json({ success: false, message: input.error.issues[0]?.message ?? "Invalid progress update." }, { status: 400 });
        }
        await connectToDb();
        const user = await prisma.user.findUnique({
            where: { id: token._id },
            select: { learningPlan: true },
        });
        const learningPlan = user?.learningPlan;
        const topic = learningPlan?.phases[input.data.phaseIndex]?.topics[input.data.topicIndex];
        if (!user || !topic) {
            return NextResponse.json({ success: false, message: "That learning topic could not be found." }, { status: 404 });
        }
        topic.completed = input.data.completed;
        await prisma.user.update({
            where: { id: token._id },
            data: { learningPlan: JSON.parse(JSON.stringify(learningPlan)) },
        });
        return NextResponse.json({ success: true, completed: topic.completed });
    }
    catch (error) {
        console.error("Could not update learning progress:", error);
        return NextResponse.json({ success: false, message: "We couldn't save your progress. Please try again." }, { status: 500 });
    }
}
