import { connectToDb } from "@/lib/dbConnect";
import { prisma, serializeForApi } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET(req, { params }) {
    await connectToDb();
    try {
        const { solutionId } = await params;
        const solution = await prisma.solution.findUnique({
            where: { id: solutionId },
            include: { user: { select: { id: true, username: true, avatar: true } } },
        });
        if (!solution) {
            return NextResponse.json({
                success: false,
                message: "Solution not found",
            }, { status: 404 });
        }
        return NextResponse.json({
            success: true,
            message: "Solution fetched successfully",
            solution: serializeForApi({
                ...solution,
                userId: solution.user,
            })
        }, { status: 200 });
    }
    catch (error) {
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching solution"
        }, { status: 500 });
    }
}
