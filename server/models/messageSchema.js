import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    senderName: {
      type: String,
      required: [true, "name is required"],
      minLength: [3, "name must be atleast 3 characters!"],
      trim: true,
    },

    senderEmail: {
      type: String,
      required: [true, "please fill your email to contact you back"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "please enter a valid email"],
    },

    subject: {
      type: String,
      minLength: [3, "subject must be atleast 3 characters!"],
      trim: true,
    },

    message: {
      type: String,
      required: [true, "message is required"],
      minLength: [10, "message must be atleast 10 characters!"],
      maxLength: [3000, "message is too long"],
      trim: true,
    },

    read: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export const Message = mongoose.model("Message", messageSchema);
