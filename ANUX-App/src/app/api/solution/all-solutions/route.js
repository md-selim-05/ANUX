import { connectToDb } from "@/lib/dbConnect";
import { NextResponse } from "next/server";
import { prisma, serializeForApi } from "@/lib/prisma";
export async function GET(req) {
    await connectToDb();
    try {
        const allSolutions = await prisma.solution.findMany({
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
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching all solutions"
        }, { status: 500 });
    }
}
