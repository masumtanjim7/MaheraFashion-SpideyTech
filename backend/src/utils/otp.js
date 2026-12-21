import crypto from "crypto";
import { env } from "../config/env.js";

export const generateOtp = (length = env.otp.length) => {
  const min = 10 ** (length - 1);
  const max = 10 ** length;
  return crypto.randomInt(min, max).toString();
};

export const hashOtp = (otp) => crypto.createHash("sha256").update(otp).digest("hex");

export const otpExpiry = () => new Date(Date.now() + env.otp.expiresMinutes * 60 * 1000);
