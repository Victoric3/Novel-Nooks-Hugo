import nodemailer from "nodemailer";

let smtpTransporter: nodemailer.Transporter | null = null;
let smtpVerified = false;

function createSmtpTransporter() {
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.trim();
  if (!user || !pass) return null;

  const host = (process.env.EMAIL_HOST || "smtp.zeptomail.com").trim();
  const port = Number(process.env.EMAIL_PORT) || 587;

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    tls: { rejectUnauthorized: true },
  });
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  const fromEmail = (process.env.EMAIL_FROM || process.env.EMAIL_USER || "noreply@novelnooks.com").trim();
  const fromAddress = `"Novel Nooks" <${fromEmail}>`;

  // Try SMTP
  if (!smtpTransporter) {
    smtpTransporter = createSmtpTransporter();
  }

  if (smtpTransporter) {
    if (!smtpVerified) {
      try {
        await smtpTransporter.verify();
        smtpVerified = true;
        console.log("[Email] SMTP connection verified");
      } catch (err) {
        console.error("[Email] SMTP verify failed:", (err as Error).message);
        smtpTransporter = null;
      }
    }

    if (smtpTransporter) {
      try {
        const info = await smtpTransporter.sendMail({
          from: fromAddress,
          to,
          subject,
          html,
        });
        console.log(`[Email] Sent to ${to} via SMTP, messageId: ${info.messageId}`);
        return info;
      } catch (err) {
        console.error("[Email] SMTP send failed:", (err as Error).message);
        smtpTransporter = null;
        smtpVerified = false;
      }
    }
  }

  // Fallback: Ethereal (dev only — emails won't actually be delivered)
  console.warn("[Email] Falling back to Ethereal test account");
  const testAccount = await nodemailer.createTestAccount();
  const ethereal = nodemailer.createTransport({
    host: "smtp.ethereal.email",
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  const info = await ethereal.sendMail({
    from: fromAddress,
    to,
    subject,
    html,
  });

  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log("[Email] Ethereal preview URL:", previewUrl);
  }
  return info;
}

export async function sendVerificationEmail(email: string, token: string) {
  console.log(`[Email] Verification code for ${email}: ${token}`);

  await sendEmail({
    to: email,
    subject: "Verify Your Email - Novel Nooks",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 0; background: #f9fafb; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #e77503, #23a88b); padding: 32px 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Novel Nooks</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 14px;">Your reading adventure begins here</p>
        </div>
        <div style="padding: 32px 24px;">
          <h2 style="color: #2d2d2d; margin: 0 0 8px;">Welcome aboard!</h2>
          <p style="color: #6b7280; line-height: 1.6;">Use the code below to verify your email address and start exploring thousands of stories.</p>
          <div style="background: #ffffff; border: 2px solid #e77503; padding: 24px; text-align: center; border-radius: 12px; margin: 24px 0;">
            <span style="font-size: 36px; font-weight: bold; letter-spacing: 10px; color: #e77503;">${token}</span>
          </div>
          <p style="color: #6b7280; font-size: 14px;">This code expires in <strong>20 minutes</strong>.</p>
          <p style="color: #9ca3af; font-size: 13px; margin-top: 24px;">If you didn't create an account on Novel Nooks, you can safely ignore this email.</p>
        </div>
        <div style="background: #f3f4f6; padding: 16px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Novel Nooks. All rights reserved.</p>
        </div>
      </div>
    `,
  });
}

export async function sendResetPasswordEmail(
  email: string,
  resetUrl: string
) {
  console.log(`[Email] Password reset link for ${email}: ${resetUrl}`);

  await sendEmail({
    to: email,
    subject: "Reset Your Password - Novel Nooks",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 0; background: #f9fafb; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #e77503, #23a88b); padding: 32px 20px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 28px;">Novel Nooks</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0; font-size: 14px;">Password Reset Request</p>
        </div>
        <div style="padding: 32px 24px;">
          <h2 style="color: #2d2d2d; margin: 0 0 8px;">Reset your password</h2>
          <p style="color: #6b7280; line-height: 1.6;">We received a request to reset your password. Click the button below to choose a new one.</p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #e77503, #c33608); color: white; padding: 14px 32px; text-decoration: none; border-radius: 50px; font-weight: bold; font-size: 16px;">Reset Password</a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">This link expires in <strong>20 minutes</strong>.</p>
          <p style="color: #9ca3af; font-size: 13px; margin-top: 24px;">If you didn't request a password reset, you can safely ignore this email.</p>
        </div>
        <div style="background: #f3f4f6; padding: 16px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">&copy; ${new Date().getFullYear()} Novel Nooks. All rights reserved.</p>
        </div>
      </div>
    `,
  });
}
