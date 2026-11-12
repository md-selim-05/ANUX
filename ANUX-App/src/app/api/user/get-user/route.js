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
    await connectToDb();
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get("userId");
        const user = await prisma.user.findUnique({
            where: { id: userId ?? "" },
            omit: { password: true, verifyCode: true, verifyCodeExpiry: true, forgetPasswordExpiry: true },
            include: { solvedQuestions: true },
        });
        if (!user) {
            return NextResponse.json({
                success: false,
                message: "User not found"
            }, { status: 404 });
        }
        return NextResponse.json({
            success: true,
            message: "User found successfully",
            user: serializeForApi(user)
        }, { status: 200 });
    }
    catch (error) {
        console.log("Something went wrong while fetching the user info: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while fetching the user info"
        }, { status: 500 });
    }
}
