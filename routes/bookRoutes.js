
import express from "express";

import {
  getBooks,
  getBookCategories,
  getBook,
  createBook,
  updateBook,
  deleteBook
} from "../controllers/bookController.js";

import {
  bookSchema,
  updateBookSchema
} from "../validators/authValidator.js";

import validate from "../middleware/validateMiddleware.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getBooks);
router.get("/categories", getBookCategories);
router.get("/:id", getBook);

// Protected admin routes
router.post(
  "/",
  protect,
  adminOnly,
  validate(bookSchema),
  createBook
);

router.put(
  "/:id",
  protect,
  adminOnly,
  validate(updateBookSchema),
  updateBook
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteBook
);

export default router;
