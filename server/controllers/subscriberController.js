import { asyncHandler } from "../middlewares/catchAsyncErrors.js";
import errorHandler from "../middlewares/error.js";
import { Subscriber } from "../models/subscriberSchema.js";
import { toText } from "../utils/helpers.js";

export const subscribe = asyncHandler(async (req, res, next) => {
  const email = toText(req.body.email).toLowerCase();

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return next(new errorHandler("please enter a valid email", 400));
  }

  if (await Subscriber.exists({ email })) {
    return res.status(200).json({
      success: true,
      message: "you are already subscribed",
    });
  }

  await Subscriber.create({ email });

  return res.status(201).json({
    success: true,
    message: "subscribed! watch your inbox for new arrivals",
  });
});

export const getAllSubscribers = asyncHandler(async (req, res, next) => {
  const subscribers = await Subscriber.find().sort({ createdAt: -1 }).limit(500);

  return res.status(200).json({
    success: true,
    subscribers,
  });
});
