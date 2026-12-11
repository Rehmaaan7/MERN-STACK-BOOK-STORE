import express from "express";
import {
  addReview,
  deleteReview,
  getBookReviews,
} from "../controllers/reviewController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.get("/get/:bookId", getBookReviews);
router.post("/add/:bookId", isAuthenticated, addReview);
router.delete("/delete/:id", isAuthenticated, deleteReview);

export default router;
