import nodemailer from "nodemailer";
import { env } from "./env.js";

export const transporter = nodemailer.createTransport({
  host: env.smtp.host,
  port: env.smtp.port,
  secure: env.smtp.secure,
  auth: {
    user: env.smtp.user,
    pass: env.smtp.pass,
  },
});

export const verifyMailer = async () => {
  try {
    await transporter.verify();
    console.log("✅ Mail server ready");
  } catch (error) {
    console.warn("⚠️  Mail server not ready:", error.message);
  }
};
