import express from "express";
import {
  addCoupon,
  deleteCoupon,
  getAllCoupons,
  updateCoupon,
  validateCoupon,
} from "../controllers/couponController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isAdmin } from "../middlewares/authorizationMiddleware.js";

const router = express.Router();

router.post("/validate", isAuthenticated, validateCoupon);

router.get("/get/all", isAuthenticated, isAdmin, getAllCoupons);
router.post("/add/new", isAuthenticated, isAdmin, addCoupon);
router.put("/update/:id", isAuthenticated, isAdmin, updateCoupon);
router.delete("/delete/:id", isAuthenticated, isAdmin, deleteCoupon);

export default router;
