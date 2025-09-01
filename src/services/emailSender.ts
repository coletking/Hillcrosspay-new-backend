import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { config } from "../config/env";

dotenv.config();

interface EmailOptions {
  to: string;
  subject: string;
  message: string;
  link?: string;
  buttonText?: string;
  buttonAction?: string;
}

const generateEmailTemplate = (
  message: string,
  link?: string,
  buttonText?: string,
  buttonAction?: string
): string => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1.0" />
    <title>Email</title>
  </head>
  <body style="margin:0; padding:0; background-color:#f4f4f4; font-family: Arial, sans-serif; line-height:1.5; color:#333;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f4f4; padding:20px 0;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="background:#ffffff; border-radius:8px; overflow:hidden;">
            
            <!-- Header -->
            <tr>
              <td align="center" bgcolor="#667eea" style="padding:30px; color:#ffffff;">
                <h1 style="margin:0; font-size:24px; font-weight:normal;">Welcome!</h1>
                <p style="margin:5px 0 0 0; font-size:14px;">Your trusted platform</p>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding:30px;">
                <p style="font-size:15px; color:#555; margin:0 0 20px 0;">
                  ${message.replace(/\n/g, "<br/>")}
                </p>

                ${
                  buttonText && buttonAction
                    ? `
                  <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:20px auto;">
                    <tr>
                      <td bgcolor="#667eea" style="border-radius:4px;">
                        <a href="${buttonAction}" target="_blank" style="display:inline-block; padding:12px 24px; font-size:15px; color:#ffffff; text-decoration:none; font-weight:bold;">${buttonText}</a>
                      </td>
                    </tr>
                  </table>`
                    : ""
                }

                ${
                  link && !buttonAction
                    ? `
                  <div style="margin:20px 0; padding:15px; border:1px solid #ddd; border-radius:4px; background:#fafafa;">
                    <p style="font-size:13px; color:#666; margin:0 0 10px 0;">Click the link below:</p>
                    <a href="${link}" target="_blank" style="word-break:break-word; color:#667eea; text-decoration:none;">${link}</a>
                  </div>`
                    : ""
                }
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td align="center" bgcolor="#f8f9fa" style="padding:20px; font-size:12px; color:#777;">
                <p style="margin:0;">This email was sent automatically. Do not reply.</p>
                <p style="margin:5px 0 0 0;">If you didn’t request this, please ignore.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
};

export const sendEmail = async ({
  to,
  subject,
  message,
  link,
  buttonText,
  buttonAction,
}: EmailOptions): Promise<{ success: boolean; error?: string }> => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: config.fromEmail,
        pass: config.googlePass,
      },
    });

    const htmlContent = generateEmailTemplate(
      message,
      link,
      buttonText,
      buttonAction
    );

    await transporter.sendMail({
      from: config.fromEmail,
      to,
      subject,
      html: htmlContent,
    });

    console.log("Email sent successfully:", { to, subject });
    return { success: true };
  } catch (error: any) {
    console.error("Email sending failed:", error.message);
    return { success: false, error: error.message || "Failed to send email" };
  }
};

/**
 * Send verification email
 */
export const sendVerificationEmail = async (
  email: string,
  token: string
): Promise<{ success: boolean; error?: string }> => {
  const verificationLink = `${config.FRONTEND_URL}/verify-email?token=${token}`;
  return sendEmail({
    to: email,
    subject: "Verify Your Email Address",
    message:
      "Welcome! Please verify your email address to complete your registration. Click below to verify your account.",
    buttonText: "Verify Email",
    buttonAction: verificationLink,
  });
};
