import crypto from "crypto";
import mongoose from "mongoose";
import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { User } from "../models/userSchema.js";
import { Book } from "../models/bookSchema.js";
import { generateJsonWebToken } from "../utils/generateToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import { toText } from "../utils/helpers.js";

// ---------------------------------------------------------------- sign up / log in

// anyone can sign up, but only as a customer (admin can change the role later)
export const registerUser = asyncHandler(async (req, res, next) => {
  const fullName = toText(req.body.fullName);
  const email = toText(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";
  const confirmPassword = req.body.confirmPassword;

  if (!fullName || !email || !password) {
    return next(new errorHandler("name, email and password are required", 400));
  }
  if (password.length < 8) {
    return next(new errorHandler("password must be atleast 8 characters", 400));
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return next(new errorHandler("password and confirm password do not match", 400));
  }

  const checkUser = await User.findOne({ email });
  if (checkUser) {
    return next(new errorHandler("email already exists", 409));
  }

  const user = await User.create({ fullName, email, password });

  return generateJsonWebToken(user, `welcome ${user.fullName}`, 201, res);
});

export const logIn = asyncHandler(async (req, res, next) => {
  const email = toText(req.body.email).toLowerCase();
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return next(new errorHandler("email or password is missing", 400));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    return next(new errorHandler("invalid email or password", 401));
  }

  const isPasswordMatched = await user.comparePassword(password);
  if (!isPasswordMatched) {
    return next(new errorHandler("invalid email or password", 401));
  }

  if (user.isBlocked) {
    return next(new errorHandler("your account has been blocked", 403));
  }

  return generateJsonWebToken(user, `welcome back ${user.fullName}`, 200, res);
});

// userController.js
export const logOut = asyncHandler(async (req, res, next) => {
  const isProduction = process.env.NODE_ENV === "production";

  return res
    .clearCookie("token", {
      httpOnly: true,
      sameSite: isProduction ? "none" : "lax",
      secure: isProduction,
      path: "/",
    })
    .status(200)
    .json({
      success: true,
      message: "logged out",
    });
});

// ---------------------------------------------------------------- my profile

export const getUserInfo = asyncHandler(async (req, res, next) => {
  const user = req.user;

  if (!user) {
    return next(new errorHandler("user not found", 404));
  }

  return res.status(200).json({
    success: true,
    user,
  });
});

export const updateUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    return next(new errorHandler("user not found", 404));
  }

  if (req.body.fullName !== undefined) {
    if (!toText(req.body.fullName)) {
      return next(new errorHandler("name can not be empty", 400));
    }
    user.fullName = toText(req.body.fullName);
  }

  if (req.body.phone !== undefined) {
    user.phone = toText(req.body.phone);
  }

  // the whole address book is sent together, max 10 addresses
  if (Array.isArray(req.body.addresses)) {
    user.addresses = req.body.addresses.slice(0, 10);

    const hasDefault = user.addresses.some((address) => address.isDefault);
    if (user.addresses.length > 0 && !hasDefault) {
      user.addresses[0].isDefault = true;
    }
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: "profile updated",
    user,
  });
});

export const changePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    return next(new errorHandler("please fill the form", 400));
  }

  if (newPassword !== confirmPassword) {
    return next(
      new errorHandler("new password and confirm password do not match", 400),
    );
  }

  if (typeof newPassword !== "string" || newPassword.length < 8) {
    return next(new errorHandler("password length must not be less than 8", 400));
  }

  const user = await User.findById(req.user._id).select("+password");

  const isPasswordMatched = await user.comparePassword(String(currentPassword));

  if (!isPasswordMatched) {
    return next(new errorHandler("current password is incorrect", 400));
  }

  user.password = newPassword;

  await user.save();

  return res.status(200).json({
    success: true,
    message: "password updated",
  });
});

// ---------------------------------------------------------------- forgot / reset password

