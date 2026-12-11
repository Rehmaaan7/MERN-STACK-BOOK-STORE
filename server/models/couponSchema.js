import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "coupon code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      maxLength: 30,
    },
    description: { type: String, trim: true, default: "" },
    type: {
      type: String,
      enum: ["percent", "fixed"],
      required: [true, "coupon type is required"],
    },
    value: {
      type: Number,
      required: [true, "coupon value is required"],
      min: [0, "coupon value can not be negative"],
    },
    minOrder: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: 0, min: 0 }, // 0 = no limit
    expiresAt: { type: Date },
    usageLimit: { type: Number, default: 0, min: 0 }, // 0 = unlimited
    usedCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// returns a message if the coupon can not be used, otherwise null
couponSchema.methods.check = function (subtotal) {
  if (!this.active) return "this coupon is not active";
  if (this.expiresAt && this.expiresAt < new Date())
    return "this coupon has expired";
  if (this.usageLimit && this.usedCount >= this.usageLimit) {
    return "this coupon has reached its usage limit";
  }
  if (subtotal < this.minOrder)
    return `minimum order for this coupon is $${this.minOrder}`;
  return null;
};

// how much money this coupon takes off
couponSchema.methods.discountFor = function (subtotal) {
  let discount =
    this.type === "percent" ? (subtotal * this.value) / 100 : this.value;
  if (this.type === "percent" && this.maxDiscount > 0) {
    discount = Math.min(discount, this.maxDiscount);
  }
  return Math.min(Math.round(discount * 100) / 100, subtotal);
};

export const Coupon = mongoose.model("Coupon", couponSchema);
