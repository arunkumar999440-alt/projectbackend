import mongoose from "mongoose";
import Book from "../models/Book.js";
import Purchase from "../models/Purchase.js";
import Borrow from "../models/Borrow.js";
import ReturnRecord from "../models/ReturnRecord.js";

const quantityError = (res, message) => res.status(400).json({ success: false, message });

export const purchaseBook = async (req, res, next) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) return quantityError(res, "Quantity must be a positive integer");

    const book = await Book.findOneAndUpdate(
      { _id: bookId, isActive: { $ne: false }, $expr: { $gte: [{ $ifNull: ["$availableQuantity", "$availableCopies"] }, qty] } },
      { $inc: { availableCopies: -qty, availableQuantity: -qty, soldQuantity: qty } },
      { new: true }
    );
    if (!book) return quantityError(res, "Book is unavailable or the requested quantity exceeds stock");

    const purchase = await Purchase.create({
      member: req.user._id,
      book: book._id,
      quantity: qty,
      pricePerBook: book.price || 0,
      totalAmount: (book.price || 0) * qty,
      transactionDate: new Date()
    });

    res.status(201).json({ success: true, message: "Purchase completed successfully", purchase });
  } catch (error) { next(error); }
};

export const getPurchases = async (req, res, next) => {
  try {
    const admin = req.user.role === "admin";
    const filter = admin ? {} : { member: req.user._id };
    const purchases = await Purchase.find(filter)
      .populate("member", "name email")
      .populate("book", "title author isbn image price")
      .sort({ transactionDate: -1 });
    res.status(200).json({ success: true, count: purchases.length, purchases });
  } catch (error) { next(error); }
};

export const getMyPurchases = async (req, res, next) => {
  req.params = req.params || {};
  return getPurchases(req, res, next);
};

export const getPurchase = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin"
      ? { _id: req.params.id }
      : { _id: req.params.id, member: req.user._id };
    const purchase = await Purchase.findOne(filter).populate("member", "name email").populate("book");
    if (!purchase) return res.status(404).json({ success: false, message: "Purchase not found" });
    res.status(200).json({ success: true, purchase });
  } catch (error) { next(error); }
};

export const borrowBook = async (req, res, next) => {
  try {
    const { bookId, quantity = 1, expectedReturnDate } = req.body;
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) return quantityError(res, "Quantity must be a positive integer");

    let due = expectedReturnDate ? new Date(expectedReturnDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    if (Number.isNaN(due.getTime()) || due <= new Date()) return quantityError(res, "Expected return date must be valid and in the future");

    const book = await Book.findOneAndUpdate(
      { _id: bookId, isActive: { $ne: false }, $expr: { $gte: [{ $ifNull: ["$availableQuantity", "$availableCopies"] }, qty] } },
      { $inc: { availableCopies: -qty, availableQuantity: -qty, borrowedQuantity: qty } },
      { new: true }
    );
    if (!book) return quantityError(res, "Book is unavailable or the requested quantity exceeds stock");

    const borrow = await Borrow.create({
      member: req.user._id,
      book: book._id,
      borrowedQuantity: qty,
      borrowDate: new Date(),
      expectedReturnDate: due,
      status: "Borrowed"
    });

    res.status(201).json({ success: true, message: "Book borrowed successfully", borrow });
  } catch (error) { next(error); }
};

export const getBorrows = async (req, res, next) => {
  try {
    await updateOverdueStatuses();
    const filter = req.user.role === "admin" ? {} : { member: req.user._id };
    const borrows = await Borrow.find(filter).populate("member", "name email").populate("book", "title author isbn image").sort({ borrowDate: -1 });
    res.status(200).json({ success: true, count: borrows.length, borrows });
  } catch (error) { next(error); }
};

export const getMyBorrows = async (req, res, next) => getBorrows(req, res, next);

export const getBorrow = async (req, res, next) => {
  try {
    await updateOverdueStatuses();
    const filter = req.user.role === "admin" ? { _id: req.params.id } : { _id: req.params.id, member: req.user._id };
    const borrow = await Borrow.findOne(filter).populate("member", "name email").populate("book");
    if (!borrow) return res.status(404).json({ success: false, message: "Borrow record not found" });
    res.status(200).json({ success: true, borrow });
  } catch (error) { next(error); }
};

async function updateOverdueStatuses() {
  const now = new Date();
  const overdueRecords = await Borrow.find({ status: { $ne: "Returned" }, expectedReturnDate: { $lt: now } });
  await Promise.all(overdueRecords.map(async (record) => {
    const pending = record.borrowedQuantity - record.returnedQuantity;
    if (pending <= 0) return;
    const overdueDays = Math.max(1, Math.ceil((now - record.expectedReturnDate) / 86400000));
    record.status = "Overdue";
    record.overdueDays = overdueDays;
    await record.save();
  }));
}

export const returnBook = async (req, res, next) => {
  try {
    const { borrowId, quantity = 1 } = req.body;
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) return quantityError(res, "Quantity must be a positive integer");

    const borrow = await Borrow.findOne({ _id: borrowId, member: req.user._id });
    if (!borrow) return res.status(404).json({ success: false, message: "Borrow record not found" });
    const pending = borrow.borrowedQuantity - borrow.returnedQuantity;
    if (qty > pending) return quantityError(res, "Cannot return more copies than currently borrowed");

    const book = await Book.findByIdAndUpdate(
      borrow.book,
      { $inc: { availableCopies: qty, availableQuantity: qty, borrowedQuantity: -qty } },
      { new: true }
    );
    if (!book) return res.status(404).json({ success: false, message: "Book not found" });

    const now = new Date();
    const overdueDays = now > borrow.expectedReturnDate
      ? Math.ceil((now - borrow.expectedReturnDate) / 86400000)
      : 0;
    borrow.returnedQuantity += qty;
    const remaining = borrow.borrowedQuantity - borrow.returnedQuantity;
    borrow.actualReturnDate = remaining === 0 ? now : borrow.actualReturnDate;
    borrow.status = remaining === 0 ? "Returned" : (now > borrow.expectedReturnDate ? "Overdue" : "Borrowed");
    borrow.overdueDays = overdueDays;
    await borrow.save();

    await ReturnRecord.create({
      borrow: borrow._id,
      member: req.user._id,
      book: borrow.book,
      quantity: qty,
      actualReturnDate: now,
      overdueDays
    });

    res.status(200).json({ success: true, message: "Book returned successfully", borrow });
  } catch (error) { next(error); }
};

export const getMyReturns = async (req, res, next) => {
  try {
    const records = await ReturnRecord.find({ member: req.user._id })
      .populate("book", "title author isbn")
      .populate("borrow")
      .sort({ actualReturnDate: -1 });
    res.status(200).json({ success: true, count: records.length, returns: records });
  } catch (error) { next(error); }
};
