import { Resend } from "resend";
let resendClient;
export function getResendClient() {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        throw new Error("RESEND_API_KEY is required to send account emails.");
    }
    resendClient ??= new Resend(apiKey);
    return resendClient;
}
