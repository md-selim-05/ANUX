import { connectToDb } from "@/lib/dbConnect";
import { databaseId } from "@/schemas/similarQuestionSchema";
import { NextResponse } from "next/server";
import { prisma, serializeForApi } from "@/lib/prisma";
import { getToken } from "next-auth/jwt";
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
        const { userId } = await req.json();
        if (!userId) {
            return NextResponse.json({
                success: false,
                message: "User id is required"
            }, { status: 400 });
        }
        const parsedData = databaseId.safeParse(userId);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                message: parsedData.error.issues[0].message
            }, { status: 400 });
        }
        const allSubmissions = await prisma.submission.findMany({
            where: { userId },
            include: { problem: true },
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json({
            success: true,
            message: "All submission are fetched successfully",
            submissions: serializeForApi(allSubmissions.map(({ problem, ...submission }) => ({
                ...submission,
                problemId: problem,
            })))
        }, { status: 200 });
    }
    catch (error) {
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching all solutions"
        }, { status: 500 });
    }
}
