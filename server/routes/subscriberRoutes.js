import express from "express";
import {
  getAllSubscribers,
  subscribe,
} from "../controllers/subscriberController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isAdmin } from "../middlewares/authorizationMiddleware.js";
import { formLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

router.post("/subscribe", formLimiter, subscribe);

router.get("/get/all", isAuthenticated, isAdmin, getAllSubscribers);

export default router;
