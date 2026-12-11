import express from "express";
import {
  addNewBook,
  deleteBook,
  getAllBooks,
  getBookMeta,
  getHomeBooks,
  getMyBooks,
  getSingleBook,
  updateBook,
} from "../controllers/bookController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { isSellerOrAdmin } from "../middlewares/authorizationMiddleware.js";

const router = express.Router();

// public
router.get("/get/all", getAllBooks);
router.get("/get/meta", getBookMeta);
router.get("/get/home", getHomeBooks);
router.get("/single/:id", getSingleBook);

// seller (own books) and admin (all books)
router.get("/get/mine", isAuthenticated, isSellerOrAdmin, getMyBooks);
router.post("/add/new", isAuthenticated, isSellerOrAdmin, addNewBook);
router.put("/update/:id", isAuthenticated, isSellerOrAdmin, updateBook);
router.delete("/delete/:id", isAuthenticated, isSellerOrAdmin, deleteBook);

export default router;
