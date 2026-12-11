import rateLimit from "express-rate-limit";

const isProduction = process.env.NODE_ENV === "production";

// for login, register, forgot password
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 30 : 1000,
  message: { success: false, message: "too many attempts, try again in a few minutes" },
});

// for contact form and newsletter
export const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: isProduction ? 20 : 1000,
  message: { success: false, message: "too many requests, please slow down" },
});
