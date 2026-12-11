import express from "express";
import {
  getAdminStats,
  getSellerStats,
} from "../controllers/statsController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isAdmin, isSeller } from "../middlewares/authorizationMiddleware.js";

const router = express.Router();

router.get("/admin", isAuthenticated, isAdmin, getAdminStats);
router.get("/seller", isAuthenticated, isSeller, getSellerStats);

export default router;
