import { User } from "../models/index.js";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken, verifyRefreshToken, setAuthCookies } from "../utils/jwt.js";

const resolveUserFromRequest = async (req, res) => {
  const accessToken =
    req.cookies?.accessToken ||
    (req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization.split(" ")[1] : null);
  const refreshToken = req.cookies?.refreshToken;

  if (accessToken) {
    try {
      const decoded = verifyAccessToken(accessToken);
      const user = await User.findById(decoded.id);
      if (user && !user.isBlocked) return user;
    } catch {
      // accessToken expired -> try refreshToken below
    }
  }

  if (refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      const user = await User.findById(decoded.id);
      if (user && !user.isBlocked) {
        // Silently rotate cookies so session stays smooth
        setAuthCookies(res, user);
        return user;
      }
    } catch {
      return null;
    }
  }

  return null;
};

export const protect = async (req, res, next) => {
  try {
    const user = await resolveUserFromRequest(req, res);
    if (!user) return next(new ApiError(401, "Please log in to continue"));
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

export const optionalAuth = async (req, res, next) => {
  try {
    const user = await resolveUserFromRequest(req, res);
    if (user) req.user = user;
    next();
  } catch {
    next();
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user) return next(new ApiError(401, "Authentication required"));
  if (req.user.role !== "admin") return next(new ApiError(403, "Admin access only"));
  next();
};
