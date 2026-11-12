import { NextResponse } from "next/server";
import { emailValidation } from "@/schemas/forgetPasswordSchema";
import { prisma } from "@/lib/prisma";
import { sendForgetPasswordVerificationEmail } from "@/helpers/sendForgetPasswordVerificationEmail";
import { connectToDb } from "@/lib/dbConnect";
export async function POST(req) {
    await connectToDb();
    try {
        const { email } = await req.json();
        if (!email) {
            return NextResponse.json({
                success: false,
                message: "Email is required"
            }, { status: 400 });
        }
        const parseData = emailValidation.safeParse({ email });
        if (!parseData.success) {
            return NextResponse.json({
                success: false,
                message: parseData.error.issues[0].message
            }, { status: 400 });
        }
        const user = await prisma.user.findUnique({ where: { email: String(email).trim().toLowerCase() } });
        if (!user) {
            return NextResponse.json({
                success: false,
                message: "User not found"
            }, { status: 404 });
        }
        const verifyCode = Math.floor(10000 + Math.random() * 900000).toString();
        await prisma.user.update({
            where: { id: user.id },
            data: {
                forgetPasswordExpiry: new Date(Date.now() + 5 * 60 * 1000),
                verifyCode,
            },
        });
        const emailResponse = await sendForgetPasswordVerificationEmail(user.email, user.username, verifyCode);
        if (!emailResponse.success) {
            return NextResponse.json({
                success: false,
                message: emailResponse.message
            }, { status: 500 });
        }
        return NextResponse.json({
            success: true,
            message: "Email send successfully",
        }, { status: 200 });
    }
    catch (error) {
        console.error("Something went wrong while sending forget password email: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while sending forget password email"
        }, { status: 500 });
    }
}
