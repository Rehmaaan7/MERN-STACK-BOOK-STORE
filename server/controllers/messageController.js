import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { Message } from "../models/messageSchema.js";
import { toText } from "../utils/helpers.js";

export const sendMessage = asyncHandler(async (req, res, next) => {
  const senderName = toText(req.body.senderName);
  const senderEmail = toText(req.body.senderEmail);
  const subject = toText(req.body.subject);
  const message = toText(req.body.message);

  if (!senderName || !senderEmail || !subject || !message) {
    return next(new errorHandler("please fill the form", 400));
  }

  const newMessage = await Message.create({
    senderName,
    senderEmail,
    subject,
    message,
  });

  return res.status(201).json({
    success: true,
    message: "message sent, we will reply soon",
    newMessage,
  });
});

export const readMessage = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const message = await Message.findByIdAndUpdate(
    id,
    { read: req.body?.read === false ? false : true },
    { new: true },
  );
  if (!message) {
    return next(new errorHandler("message not found", 404));
  }

  return res.status(200).json({
    success: true,
    message,
  });
});

export const deleteMessage = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  const deletingMessage = await Message.findByIdAndDelete(id);
  if (!deletingMessage) {
    return next(new errorHandler("no message found to delete", 404));
  }

  return res.status(200).json({
    success: true,
    message: "message deleted",
  });
});

export const getAllMessages = asyncHandler(async (req, res, next) => {
  const messages = await Message.find().sort({ createdAt: -1 }).limit(200);

  return res.status(200).json({
    success: true,
    messages,
  });
});
