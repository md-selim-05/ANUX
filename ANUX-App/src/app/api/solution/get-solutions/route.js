import { connectToDb } from "@/lib/dbConnect";
import { prisma, serializeForApi } from "@/lib/prisma";
import { databaseId } from "@/schemas/similarQuestionSchema";
import { NextResponse } from "next/server";
export async function GET(req) {
    await connectToDb();
    try {
        const { searchParams } = new URL(req.url);
        const problemId = searchParams.get("problemId");
        if (!problemId) {
            return NextResponse.json({
                success: false,
                message: "Submission ID is required",
            }, { status: 400 });
        }
        const parsedData = databaseId.safeParse(problemId);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                message: parsedData.error.issues[0].message,
            }, { status: 400 });
        }
        const allSolutions = await prisma.solution.findMany({
            where: { problemId },
            include: { user: { select: { id: true, username: true, avatar: true } } },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json({
            success: true,
            message: "All solutions are fetched successfully",
            solutions: serializeForApi(allSolutions.map(({ user, ...solution }) => ({
                ...solution,
                userId: user,
            })))
        }, { status: 200 });
    }
    catch (error) {
        console.log("Something went wrong while fetching all solutions: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching all solutions"
        }, { status: 500 });
    }
}
