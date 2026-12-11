import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { Coupon } from "../models/couponSchema.js";
import { toText } from "../utils/helpers.js";

// customer: check a coupon code in the cart
export const validateCoupon = asyncHandler(async (req, res, next) => {
  const code = toText(req.body.code).toUpperCase();
  const subtotal = Number(req.body.subtotal) || 0;

  const coupon = await Coupon.findOne({ code });
  if (!coupon) {
    return next(new errorHandler("invalid coupon code", 404));
  }

  const problem = coupon.check(subtotal);
  if (problem) {
    return next(new errorHandler(problem, 400));
  }

  return res.status(200).json({
    success: true,
    code: coupon.code,
    description: coupon.description,
    discount: coupon.discountFor(subtotal),
  });
});

// ---------------------------------------------------------------- admin

export const getAllCoupons = asyncHandler(async (req, res, next) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    coupons,
  });
});

export const addCoupon = asyncHandler(async (req, res, next) => {
  const coupon = await Coupon.create(req.body);

  return res.status(201).json({
    success: true,
    message: "coupon created",
    coupon,
  });
});

export const updateCoupon = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const coupon = await Coupon.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!coupon) {
    return next(new errorHandler("coupon not found", 404));
  }

  return res.status(200).json({
    success: true,
    message: "coupon updated",
    coupon,
  });
});

export const deleteCoupon = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const coupon = await Coupon.findByIdAndDelete(id);
  if (!coupon) {
    return next(new errorHandler("coupon not found", 404));
  }

  return res.status(200).json({
    success: true,
    message: "coupon deleted",
  });
});
