import { connectToDb } from "@/lib/dbConnect";
import { runJudge0Batch } from "@/lib/judge0ApiFunction";
import { prisma, serializeForApi } from "@/lib/prisma";
import { codeRunValidation } from "@/schemas/codeRunSchema";
import { codeSubmissionValidation } from "@/schemas/codeSubmissionSchema";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
export async function POST(req) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
        return NextResponse.json({
            success: false,
            message: "Unauthorized"
        }, { status: 400 });
    }
    await connectToDb();
    try {
        const body = await req.json();
        const { userId: requestedUserId, language, problemId, sourceCode } = body;
        const { languageId, testCases } = body;
        const parsedData1 = codeSubmissionValidation.safeParse({ userId: requestedUserId, language, sourceCode, problemId });
        if (!parsedData1.success) {
            return NextResponse.json({
                success: false,
                message: parsedData1.error.issues[0].message
            }, { status: 400 });
        }
        if (typeof token._id !== "string" || parsedData1.data.userId !== token._id) {
            return NextResponse.json({
                success: false,
                message: "You can only submit code for your own account.",
            }, { status: 403 });
        }
        const parsedData2 = codeRunValidation.safeParse({ sourceCode, languageId, testCases });
        if (!parsedData2.success) {
            return NextResponse.json({
                success: false,
                message: parsedData2.error.issues[0].message
            }, { status: 400 });
        }
        const { userId } = parsedData1.data;
        const { language: validatedLanguage, problemId: validatedProblemId, sourceCode: validatedSourceCode } = parsedData1.data;
        const { languageId: validatedLanguageId, testCases: validatedTestCases } = parsedData2.data;
        // run code using judge api
        const apiResponse = await runJudge0Batch(validatedSourceCode, validatedLanguageId, validatedTestCases);
        if (!apiResponse.success) {
            console.log("Error in api response: ", apiResponse.result);
            return NextResponse.json({
                success: false,
                message: apiResponse.result,
            }, { status: 400 });
        }
        let currentStatus = "Accepted";
        let sumOfTime = 0;
        let sumOfMemory = 0;
        for (let i = 0; i < apiResponse.result.length; i++) {
            sumOfTime += Number(apiResponse.result[i].time) || 0;
            sumOfMemory += Number(apiResponse.result[i].memory) || 0;
            if (apiResponse.result[i].status.description !== "Accepted") {
                currentStatus = apiResponse.result[i].status.description;
                break;
            }
        }
        const [problem, user] = await Promise.all([
            prisma.problem.findUnique({ where: { id: validatedProblemId }, select: { id: true } }),
            prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
        ]);
        if (!problem) {
            return NextResponse.json({
                success: false,
                message: "Problem not found",
            }, { status: 404 });
        }
        if (!user) {
            return NextResponse.json({
                success: false,
                message: "User not found",
            }, { status: 404 });
        }
        const newSubmission = await prisma.$transaction(async (transaction) => {
            const submission = await transaction.submission.create({
                data: {
                    userId,
                    status: currentStatus,
                    language: validatedLanguage,
                    time: sumOfTime / apiResponse.result.length,
                    memory: (sumOfMemory / apiResponse.result.length) / 1024,
                    sourceCode: validatedSourceCode,
                    problemId: validatedProblemId,
                },
            });
            if (currentStatus === "Accepted") {
                const alreadySolved = await transaction.user.findFirst({
                    where: { id: userId, solvedQuestions: { some: { id: validatedProblemId } } },
                    select: { id: true },
                });
                if (!alreadySolved) {
                    await transaction.user.update({
                        where: { id: userId },
                        data: {
                            solvedProblems: { increment: 1 },
                            solvedQuestions: { connect: { id: validatedProblemId } },
                        },
                    });
                }
            }
            return submission;
        });
        return NextResponse.json({
            success: true,
            message: "Your code submitted successfully",
            submissionOutput: serializeForApi(newSubmission)
        }, { status: 201 });
    }
    catch (error) {
        console.error("Something went wrong during code submitting: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong during code submitting"
        }, { status: 500 });
    }
}
