let transport;

async function getTransport() {
  if (transport !== undefined) return transport;
  transport = null;
  if (!process.env.SMTP_HOST) return transport;
  try {
    const nodemailer = (await import("nodemailer")).default;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: +(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER.trim(), pass: (process.env.SMTP_PASS || "").replace(/\s+/g, "") } : undefined,
    });
  } catch (e) {
    console.warn("[mail] SMTP_HOST is set but nodemailer is not installed. Run: npm install nodemailer");
  }
  return transport;
}

export const smtpConfigured = () => !!process.env.SMTP_HOST;

export async function sendMail({ to, subject, text, html }) {
  const t = await getTransport();
  if (!t) {
    console.log(process.env.NODE_ENV === "production" ? `[MAIL not sent, SMTP not configured → ${to}] ${subject}` : `[MAIL → ${to}] ${subject}\n${text}\n`);
    return { sent: false };
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM || "Digital Moksha Yatra <no-reply@localhost>", to, subject, text, ...(html && { html }) });
    return { sent: true };
  } catch (e) {
    console.error("[mail] send failed:", e.message);
    if (e.code === "EAUTH") console.error("[mail] HINT: Gmail rejected the login. SMTP_PASS must be a 16-letter Google App Password (myaccount.google.com/apppasswords) and 2-Step Verification must be ON. Your normal Gmail password will not work.");
    else if (["ESOCKET", "ECONNECTION", "ETIMEDOUT", "EDNS"].includes(e.code)) console.error("[mail] HINT: cannot reach the mail server. Check your internet connection, SMTP_HOST=smtp.gmail.com and SMTP_PORT=587.");
    return { sent: false, error: e.message, code: e.code };
  }
}
