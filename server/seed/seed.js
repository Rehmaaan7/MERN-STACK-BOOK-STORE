import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import { User } from "../models/userSchema.js";
import { Book } from "../models/bookSchema.js";
import { Review } from "../models/reviewSchema.js";
import { Coupon } from "../models/couponSchema.js";
import { Order } from "../models/orderSchema.js";
import books from "./booksData.js";

// creates the demo seller and gives him the "Technology" books (only if he does not exist yet)
const ensureDemoSeller = async () => {
  if (await User.exists({ email: "seller@bookstore.com" })) return;

  const seller = await User.create({
    fullName: "Demo Seller",
    email: "seller@bookstore.com",
    password: "Seller@12345",
    role: "seller",
  });
  const result = await Book.updateMany(
    { category: "Technology", seller: null },
    { seller: seller._id },
  );
  console.log(`demo seller created: seller@bookstore.com (owns ${result.modifiedCount} books)`);
};

export const seed = async ({ reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      User.deleteMany(),
      Book.deleteMany(),
      Review.deleteMany(),
      Coupon.deleteMany(),
      Order.deleteMany(),
    ]);
    console.log("old data cleared");
  }

  const adminEmail = (process.env.ADMIN_EMAIL || "admin@bookstore.com").toLowerCase();
  if (!(await User.exists({ email: adminEmail }))) {
    await User.create({
      fullName: "Store Admin",
      email: adminEmail,
      password: process.env.ADMIN_PASSWORD || "Admin@12345",
      role: "admin",
    });
    console.log(`admin created: ${adminEmail}`);
  }

  let reader = await User.findOne({ email: "reader@bookstore.com" });
  if (!reader) {
    reader = await User.create({
      fullName: "Demo Reader",
      email: "reader@bookstore.com",
      password: "Reader@12345",
    });
  }

  if ((await Book.countDocuments()) === 0) {
    const createdBooks = [];
    for (const [index, item] of books.entries()) {
      createdBooks.push(
        await Book.create({
          title: item.title,
          author: item.author,
          category: item.category,
          price: item.price,
          description: item.desc,
          tags: item.tags || [],
          stock: item.stock ?? 20,
          discountPercent: item.discount || 0,
          pages: item.pages,
          publishedYear: item.year,
          featured: !!item.featured,
          language: "English",
          publisher: item.price === 0 ? "Public Domain" : "",
          soldCount: Math.max(0, 120 - index * 3 + ((index * 7) % 11)), // fake popularity
        }),
      );
    }
    console.log(`${createdBooks.length} books added`);

    // a few reviews so ratings are visible from the start
    const comments = [
      "Loved it, could not put it down.",
      "A true classic, worth every page.",
      "Great read, highly recommended.",
      "Good, but a bit slow in the middle.",
      "Beautifully written.",
    ];
    for (const [index, book] of createdBooks.entries()) {
      if (index % 2 === 0) {
        await Review.create({
          book: book._id,
          user: reader._id,
          rating: 3 + ((index * 3) % 3),
          comment: comments[index % comments.length],
        });
        await Review.recalculate(book._id);
      }
    }
  }

  await ensureDemoSeller();

  const coupons = [
    { code: "WELCOME10", description: "10% off your order", type: "percent", value: 10 },
    { code: "SAVE5", description: "$5 off orders over $30", type: "fixed", value: 5, minOrder: 30 },
    { code: "BOOKLOVER20", description: "20% off (max $15) on orders over $40", type: "percent", value: 20, minOrder: 40, maxDiscount: 15 },
  ];
  for (const coupon of coupons) {
    await Coupon.updateOne({ code: coupon.code }, { $setOnInsert: coupon }, { upsert: true });
  }
};

// used by server.js when AUTO_SEED=true
export const seedIfEmpty = async () => {
  if ((await Book.countDocuments()) === 0 || (await User.countDocuments()) === 0) {
    console.log("empty database found, adding sample data...");
    await seed();
  }
  // also adds the demo seller to a database that was filled before sellers existed
  await ensureDemoSeller();
};

// run directly:  npm run seed   or   npm run seed:reset
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  dotenv.config({ path: "./config/config.env", quiet: true });
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await seed({ reset: process.argv.includes("--reset") });
    console.log("seed complete");
    console.log(`admin:    ${process.env.ADMIN_EMAIL || "admin@bookstore.com"} / ${process.env.ADMIN_PASSWORD || "Admin@12345"}`);
    console.log("seller:   seller@bookstore.com / Seller@12345");
    console.log("customer: reader@bookstore.com / Reader@12345");
  } catch (error) {
    console.log("seed failed: ", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
