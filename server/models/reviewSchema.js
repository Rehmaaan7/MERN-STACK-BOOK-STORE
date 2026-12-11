import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Book",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "rating is required"],
      min: [1, "rating must be between 1 and 5"],
      max: [5, "rating must be between 1 and 5"],
    },
    comment: {
      type: String,
      trim: true,
      maxLength: [1500, "comment is too long"],
      default: "",
    },
  },
  { timestamps: true },
);

// one review per user per book
reviewSchema.index({ book: 1, user: 1 }, { unique: true });

// keeps ratingAvg and ratingCount of the book up to date
reviewSchema.statics.recalculate = async function (bookId) {
  const [stats] = await this.aggregate([
    { $match: { book: new mongoose.Types.ObjectId(String(bookId)) } },
    { $group: { _id: "$book", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  await mongoose.model("Book").findByIdAndUpdate(bookId, {
    ratingAvg: stats ? Math.round(stats.avg * 10) / 10 : 0,
    ratingCount: stats ? stats.count : 0,
  });
};

export const Review = mongoose.model("Review", reviewSchema);
