import { transporter } from "../config/mailer.js";
import { env } from "../config/env.js";
import { otpEmailTemplate } from "../templates/otpEmail.js";
import { orderConfirmationTemplate } from "../templates/orderEmail.js";

const smtpConfigured = () => Boolean(env.smtp.user && env.smtp.pass);

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!smtpConfigured()) {
    console.log(`\n📧 [DEV MAIL - SMTP not configured]\n   To: ${to}\n   Subject: ${subject}\n   Body: ${text}\n`);
    return { devMode: true };
  }

  return transporter.sendMail({
    from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
    to,
    subject,
    html,
    text,
  });
};

export const sendOtpEmail = (to, otp, name = "", purpose = "verify") => {
  const subject =
    purpose === "reset"
      ? `Password Reset OTP: ${otp} — Mahera Fashion`
      : `Your verification code: ${otp} — Mahera Fashion`;

  return sendEmail({
    to,
    subject,
    html: otpEmailTemplate({ otp, name, minutes: env.otp.expiresMinutes }),
    text: `Your Mahera Fashion OTP is ${otp}. It expires in ${env.otp.expiresMinutes} minutes.`,
  });
};

export const sendOrderConfirmationEmail = ({ to, order, accountCreated = false, tempPassword = null }) =>
  sendEmail({
    to,
    subject: `Order Confirmed: ${order.orderNumber} — Mahera Fashion`,
    html: orderConfirmationTemplate({
      order,
      accountCreated,
      tempPassword,
      email: to,
      clientUrl: env.clientUrl,
    }),
    text: `Order ${order.orderNumber} confirmed! Total: BDT ${order.total}.${
      accountCreated && tempPassword ? ` Your new account email: ${to}, Temporary password: ${tempPassword}` : ""
    }`,
  });
