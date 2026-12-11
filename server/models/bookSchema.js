import mongoose from "mongoose";
import { slugify, round2 } from "../utils/helpers.js";

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "title is required"],
      trim: true,
      maxLength: [200, "title is too long"],
    },
    slug: {
      type: String,
      unique: true,
    },
    author: {
      type: String,
      required: [true, "author is required"],
      trim: true,
    },
    isbn: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxLength: [5000, "description is too long"],
      default: "",
    },
    category: {
      type: String,
      required: [true, "category is required"],
      trim: true,
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0, "price can not be negative"],
    },
    discountPercent: {
      type: Number,
      min: [0, "discount can not be negative"],
      max: [90, "discount can not be more than 90"],
      default: 0,
    },
    stock: {
      type: Number,
      min: [0, "stock can not be negative"],
      default: 0,
    },
    publisher: { type: String, trim: true, default: "" },
    language: { type: String, trim: true, default: "English" },
    pages: { type: Number, min: 0, default: 0 },
    publishedYear: { type: Number, min: -3000, max: 3000 },

    // cover is optional, the website draws a cover when there is none
    coverImage: {
      public_id: { type: String, default: "" },
      secure_url: { type: String, default: "" },
    },

    featured: { type: Boolean, default: false },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },

    // null = sold by the store itself (admin)
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

bookSchema.index({ seller: 1 });
bookSchema.index({ category: 1 });

// price after discount
bookSchema.virtual("finalPrice").get(function () {
  if (!this.price) return 0;
  return round2(this.price * (1 - (this.discountPercent || 0) / 100));
});

bookSchema.virtual("isFree").get(function () {
  return this.price === 0;
});

// makes a unique slug from the title
bookSchema.pre("validate", async function () {
  if (!this.isModified("title") && this.slug) {
    return;
  }
  const base = slugify(this.title) || "book";
  let slug = base;
  let count = 1;
  while (await this.constructor.exists({ slug, _id: { $ne: this._id } })) {
    slug = `${base}-${++count}`;
  }
  this.slug = slug;
});

bookSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    delete ret.id;
    return ret;
  },
});

export const Book = mongoose.model("Book", bookSchema);
