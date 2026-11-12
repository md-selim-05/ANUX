import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/helpers/sendVerificationEmail";
import { connectToDb } from "@/lib/dbConnect";
import { signUpValidation } from "@/schemas/signUpSchema";
export async function POST(req) {
    await connectToDb();
    try {
        const body = await req.json();
        const { username, email, password } = body;
        if (!username || !email || !password) {
            return NextResponse.json({
                success: false,
                message: "All fields are required"
            }, { status: 400 });
        }
        // zod validation
        const parsedData = signUpValidation.safeParse(body);
        if (!parsedData.success) {
            return NextResponse.json({
                success: false,
                message: parsedData.error.issues[0].message,
            }, { status: 400 });
        }
        const normalizedEmail = String(email).trim().toLowerCase();
        const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existingUser?.isVerified) {
            return NextResponse.json({
                success: false,
                message: "User is already registered with this email"
            }, { status: 400 });
        }
        const verifyCode = Math.floor(10000 + Math.random() * 900000).toString();
        const hashPassword = await bcrypt.hash(password, 10);
        // to track our userid
        let userId;
        if (existingUser) {
            // we have to update password, username and send verification email
            const updatedUser = await prisma.user.update({
                where: { id: existingUser.id },
                data: {
                    password: hashPassword,
                    username,
                    verifyCode,
                    verifyCodeExpiry: new Date(Date.now() + 5 * 60 * 1000),
                },
            });
            userId = updatedUser.id;
        }
        else {
            const expiryDate = new Date();
            expiryDate.setMinutes(expiryDate.getMinutes() + 5);
            const newUser = await prisma.user.create({
                data: {
                    username,
                    email: normalizedEmail,
                    password: hashPassword,
                    verifyCode,
                    verifyCodeExpiry: expiryDate,
                },
            });
            userId = newUser.id;
        }
        // send verification email
        const emailResponse = await sendVerificationEmail(email, username, verifyCode);
        if (!emailResponse.success) {
            return NextResponse.json({
                success: false,
                message: emailResponse.message
            }, { status: 500 });
        }
        return NextResponse.json({
            success: true,
            message: "User registered successfully. Please verify your email",
            userId
        }, { status: 201 });
    }
    catch (error) {
        console.error("Something went wrong while registering user: ", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong while registering user"
        }, { status: 500 });
    }
}
