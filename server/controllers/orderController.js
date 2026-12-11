import mongoose from "mongoose";
import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { Book } from "../models/bookSchema.js";
import { Order } from "../models/orderSchema.js";
import { Coupon } from "../models/couponSchema.js";
import { escapeRegex, round2, toText } from "../utils/helpers.js";
import { sendEmailSafely } from "../utils/sendEmail.js";

const shippingFlat = () => Number(process.env.SHIPPING_FLAT ?? 4.99);
const freeShippingOver = () => Number(process.env.FREE_SHIPPING_OVER ?? 50);
const taxRate = () => Number(process.env.TAX_RATE ?? 0);

// The price is ALWAYS calculated here on the server. The total sent by the browser is never trusted.
const buildQuote = async (rawItems, couponCode) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new errorHandler("your cart is empty", 400);
  }
  if (rawItems.length > 50) {
    throw new errorHandler("too many items in one order", 400);
  }

  // same book twice in the cart = one line
  const merged = new Map();
  for (const item of rawItems) {
    const id = String(item.bookId || "");
    const qty = Number(item.qty);
    if (!mongoose.isValidObjectId(id)) {
      throw new errorHandler("invalid book in cart", 400);
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      throw new errorHandler("quantity must be between 1 and 20", 400);
    }
    merged.set(id, Math.min((merged.get(id) || 0) + qty, 20));
  }

  const books = await Book.find({ _id: { $in: [...merged.keys()] } });
  if (books.length !== merged.size) {
    throw new errorHandler("some books in your cart are no longer available", 400);
  }

  const lines = books.map((book) => {
    const qty = merged.get(String(book._id));
    if (book.stock < qty) {
      throw new errorHandler(
        book.stock === 0
          ? `"${book.title}" is out of stock`
          : `only ${book.stock} copies of "${book.title}" left`,
        400,
      );
    }
    return { book, qty, unit: book.finalPrice };
  });

  const itemsTotal = round2(lines.reduce((sum, line) => sum + line.unit * line.qty, 0));

  let coupon = null;
  let discount = 0;
  if (toText(couponCode)) {
    coupon = await Coupon.findOne({ code: toText(couponCode).toUpperCase() });
    if (!coupon) {
      throw new errorHandler("invalid coupon code", 400);
    }
    const problem = coupon.check(itemsTotal);
    if (problem) {
      throw new errorHandler(problem, 400);
    }
    discount = coupon.discountFor(itemsTotal);
  }

  const afterDiscount = round2(itemsTotal - discount);
  const shippingFee =
    itemsTotal === 0 || afterDiscount >= freeShippingOver() ? 0 : shippingFlat();
  const tax = round2(afterDiscount * taxRate());
  const total = round2(afterDiscount + shippingFee + tax);

  return { lines, coupon, itemsTotal, discount, shippingFee, tax, total };
};

// gives the stock back (when an order is cancelled)
const restock = async (order) => {
  await Book.bulkWrite(
    order.items.map((item) => ({
      updateOne: {
        filter: { _id: item.book },
        update: { $inc: { stock: item.qty, soldCount: -item.qty } },
      },
    })),
  );
};

const orderEmail = (order, heading) =>
  `${heading}\n\nOrder number: ${order.orderNumber}\nTotal: $${order.total}\nStatus: ${order.status}\n\n` +
  order.items.map((item) => `- ${item.title} x ${item.qty}`).join("\n") +
  `\n\nThank you for shopping at BookStore.`;

const addressFields = ["fullName", "phone", "line1", "city", "postalCode", "country"];

// ---------------------------------------------------------------- customer

export const getQuote = asyncHandler(async (req, res, next) => {
  const quote = await buildQuote(req.body.items, req.body.couponCode);

  return res.status(200).json({
    success: true,
    itemsTotal: quote.itemsTotal,
    discount: quote.discount,
    shippingFee: quote.shippingFee,
    tax: quote.tax,
    total: quote.total,
    couponCode: quote.coupon ? quote.coupon.code : "",
    freeShippingOver: freeShippingOver(),
  });
});

