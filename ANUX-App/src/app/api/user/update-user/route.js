import { connectToDb } from "@/lib/dbConnect";
import { prisma, serializeForApi } from "@/lib/prisma";
import { updateUserValidation } from "@/schemas/updateUserSchema";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
export async function POST(req) {
    await connectToDb();
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
        return NextResponse.json({
            success: false,
            message: "Unauthorized"
        }, { status: 400 });
    }
    try {
        const body = await req.json();
        const parsedData = updateUserValidation.safeParse(body);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                message: parsedData.error.issues[0].message,
            }, { status: 400 });
        }
        const updatedUser = await prisma.user.update({
            where: { id: String(token._id) },
            data: parsedData.data,
            omit: { password: true, verifyCode: true, verifyCodeExpiry: true, forgetPasswordExpiry: true },
        });
        return NextResponse.json({
            success: true,
            message: "User updated successfully",
            user: serializeForApi(updatedUser)
        }, { status: 200 });
    }
    catch (error) {
        console.log("Something went wrong while updating user: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while updating user"
        }, { status: 500 });
    }
}
