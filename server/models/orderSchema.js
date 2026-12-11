import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    title: String,
    author: String,
    coverImage: String,
    price: { type: Number, required: true }, // price of one copy when it was bought
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, unique: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: (value) => value.length > 0,
    },
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      line2: String,
      city: String,
      state: String,
      postalCode: String,
      country: String,
    },
    paymentMethod: { type: String, enum: ["cod", "online"], default: "cod" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "refunded"],
      default: "pending",
    },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
      index: true,
    },
    statusHistory: [
      { status: String, at: { type: Date, default: Date.now }, _id: false },
    ],
    itemsTotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: "" },
    note: { type: String, trim: true, maxLength: 500, default: "" },
  },
  { timestamps: true },
);

orderSchema.index({ "items.book": 1 });
orderSchema.index({ "items.seller": 1 });

orderSchema.pre("validate", function () {
  if (!this.orderNumber) {
    this.orderNumber =
      "BK-" +
      Date.now().toString(36).toUpperCase() +
      Math.random().toString(36).slice(2, 5).toUpperCase();
  }
});

export const Order = mongoose.model("Order", orderSchema);
