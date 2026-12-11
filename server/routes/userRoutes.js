import express from "express";
import {
  changePassword,
  forgotPassword,
  getAllUsers,
  getUserInfo,
  getWishlist,
  logIn,
  logOut,
  registerUser,
  resetPassword,
  toggleBlockUser,
  toggleWishlist,
  updateUser,
  updateUserRole,
} from "../controllers/userController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isAdmin } from "../middlewares/authorizationMiddleware.js";
import { authLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

// public
router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, logIn);
router.post("/forgot/password", authLimiter, forgotPassword);
router.post("/reset/password/:token", authLimiter, resetPassword);

// logged in users (customer, seller, admin)
router.get("/logout", isAuthenticated, logOut);
router.get("/current/profile", isAuthenticated, getUserInfo);
router.put("/update/profile", isAuthenticated, updateUser);
router.put("/update/password", isAuthenticated, changePassword);
router.get("/get/wishlist", isAuthenticated, getWishlist);
router.post("/toggle/wishlist/:bookId", isAuthenticated, toggleWishlist);

// admin only
router.get("/get/all/users", isAuthenticated, isAdmin, getAllUsers);
router.put("/update/role/:id", isAuthenticated, isAdmin, updateUserRole);
router.put("/block/:id", isAuthenticated, isAdmin, toggleBlockUser);

export default router;
