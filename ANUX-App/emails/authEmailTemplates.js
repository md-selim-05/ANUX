function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "\"": "&quot;",
        "'": "&#39;",
    })[character] ?? character);
}

function authEmailHtml(username, otp, heading, message, notice) {
    return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(heading)}</title></head>
  <body style="margin:0;background:#100b19;font-family:Arial,Helvetica,sans-serif;color:#eee8ff">
    <main style="max-width:520px;margin:32px auto;padding:32px;background:#171126;border:1px solid #392d50;border-radius:12px">
      <p style="margin:0 0 8px;color:#44d17d;font-size:12px;font-weight:700;letter-spacing:1.5px">ANUX LEARNING</p>
      <h1 style="margin:0 0 20px;font-size:24px">Hello ${escapeHtml(username)},</h1>
      <p style="font-size:15px;line-height:1.6">${escapeHtml(message)}</p>
      <p style="margin:24px 0;padding:16px;border-radius:8px;background:#201833;text-align:center;color:#54d98a;font-size:30px;font-weight:700;letter-spacing:8px">${escapeHtml(otp)}</p>
      <p style="color:#b2a9c2;font-size:13px;line-height:1.6">${escapeHtml(notice)}</p>
    </main>
  </body>
</html>`;
}

export function verificationEmailHtml(username, otp) {
    return authEmailHtml(
        username,
        otp,
        "Verification code",
        "Thank you for creating your account. Use this code to complete registration:",
        "If you did not request this code, you can ignore this email.",
    );
}

export function passwordResetEmailHtml(username, otp) {
    return authEmailHtml(
        username,
        otp,
        "Password reset",
        "Use this code to continue resetting your password:",
        "If you did not request this code, ignore this email and do not share the code with anyone.",
    );
}
