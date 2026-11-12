import { connectToDb } from "@/lib/dbConnect";
import { prisma } from "@/lib/prisma";
import { createProblemValidation } from "@/schemas/createProblemSchema";
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
export async function POST(req) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
        return NextResponse.json({
            success: false,
            message: "Unauthorized"
        }, { status: 400 });
    }
    if (token?.userType !== "admin") {
        return NextResponse.json({
            success: false,
            message: "Only admin can access this routes"
        }, { status: 400 });
    }
    await connectToDb();
    try {
        const body = await req.json();
        const { title, level, description, examples, constraints, testCases, topics, companies } = body;
        // zod validation
        const parsedData = createProblemValidation.safeParse(body);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                message: parsedData.error.issues[0].message,
            }, { status: 400 });
        }
        // this will give us the problem index
        const problemIndex = await prisma.problem.count() + 1;
        // check existing problem
        const existingProblem = await prisma.problem.findUnique({ where: { title: `${problemIndex - 1} ${title}` } });
        if (existingProblem) {
            return NextResponse.json({
                success: false,
                message: "Problem is already exist with this name"
            }, { status: 400 });
        }
        const newProblem = await prisma.problem.create({
            data: {
                title: problemIndex + ". " + title,
                level,
                description,
                examples,
                constraints,
                testCases,
                topics,
                companies,
            },
        });
        return NextResponse.json({
            success: true,
            message: "Problem is added",
            problemId: newProblem.id
        }, { status: 201 });
    }
    catch (error) {
        console.error("Something went wrong while adding problem: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while adding problem"
        }, { status: 500 });
    }
}
