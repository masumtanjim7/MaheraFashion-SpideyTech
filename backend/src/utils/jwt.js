import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, env.jwt.accessSecret, {
    expiresIn: env.jwt.accessExpiresIn,
  });

export const signRefreshToken = (user) =>
  jwt.sign({ id: user._id }, env.jwt.refreshSecret, {
    expiresIn: env.jwt.refreshExpiresIn,
  });

export const verifyAccessToken = (token) => jwt.verify(token, env.jwt.accessSecret);
export const verifyRefreshToken = (token) => jwt.verify(token, env.jwt.refreshSecret);

const cookieBase = (res) => {
  const isHttps =
    env.isProd ||
    Boolean(res?.req?.secure) ||
    res?.req?.headers?.["x-forwarded-proto"] === "https";

  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? "none" : "lax",
    path: "/",
  };
};

export const setAuthCookies = (res, user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const base = cookieBase(res);

  res.cookie("accessToken", accessToken, {
    ...base,
    maxAge: 24 * 60 * 60 * 1000, // 1 day cookie; JWT auto-refreshed by middleware
  });
  res.cookie("refreshToken", refreshToken, {
    ...base,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
};

export const clearAuthCookies = (res) => {
  const base = cookieBase(res);
  res.clearCookie("accessToken", base);
  res.clearCookie("refreshToken", base);
};
