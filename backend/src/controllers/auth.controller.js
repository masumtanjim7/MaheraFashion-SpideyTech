import { User } from "../models/index.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { generateOtp, hashOtp, otpExpiry } from "../utils/otp.js";
import { sendOtpEmail } from "../services/email.service.js";
import { setAuthCookies, clearAuthCookies } from "../utils/jwt.js";
import { env } from "../config/env.js";

const safeUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone || "",
  role: u.role,
  avatar: u.avatar || null,
  isVerified: u.isVerified,
  addresses: u.addresses || [],
  wishlist: u.wishlist || [],
});

// POST /api/v1/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    throw new ApiError(400, "Name, valid email, and password (min 6 chars) are required");
  }

  const normalizedEmail = email.trim().toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });

  if (user && user.isVerified) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const otp = generateOtp();
  const otpObj = { code: hashOtp(otp), expiresAt: otpExpiry(), purpose: "verify" };

  if (user && !user.isVerified) {
    user.name = name.trim();
    user.password = password;
    if (phone) user.phone = phone.trim();
    user.otp = otpObj;
    await user.save();
  } else {
    user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone?.trim() || undefined,
      isVerified: false,
      otp: otpObj,
    });
  }

  const mailResult = await sendOtpEmail(normalizedEmail, otp, user.name, "verify");

  res.status(201).json({
    success: true,
    message: "Verification OTP sent to your email",
    data: {
      email: normalizedEmail,
      ...(mailResult?.devMode && !env.isProd ? { devOtp: otp } : {}),
    },
  });
});

// POST /api/v1/auth/verify-otp
export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) throw new ApiError(400, "Email and OTP are required");

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+otp.code +otp.expiresAt +otp.purpose"
  );
  if (!user) throw new ApiError(404, "Account not found");
  if (user.isVerified) {
    setAuthCookies(res, user);
    return res.json({ success: true, message: "Already verified", data: safeUser(user) });
  }

  if (!user.otp?.code || user.otp.purpose !== "verify") {
    throw new ApiError(400, "No active OTP found. Please request a new one.");
  }
  if (user.otp.expiresAt < new Date()) {
    throw new ApiError(400, "OTP has expired. Please resend a new code.");
  }
  if (hashOtp(String(otp).trim()) !== user.otp.code) {
    throw new ApiError(400, "Invalid OTP code");
  }

  user.isVerified = true;
  user.otp = undefined;
  await user.save();

  setAuthCookies(res, user);
  res.json({ success: true, message: "Email verified successfully", data: safeUser(user) });
});

// POST /api/v1/auth/resend-otp
export const resendOtp = asyncHandler(async (req, res) => {
  const { email, purpose = "verify" } = req.body;
  if (!email) throw new ApiError(400, "Email is required");

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw new ApiError(404, "No account found with this email");

  const otp = generateOtp();
  user.otp = { code: hashOtp(otp), expiresAt: otpExpiry(), purpose };
  await user.save();

  const mailResult = await sendOtpEmail(normalizedEmail, otp, user.name, purpose);
  res.json({
    success: true,
    message: "New OTP sent to your email",
    data: {
      email: normalizedEmail,
      ...(mailResult?.devMode && !env.isProd ? { devOtp: otp } : {}),
    },
  });
});

// POST /api/v1/auth/login (Customer Login)
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (user.role === "admin") {
    throw new ApiError(403, "Please sign in through the Admin Portal (/admin/login).");
  }
  if (user.isBlocked) {
    throw new ApiError(403, "Your account has been suspended. Please contact support.");
  }
  if (!user.isVerified) {
    throw new ApiError(403, "Please verify your email with OTP first");
  }

  setAuthCookies(res, user);
  res.json({ success: true, message: "Logged in successfully", data: safeUser(user) });
});

// POST /api/v1/auth/admin/login (Administrator Portal Login)
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid administrator email or password");
  }
  if (user.role !== "admin") {
    throw new ApiError(403, "Access denied. Administrator credentials required.");
  }
  if (user.isBlocked) {
    throw new ApiError(403, "This administrator account is disabled.");
  }

  setAuthCookies(res, user);
  res.json({ success: true, message: "Administrator authenticated", data: safeUser(user) });
});

// POST /api/v1/auth/logout
export const logout = asyncHandler(async (req, res) => {
  clearAuthCookies(res);
  res.json({ success: true, message: "Logged out" });
});

// GET /api/v1/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: safeUser(req.user) });
});

// POST /api/v1/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, "Email is required");

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });
  if (!user) throw new ApiError(404, "No account found with this email");

  const otp = generateOtp();
  user.otp = { code: hashOtp(otp), expiresAt: otpExpiry(), purpose: "reset" };
  await user.save();

  const mailResult = await sendOtpEmail(normalizedEmail, otp, user.name, "reset");
  res.json({
    success: true,
    message: "Password reset OTP sent to your email",
    data: {
      email: normalizedEmail,
      ...(mailResult?.devMode && !env.isProd ? { devOtp: otp } : {}),
    },
  });
});

// POST /api/v1/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword || newPassword.length < 6) {
    throw new ApiError(400, "Email, OTP, and new password (min 6 chars) are required");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
    "+otp.code +otp.expiresAt +otp.purpose"
  );
  if (!user) throw new ApiError(404, "Account not found");

  if (!user.otp?.code || user.otp.purpose !== "reset") {
    throw new ApiError(400, "No password reset OTP found. Request a new one.");
  }
  if (user.otp.expiresAt < new Date()) {
    throw new ApiError(400, "OTP has expired. Request a new one.");
  }
  if (hashOtp(String(otp).trim()) !== user.otp.code) {
    throw new ApiError(400, "Invalid OTP code");
  }

  user.password = newPassword;
  user.isVerified = true;
  user.otp = undefined;
  await user.save();

  res.json({ success: true, message: "Password reset successful. Please log in." });
});
