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
                message: "Problem ID is required",
            }, { status: 400 });
        }
        const parsedData = databaseId.safeParse(problemId);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                message: "Invalid problem ID"
            }, { status: 401 });
        }
        const problem = await prisma.problem.findUnique({ where: { id: problemId } });
        if (!problem) {
            return NextResponse.json({
                success: false,
                message: "Problem not found"
            }, { status: 404 });
        }
        return NextResponse.json({
            success: true,
            message: "Problem found successfully",
            problem: serializeForApi(problem)
        }, { status: 200 });
    }
    catch (error) {
        console.log("Something went wrong while fetching the problem: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching the problem"
        }, { status: 500 });
    }
}
