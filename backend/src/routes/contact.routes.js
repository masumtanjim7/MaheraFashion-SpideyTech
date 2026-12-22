import { Router } from "express";
import rateLimit from "express-rate-limit";
import { SiteSettings } from "../models/index.js";
import { sendEmail } from "../services/email.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many messages sent. Please wait a few minutes." },
});

// POST /api/v1/contact
router.post(
  "/",
  contactLimiter,
  asyncHandler(async (req, res) => {
    const { name, email, phone, subject, message } = req.body;
    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      throw new ApiError(400, "Name, email, and message are required");
    }

    const settings = await SiteSettings.findOne({ key: "default" }).lean();
    const to = env.smtp.user || settings?.contact?.email || "support@maherafashion.com";

    await sendEmail({
      to,
      subject: `[Contact] ${subject?.trim() || "New Customer Inquiry"} — ${name.trim()}`,
      text: `From: ${name} (${email}${phone ? `, ${phone}` : ""})\n\n${message}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:20px;border:1px solid #f0dfe4;border-radius:12px">
          <h2 style="color:#6e1a3c;margin-top:0">New Message from Mahera Fashion</h2>
          <p><b>Name:</b> ${name}</p>
          <p><b>Email:</b> ${email}</p>
          ${phone ? `<p><b>Phone:</b> ${phone}</p>` : ""}
          ${subject ? `<p><b>Subject:</b> ${subject}</p>` : ""}
          <div style="margin-top:14px;padding:12px;background:#fbf3f5;border-radius:8px;white-space:pre-line">${message}</div>
        </div>
      `,
    });

    res.json({ success: true, message: "Thank you! Your message has been sent." });
  })
);

export default router;
