import { getResendClient } from "@/lib/resend";
import { passwordResetEmailHtml } from "../../emails/authEmailTemplates";
export const sendForgetPasswordVerificationEmail = async (email, username, verifyCode) => {
    try {
        await getResendClient().emails.send({
            from: 'onboarding@resend.dev',
            to: email,
            subject: "ANUX (NEXT JS Project) Forget Password",
            html: passwordResetEmailHtml(username, verifyCode)
        });
        return { success: true, message: "Verification email send successfully" };
    }
    catch (error) {
        console.error("Error sending forget password email: ", error);
        return { success: false, message: "Failed to send verification email" };
    }
};
