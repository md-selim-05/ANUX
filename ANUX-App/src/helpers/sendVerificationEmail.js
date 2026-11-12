import { getResendClient } from "@/lib/resend";
import { verificationEmailHtml } from "../../emails/authEmailTemplates";
export const sendVerificationEmail = async (email, username, verifyCode) => {
    try {
        const { data, error } = await getResendClient().emails.send({
            from: "onboarding@resend.dev",
            to: email,
            subject: "ANUX Learning Platform - Verification Code",
            html: verificationEmailHtml(username, verifyCode),
        });
        if (error) {
            console.error("Resend API Error:", error);
            return {
                success: false,
                message: error.message || "Resend failed to send email",
            };
        }
        console.log("Verification email accepted by Resend:", {
            id: data?.id,
            recipient: email,
        });
        return {
            success: true,
            message: "Verification email sent successfully",
        };
    }
    catch (error) {
        console.error("Verification email exception:", error);
        return {
            success: false,
            message: "Failed to send verification email",
        };
    }
};
