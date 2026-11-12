import { connectToDb } from "@/lib/dbConnect";
import { prisma, serializeForApi } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET(req) {
    await connectToDb();
    try {
        const allProblems = await prisma.problem.findMany({ orderBy: { createdAt: "asc" } });
        if (allProblems.length === 0) {
            return NextResponse.json({
                success: false,
                message: "No problem to show, contact the admin"
            }, { status: 400 });
        }
        return NextResponse.json({
            success: true,
            message: "All the problems found successfully",
            allProblems: serializeForApi(allProblems)
        }, { status: 200 });
    }
    catch (error) {
        console.log("Something went wrong while fetching all problems: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching all problems"
        }, { status: 500 });
    }
}
