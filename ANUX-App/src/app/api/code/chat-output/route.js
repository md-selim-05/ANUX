import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getToken } from "next-auth/jwt";
export async function POST(req) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
    if (!token) {
        return NextResponse.json({
            success: false,
            message: "Unauthorized"
        }, { status: 400 });
    }
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return NextResponse.json({
            success: false,
            message: "AI code assistance is not configured. Set GEMINI_API_KEY in the server environment.",
        }, { status: 503 });
    }
    try {
        const { sourceCode, inputMessage } = await req.json();
        if (!sourceCode || !inputMessage) {
            return NextResponse.json({
                success: false,
                message: "Source code and Input message required",
            }, { status: 400 });
        }
        const prompt = `
You are an expert code reviewer.
I will give you a piece of source code inside curly braces {} and a user message for context.
Analyze the code based on the user's message and respond in 2 to 4 lines only.
Do not rewrite the code. Just point out possible mistakes, logic issues, or give helpful hints to improve it.

User message: "${inputMessage}"

This is the code:
{
${sourceCode}
}
`;
        const ai = new GoogleGenAI({ apiKey });
        const result = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt
        });
        const text = result.text;
        return NextResponse.json({
            success: true,
            message: "Generated output successfully",
            output: text
        }, { status: 200 });
    }
    catch (error) {
        console.error("Something went wrong Gemini API Error:", error);
        return NextResponse.json({
            success: false,
            message: "Something went wrong in Gemini api error",
        }, { status: 500 });
    }
}
