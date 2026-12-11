import mongoose from "mongoose";
import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { Book } from "../models/bookSchema.js";
import { Review } from "../models/reviewSchema.js";
import { escapeRegex, toText } from "../utils/helpers.js";
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from "../utils/cloudinary.js";

const sortOptions = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  popular: { soldCount: -1 },
  title: { title: 1 },
};

// fields a seller / admin is allowed to change
const editableFields = [
  "title", "author", "isbn", "description", "category", "tags", "price",
  "discountPercent", "stock", "publisher", "language", "pages", "publishedYear",
  "featured",
];

const pickFields = (body) => {
  const data = {};
  for (const field of editableFields) {
    if (body[field] !== undefined && body[field] !== "") {
      data[field] = body[field];
    }
  }
  // tags come as "adventure, classic"
  if (typeof data.tags === "string") {
    data.tags = data.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  }
  return data;
};

// admin can change every book, a seller only his own books
const canEdit = (user, book) =>
  user.role === "admin" || String(book.seller) === String(user._id);

const findByIdOrSlug = (key) =>
  mongoose.isValidObjectId(key)
    ? Book.findById(key)
    : Book.findOne({ slug: String(key) });

// uploads the cover (if one was sent) and returns it in the form the model needs
const uploadCover = async (req, next) => {
  const cover = req.files?.coverImage;
  if (!cover) {
    return null;
  }
  if (!cover.mimetype?.startsWith("image/")) {
    next(new errorHandler("cover must be an image", 400));
    return false;
  }
  const response = await uploadToCloudinary(cover, "Books/covers", "image");
  if (!response || response.error) {
    next(new errorHandler("error while uploading cover, check cloudinary settings", 400));
    return false;
  }
  return { public_id: response.public_id, secure_url: response.url };
};

// ---------------------------------------------------------------- public

export const getAllBooks = asyncHandler(async (req, res, next) => {
  const { q, category, author, minPrice, maxPrice, rating, free, inStock, featured } = req.query;
  const sort = toText(req.query.sort) || "newest";
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 60);

  const filter = {};

  if (toText(q)) {
    const search = new RegExp(escapeRegex(toText(q)), "i");
    filter.$or = [
      { title: search },
      { author: search },
      { isbn: search },
      { tags: search },
      { category: search },
    ];
  }
  if (toText(category) && category !== "all") {
    filter.category = toText(category);
  }
  if (toText(author)) {
    filter.author = new RegExp("^" + escapeRegex(toText(author)) + "$", "i");
  }
  if (free === "true") {
    filter.price = 0;
  } else if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice && !isNaN(minPrice)) filter.price.$gte = Number(minPrice);
    if (maxPrice && !isNaN(maxPrice)) filter.price.$lte = Number(maxPrice);
    if (Object.keys(filter.price).length === 0) delete filter.price;
  }
  if (rating && !isNaN(rating)) {
    filter.ratingAvg = { $gte: Number(rating) };
  }
  if (inStock === "true") {
    filter.stock = { $gt: 0 };
  }
  if (featured === "true") {
    filter.featured = true;
  }

  const [books, total] = await Promise.all([
    Book.find(filter)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Book.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    books,
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
});

// categories with counts + price range (for the filters)
export const getBookMeta = asyncHandler(async (req, res, next) => {
  const [categories, range] = await Promise.all([
    Book.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Book.aggregate([
      { $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } },
    ]),
  ]);

  return res.status(200).json({
    success: true,
    categories: categories.map((item) => ({ name: item._id, count: item.count })),
    priceRange: range[0] ? { min: range[0].min, max: range[0].max } : { min: 0, max: 100 },
  });
});

// everything the home page needs in one request
export const getHomeBooks = asyncHandler(async (req, res, next) => {
  const [featured, newArrivals, bestSellers, topRated, free] = await Promise.all([
    Book.find({ featured: true }).sort({ updatedAt: -1 }).limit(8),
    Book.find().sort({ createdAt: -1 }).limit(8),
    Book.find().sort({ soldCount: -1 }).limit(8),
    Book.find({ ratingCount: { $gt: 0 } }).sort({ ratingAvg: -1, ratingCount: -1 }).limit(8),
    Book.find({ price: 0 }).sort({ createdAt: -1 }).limit(12),
  ]);

  return res.status(200).json({
    success: true,
    featured,
    newArrivals,
    bestSellers,
    topRated,
    free,
  });
});

export const getSingleBook = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const book = await findByIdOrSlug(id).populate("seller", "fullName");
  if (!book) {
    return next(new errorHandler("book not found", 404));
  }

  const related = await Book.find({ category: book.category, _id: { $ne: book._id } })
    .sort({ soldCount: -1 })
    .limit(6);

  return res.status(200).json({
    success: true,
    book,
    related,
  });
});

// ---------------------------------------------------------------- seller / admin

// a seller sees only his own books, an admin sees all books
export const getMyBooks = asyncHandler(async (req, res, next) => {
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 15, 1), 60);

  const filter = req.user.role === "seller" ? { seller: req.user._id } : {};

  if (toText(req.query.q)) {
    const search = new RegExp(escapeRegex(toText(req.query.q)), "i");
    filter.$or = [{ title: search }, { author: search }, { isbn: search }];
  }

  const [books, total] = await Promise.all([
    Book.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("seller", "fullName"),
    Book.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    books,
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
});

export const addNewBook = asyncHandler(async (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return next(new errorHandler("empty form", 400));
  }

  const data = pickFields(req.body);

  if (!data.title || !data.author || !data.category || data.price === undefined) {
    return next(
      new errorHandler("title, author, category and price are required", 400),
    );
  }

  if (req.user.role === "seller") {
    data.seller = req.user._id; // the book belongs to this seller
    delete data.featured; // only the admin decides what is featured
  }

  const coverImage = await uploadCover(req, next);
  if (coverImage === false) return;
  if (coverImage) {
    data.coverImage = coverImage;
  }

  const newBook = await Book.create(data);

  return res.status(201).json({
    success: true,
    message: "new book added",
    book: newBook,
  });
});

export const updateBook = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const book = await findByIdOrSlug(id);
  if (!book) {
    return next(new errorHandler("book not found", 404));
  }

  if (!canEdit(req.user, book)) {
    return next(new errorHandler("you can only edit your own books", 403));
  }

  const data = pickFields(req.body);
  if (req.user.role === "seller") {
    delete data.featured;
  }
  book.set(data);

  if (req.files?.coverImage) {
    const oldPublicId = book.coverImage?.public_id;

    const coverImage = await uploadCover(req, next);
    if (coverImage === false) return;
    book.coverImage = coverImage;

    // delete the old cover only after the new one is uploaded
    if (oldPublicId) {
      await deleteFromCloudinary(oldPublicId);
    }
  }

  await book.save();

  return res.status(200).json({
    success: true,
    message: "book updated",
    book,
  });
});

export const deleteBook = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const book = await Book.findById(id);
  if (!book) {
    return next(new errorHandler("book not found", 404));
  }

  if (!canEdit(req.user, book)) {
    return next(new errorHandler("you can only delete your own books", 403));
  }

  if (book.coverImage?.public_id) {
    await deleteFromCloudinary(book.coverImage.public_id);
  }

  await book.deleteOne();
  await Review.deleteMany({ book: book._id });

  return res.status(200).json({
    success: true,
    message: "book deleted",
  });
});
