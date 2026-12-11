import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const addressSchema = new mongoose.Schema({
  label: { type: String, default: "Home", trim: true },
  fullName: {
    type: String,
    required: [true, "address: full name is required"],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, "address: phone is required"],
    trim: true,
  },
  line1: {
    type: String,
    required: [true, "address: line 1 is required"],
    trim: true,
  },
  line2: { type: String, default: "", trim: true },
  city: {
    type: String,
    required: [true, "address: city is required"],
    trim: true,
  },
  state: { type: String, default: "", trim: true },
  postalCode: {
    type: String,
    required: [true, "address: postal code is required"],
    trim: true,
  },
  country: { type: String, default: "Pakistan", trim: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "full name is required"],
      trim: true,
      minLength: [2, "full name must be atleast 2 characters"],
    },
    email: {
      type: String,
      required: [true, "email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "password is required"],
      minLength: [8, "password must be atleast 8 characters"],
      select: false,
    },
    role: {
      type: String,
      enum: ["customer", "seller", "admin", "owner"],
      default: "customer",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    addresses: [addressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Book" }],
    isBlocked: {
      type: Boolean,
      default: false,
    },
    resetPasswordToken: String,
    resetTokenExpire: Date,
  },
  {
    timestamps: true,
  },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.generateJsonWebToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.EXPIRES_IN,
  });
};

userSchema.methods.generateResetToken = function () {
  const token = crypto.randomBytes(20).toString("hex");

  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");

  this.resetTokenExpire = Date.now() + 15 * 60 * 1000;

  return token;
};

// never send the password (or reset token) to the browser
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.resetPasswordToken;
    delete ret.resetTokenExpire;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model("User", userSchema);