export const placeOrder = asyncHandler(async (req, res, next) => {
  const { shippingAddress, paymentMethod = "cod", note } = req.body;

  if (!shippingAddress || addressFields.some((field) => !toText(shippingAddress[field]))) {
    return next(new errorHandler("please complete your shipping address", 400));
  }
  if (!["cod", "online"].includes(paymentMethod)) {
    return next(new errorHandler("invalid payment method", 400));
  }

  const quote = await buildQuote(req.body.items, req.body.couponCode);

  // take the stock one book at a time, give everything back if one of them fails
  const reserved = [];
  try {
    for (const line of quote.lines) {
      const result = await Book.updateOne(
        { _id: line.book._id, stock: { $gte: line.qty } },
        { $inc: { stock: -line.qty, soldCount: line.qty } },
      );
      if (result.modifiedCount !== 1) {
        throw new errorHandler(
          `"${line.book.title}" just went out of stock, please update your cart`,
          409,
        );
      }
      reserved.push(line);
    }

    if (quote.coupon) {
      const used = await Coupon.updateOne(
        {
          _id: quote.coupon._id,
          $or: [{ usageLimit: 0 }, { $expr: { $lt: ["$usedCount", "$usageLimit"] } }],
        },
        { $inc: { usedCount: 1 } },
      );
      if (used.modifiedCount !== 1) {
        throw new errorHandler("this coupon has reached its usage limit", 400);
      }
    }

    const address = shippingAddress;
    const order = await Order.create({
      user: req.user._id,
      items: quote.lines.map((line) => ({
        book: line.book._id,
        seller: line.book.seller,
        title: line.book.title,
        author: line.book.author,
        coverImage: line.book.coverImage?.secure_url || "",
        price: line.unit,
        qty: line.qty,
      })),
      shippingAddress: {
        fullName: toText(address.fullName),
        phone: toText(address.phone),
        line1: toText(address.line1),
        line2: toText(address.line2),
        city: toText(address.city),
        state: toText(address.state),
        postalCode: toText(address.postalCode),
        country: toText(address.country),
      },
      paymentMethod,
      // "online" is a demo (no real payment gateway is connected)
      paymentStatus: paymentMethod === "online" || quote.total === 0 ? "paid" : "pending",
      itemsTotal: quote.itemsTotal,
      discount: quote.discount,
      shippingFee: quote.shippingFee,
      tax: quote.tax,
      total: quote.total,
      couponCode: quote.coupon ? quote.coupon.code : "",
      note: toText(note),
      statusHistory: [{ status: "pending" }],
    });

    sendEmailSafely({
      email: req.user.email,
      subject: `BookStore - order ${order.orderNumber} received`,
      message: orderEmail(order, `Hi ${req.user.fullName}, we received your order.`),
    });

    return res.status(201).json({
      success: true,
      message: "order placed",
      order,
    });
  } catch (error) {
    await Book.bulkWrite(
      reserved.map((line) => ({
        updateOne: {
          filter: { _id: line.book._id },
          update: { $inc: { stock: line.qty, soldCount: -line.qty } },
        },
      })),
    ).catch(() => {});
    throw error;
  }
});

export const getMyOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    orders,
  });
});

export const getSingleOrder = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const order = mongoose.isValidObjectId(id)
    ? await Order.findById(id).populate("user", "fullName email")
    : null;
  if (!order) {
    return next(new errorHandler("order not found", 404));
  }

  const ownerId = String(order.user._id || order.user);
  if (ownerId !== String(req.user._id) && req.user.role !== "admin") {
    return next(new errorHandler("you can not see this order", 403));
  }

  return res.status(200).json({
    success: true,
    order,
  });
});

export const cancelOrder = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const order = mongoose.isValidObjectId(id) ? await Order.findById(id) : null;
  if (!order || String(order.user) !== String(req.user._id)) {
    return next(new errorHandler("order not found", 404));
  }

  if (!["pending", "processing"].includes(order.status)) {
    return next(new errorHandler("this order can no longer be cancelled", 400));
  }

  await restock(order);

  order.status = "cancelled";
  if (order.paymentStatus === "paid") {
    order.paymentStatus = "refunded";
  }
  order.statusHistory.push({ status: "cancelled" });
  await order.save();

  return res.status(200).json({
    success: true,
    message: "order cancelled",
    order,
  });
});

// ---------------------------------------------------------------- seller

// orders that contain my books (only my items are shown)
export const getSellerOrders = asyncHandler(async (req, res, next) => {
  const orders = await Order.find({ "items.seller": req.user._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate("user", "fullName");

  const sellerOrders = orders.map((order) => {
    const items = order.items.filter(
      (item) => String(item.seller) === String(req.user._id),
    );
    return {
      _id: order._id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      customer: order.user?.fullName,
      shippingAddress: order.shippingAddress,
      items,
      myTotal: round2(items.reduce((sum, item) => sum + item.price * item.qty, 0)),
    };
  });

  return res.status(200).json({
    success: true,
    orders: sellerOrders,
  });
});

// ---------------------------------------------------------------- admin

export const getAllOrders = asyncHandler(async (req, res, next) => {
  const { status, q } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);

  const filter = {};
  if (toText(status) && status !== "all") {
    filter.status = toText(status);
  }
  if (toText(q)) {
    filter.orderNumber = new RegExp(escapeRegex(toText(q)), "i");
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("user", "fullName email"),
    Order.countDocuments(filter),
  ]);

  return res.status(200).json({
    success: true,
    orders,
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
});

export const updateOrder = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { status, paymentStatus } = req.body;

  const order = mongoose.isValidObjectId(id)
    ? await Order.findById(id).populate("user", "fullName email")
    : null;
  if (!order) {
    return next(new errorHandler("order not found", 404));
  }

  let statusChanged = false;

  if (status && status !== order.status) {
    if (!Order.schema.path("status").enumValues.includes(status)) {
      return next(new errorHandler("invalid status", 400));
    }
    if (order.status === "cancelled") {
      return next(new errorHandler("cancelled orders can not be reopened", 400));
    }
    if (status === "cancelled") {
      await restock(order);
      if (order.paymentStatus === "paid") {
        order.paymentStatus = "refunded";
      }
    }
    if (status === "delivered" && order.paymentMethod === "cod") {
      order.paymentStatus = "paid";
    }
    order.status = status;
    order.statusHistory.push({ status });
    statusChanged = true;
  }

  if (paymentStatus && Order.schema.path("paymentStatus").enumValues.includes(paymentStatus)) {
    order.paymentStatus = paymentStatus;
  }

  await order.save();

  if (statusChanged && order.user?.email) {
    sendEmailSafely({
      email: order.user.email,
      subject: `BookStore - order ${order.orderNumber} is ${order.status}`,
      message: orderEmail(order, `Hi ${order.user.fullName}, your order status changed.`),
    });
  }

  return res.status(200).json({
    success: true,
    message: "order updated",
    order,
  });
});
