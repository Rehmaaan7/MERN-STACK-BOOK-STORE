import mongoose from "mongoose";
import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { Review } from "../models/reviewSchema.js";
import { Book } from "../models/bookSchema.js";
import { toText } from "../utils/helpers.js";

export const getBookReviews = asyncHandler(async (req, res, next) => {
  const { bookId } = req.params;

  if (!mongoose.isValidObjectId(bookId)) {
    return next(new errorHandler("invalid book id", 400));
  }

  const reviews = await Review.find({ book: bookId })
    .sort({ createdAt: -1 })
    .populate("user", "fullName");

  return res.status(200).json({
    success: true,
    reviews,
  });
});

// one review per user per book, sending again edits the review
export const addReview = asyncHandler(async (req, res, next) => {
  const { bookId } = req.params;

  if (!mongoose.isValidObjectId(bookId) || !(await Book.exists({ _id: bookId }))) {
    return next(new errorHandler("book not found", 404));
  }

  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return next(new errorHandler("rating must be between 1 and 5", 400));
  }

  const review = await Review.findOneAndUpdate(
    { book: bookId, user: req.user._id },
    { rating, comment: toText(req.body.comment) },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );

  await Review.recalculate(bookId);

  return res.status(201).json({
    success: true,
    message: "review saved",
    review: await review.populate("user", "fullName"),
  });
});

export const deleteReview = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const review = await Review.findById(id);
  if (!review) {
    return next(new errorHandler("review not found", 404));
  }

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== "admin") {
    return next(new errorHandler("you can not delete this review", 403));
  }

  await review.deleteOne();
  await Review.recalculate(review.book);

  return res.status(200).json({
    success: true,
    message: "review deleted",
  });
});
