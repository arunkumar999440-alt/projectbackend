
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getAuthCookieOptions } from "../config/authCookie.js";

function rejectAuthentication(req, res, message) {
  const cookieOptions = getAuthCookieOptions(req);
  delete cookieOptions.maxAge;
  res.clearCookie("token", cookieOptions);
  return res.status(401).json({ success: false, message });
}

export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({ success: false, message: "Please login first" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      const message = error.name === "TokenExpiredError"
        ? "Your session has expired. Please log in again."
        : "Your session is invalid. Please log in again.";
      return rejectAuthentication(req, res, message);
    }

    const user = await User.findById(decoded.id);
    if (!user) return rejectAuthentication(req, res, "Your session is no longer valid. Please log in again.");
    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

// ADMIN MIDDLEWARE
export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }

  next();
};
