import { User } from "../models/userSchema.js";
import { asyncHandler } from "./catchAsyncErrors.js";
import jwt from "jsonwebtoken";
import errorHandler from "./error.js";

// checks the login cookie and puts the logged in user in req.user
export const isAuthenticated = asyncHandler(async (req, res, next) => {
  const { token } = req.cookies;

  if (!token) {
    return next(new errorHandler("please log in to continue", 401));
  }

  const decode = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decode.id);

  if (!user) {
    return next(new errorHandler("account no longer exists", 401));
  }
  if (user.isBlocked) {
    return next(new errorHandler("your account has been blocked", 403));
  }

  req.user = user;
  next();
});

// same as isAuthenticated, but guests are allowed (req.user stays empty)
export const isOptionalAuthenticated = asyncHandler(async (req, res, next) => {
  const { token } = req.cookies;

  if (token) {
    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decode.id);
      if (user && !user.isBlocked) {
        req.user = user;
      }
    } catch (error) {
      // bad token = treat as guest
    }
  }
  next();
});
