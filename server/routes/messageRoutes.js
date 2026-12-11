import express from "express";
import {
  deleteMessage,
  getAllMessages,
  readMessage,
  sendMessage,
} from "../controllers/messageController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isAdmin } from "../middlewares/authorizationMiddleware.js";
import { formLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

router.post("/send", formLimiter, sendMessage);

router.delete("/delete/:id", isAuthenticated, isAdmin, deleteMessage);
router.put("/read/:id", isAuthenticated, isAdmin, readMessage);
router.get("/get/all", isAuthenticated, isAdmin, getAllMessages);

export default router;
