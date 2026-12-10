import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  purchaseBook, getPurchases, getMyPurchases, getPurchase,
  borrowBook, getBorrows, getMyBorrows, getBorrow,
  returnBook, getMyReturns
} from "../controllers/transactionController.js";

const router = express.Router();

router.post("/purchases", protect, purchaseBook);
router.get("/purchases", protect, adminOnly, getPurchases);
router.get("/purchases/my", protect, getMyPurchases);
router.get("/purchases/:id", protect, getPurchase);

router.post("/borrows", protect, borrowBook);
router.get("/borrows", protect, adminOnly, getBorrows);
router.get("/borrows/my", protect, getMyBorrows);
router.get("/borrows/:id", protect, getBorrow);

router.post("/returns", protect, returnBook);
router.get("/returns/my", protect, getMyReturns);

export default router;
