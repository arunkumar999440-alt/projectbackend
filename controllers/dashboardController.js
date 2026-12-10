import Book from "../models/Book.js";
import User from "../models/User.js";
import Purchase from "../models/Purchase.js";
import Borrow from "../models/Borrow.js";

export const getAdminDashboard = async (req, res, next) => {
  try {
    const [books, members, purchases, borrows] = await Promise.all([
      Book.find({ isActive: { $ne: false } }),
      User.countDocuments({ role: "member" }),
      Purchase.countDocuments(),
      Borrow.countDocuments()
    ]);
    const stats = books.reduce((sum, book) => {
      sum.totalCopies += book.totalStock || book.copies || 0;
      sum.availableCopies += book.availableQuantity ?? book.availableCopies ?? 0;
      sum.borrowedCopies += book.borrowedQuantity || 0;
      sum.soldCopies += book.soldQuantity || 0;
      return sum;
    }, { totalCopies: 0, availableCopies: 0, borrowedCopies: 0, soldCopies: 0 });

    const now = new Date();
    const overdueBooks = await Borrow.countDocuments({
      status: { $ne: "Returned" },
      actualReturnDate: { $exists: false },
      expectedReturnDate: { $lt: now }
    });
    const recentBooks = await Book.find({ isActive: { $ne: false } }).sort({ createdAt: -1 }).limit(5);
    const recentTransactions = await Promise.all([
      Purchase.find().populate("member", "name").populate("book", "title").sort({ transactionDate: -1 }).limit(5).lean(),
      Borrow.find().populate("member", "name").populate("book", "title").sort({ borrowDate: -1 }).limit(5).lean()
    ]);

    res.status(200).json({
      success: true,
      ...stats,
      totalTitles: books.length,
      totalMembers: members,
      totalPurchases: purchases,
      totalBorrows: borrows,
      overdueBooks,
      recentBooks,
      recentTransactions: [
        ...recentTransactions[0].map((item) => ({ ...item, transactionType: "Purchase" })),
        ...recentTransactions[1].map((item) => ({ ...item, transactionType: "Borrow" }))
      ].sort((a, b) => new Date(b.transactionDate || b.borrowDate) - new Date(a.transactionDate || a.borrowDate)).slice(0, 10)
    });
  } catch (error) { next(error); }
};

export const getMemberDashboard = async (req, res, next) => {
  try {
    const [purchases, borrows] = await Promise.all([
      Purchase.countDocuments({ member: req.user._id }),
      Borrow.find({ member: req.user._id })
    ]);
    const now = new Date();
    const borrowed = borrows.filter((item) => item.borrowedQuantity > item.returnedQuantity);
    res.status(200).json({
      success: true,
      totalPurchases: purchases,
      currentBorrows: borrowed.reduce((sum, item) => sum + item.borrowedQuantity - item.returnedQuantity, 0),
      overdueBooks: borrowed.filter((item) => item.expectedReturnDate < now).length
    });
  } catch (error) { next(error); }
};
