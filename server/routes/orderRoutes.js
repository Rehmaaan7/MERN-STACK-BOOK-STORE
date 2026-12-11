import express from "express";
import {
  cancelOrder,
  getAllOrders,
  getMyOrders,
  getQuote,
  getSellerOrders,
  getSingleOrder,
  placeOrder,
  updateOrder,
} from "../controllers/orderController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isAdmin, isSeller } from "../middlewares/authorizationMiddleware.js";

const router = express.Router();

// customer
router.post("/quote", isAuthenticated, getQuote);
router.post("/place/new", isAuthenticated, placeOrder);
router.get("/get/mine", isAuthenticated, getMyOrders);
router.get("/single/:id", isAuthenticated, getSingleOrder);
router.put("/cancel/:id", isAuthenticated, cancelOrder);

// seller
router.get("/get/seller", isAuthenticated, isSeller, getSellerOrders);

// admin
router.get("/get/all", isAuthenticated, isAdmin, getAllOrders);
router.put("/update/:id", isAuthenticated, isAdmin, updateOrder);

export default router;