export const forgotPassword = asyncHandler(async (req, res, next) => {
  const email = toText(req.body.email).toLowerCase();

  if (!email) {
    return next(new errorHandler("paste your email", 400));
  }

  const user = await User.findOne({ email });

  if (!user) {
    return next(new errorHandler("no account found with this email", 404));
  }

  const resetToken = user.generateResetToken();
  await user.save({ validateBeforeSave: false });

  const resetPasswordUrl = `${process.env.FRONT_END_URL}/password/reset/${resetToken}`;
  const message = `Your reset password link is:\n\n${resetPasswordUrl}\n\nIt works for 15 minutes. If you did not ask for it, ignore this email.`;

  try {
    await sendEmail({
      email: user.email,
      subject: "BookStore - reset your password",
      message,
    });

    return res.status(200).json({
      success: true,
      message: `email sent to ${user.email}`,
    });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetTokenExpire = undefined;
    await user.save({ validateBeforeSave: false });

    return next(
      new errorHandler("could not send the email, try again later", 500),
    );
  }
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { token } = req.params;
  const { newPassword, confirmPassword } = req.body || {};

  if (!newPassword || !confirmPassword) {
    return next(
      new errorHandler("new password and confirm password are required", 400),
    );
  }

  if (newPassword !== confirmPassword) {
    return next(
      new errorHandler("new password and confirm password do not match", 400),
    );
  }

  if (typeof newPassword !== "string" || newPassword.length < 8) {
    return next(new errorHandler("password length must not be less than 8", 400));
  }

  const hashToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashToken,
    resetTokenExpire: { $gt: Date.now() },
  });

  if (!user) {
    return next(new errorHandler("link expired or is invalid", 400));
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetTokenExpire = undefined;
  await user.save();

  return generateJsonWebToken(user, "password reset successful", 200, res);
});

// ---------------------------------------------------------------- wishlist

export const getWishlist = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user._id).populate("wishlist");

  return res.status(200).json({
    success: true,
    books: user.wishlist.filter(Boolean),
  });
});

// adds the book to the wishlist, or removes it if it is already there
export const toggleWishlist = asyncHandler(async (req, res, next) => {
  const { bookId } = req.params;

  if (!mongoose.isValidObjectId(bookId) || !(await Book.exists({ _id: bookId }))) {
    return next(new errorHandler("book not found", 404));
  }

  const alreadyAdded = req.user.wishlist.some((id) => String(id) === bookId);

  await User.updateOne(
    { _id: req.user._id },
    alreadyAdded
      ? { $pull: { wishlist: bookId } }
      : { $addToSet: { wishlist: bookId } },
  );

  const user = await User.findById(req.user._id);

  return res.status(200).json({
    success: true,
    message: alreadyAdded ? "removed from wishlist" : "added to wishlist",
    added: !alreadyAdded,
    wishlist: user.wishlist.map(String),
  });
});

// ---------------------------------------------------------------- admin only

export const getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(500);

  return res.status(200).json({
    success: true,
    users,
  });
});

export const updateUserRole = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!["customer", "seller", "admin"].includes(role)) {
    return next(new errorHandler("invalid role", 400));
  }

  const user = await User.findById(id);
  if (!user) {
    return next(new errorHandler("user not found", 404));
  }

  if (String(user._id) === String(req.user._id)) {
    return next(new errorHandler("you can not change your own role", 400));
  }

  user.role = role;
  await user.save();

  return res.status(200).json({
    success: true,
    message: `${user.fullName} is now ${role}`,
    user,
  });
});

export const toggleBlockUser = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const user = await User.findById(id);
  if (!user) {
    return next(new errorHandler("user not found", 404));
  }

  if (String(user._id) === String(req.user._id)) {
    return next(new errorHandler("you can not block yourself", 400));
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  return res.status(200).json({
    success: true,
    message: user.isBlocked ? "user blocked" : "user unblocked",
    user,
  });
});
