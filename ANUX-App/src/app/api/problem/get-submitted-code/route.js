import { connectToDb } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma, serializeForApi } from "@/lib/prisma";
export async function GET(req) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
        return NextResponse.json({
            success: false,
            message: "Unauthorized"
        }, { status: 400 });
    }
    const { searchParams } = new URL(req.url);
    const problemId = searchParams.get("problemId");
    if (!problemId) {
        return NextResponse.json({
            success: false,
            message: "Required problemId"
        }, { status: 400 });
    }
    await connectToDb();
    try {
        const existedProblem = await prisma.problem.findUnique({ where: { id: problemId } });
        if (!existedProblem) {
            return NextResponse.json({
                success: false,
                message: "Problem not found"
            }, { status: 404 });
        }
        const submittedCodes = await prisma.submission.findMany({
            where: { userId: String(token._id), problemId },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json({
            success: true,
            message: "Submission fetched successfully",
            submissions: serializeForApi(submittedCodes)
        });
    }
    catch (error) {
        console.error("Something went wrong while fetching submissions for this problem: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching submissions for this problem"
        }, { status: 500 });
    }
}
