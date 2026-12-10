
import Book from "../models/Book.js";
import Purchase from "../models/Purchase.js";
import Borrow from "../models/Borrow.js";

// GET ALL BOOKS
export const getBooks = async (req, res, next) => {
  try {
    const {
      search,
      category,
      availability,
      sort = "newest",
      page = 1,
      limit = 12
    } = req.query;

    const filter = { isActive: { $ne: false } };

    if (search) {
      const term = new RegExp(String(search).trim(), "i");
      filter.$or = [{ title: term }, { author: term }, { isbn: term }];
    }

    if (category) {
      filter.category = String(category).trim();
    }
    if (availability === "available") filter.availableQuantity = { $gt: 0 };
    if (availability === "unavailable") filter.availableQuantity = { $lte: 0 };

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      title: { title: 1 },
      stock: { totalStock: -1 },
      available: { availableQuantity: -1 }
    };

    const pageNumber = Math.max(Number(page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(limit) || 12, 1), 100);
    const total = await Book.countDocuments(filter);
    const books = await Book.find(filter)
      .populate("createdBy", "name email")
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.status(200).json({
      success: true,
      count: total,
      books,
      pagination: {
        page: pageNumber,
        limit: pageSize,
        pages: Math.ceil(total / pageSize),
        total
      }
    });

  } catch (error) {
    next(error);
  }
};

export const getBookCategories = async (req, res, next) => {
  try {
    const categories = await Book.distinct("category", { isActive: { $ne: false } });
    res.status(200).json({ success: true, categories: categories.sort((a, b) => a.localeCompare(b)) });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE BOOK
export const getBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    res.status(200).json({
      success: true,
      book
    });

  } catch (error) {
    next(error);
  }
};

// CREATE BOOK
export const createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      description,
      publisher,
      publishedYear,
      image,
      copies,
      price
    } = req.body;
    const stock = Number(copies);

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      description,
      publisher,
      publishedYear: publishedYear ? Number(publishedYear) : undefined,
      image,
      price: Number(price || 0),
      copies: stock,
      totalStock: stock,
      availableCopies: stock,
      availableQuantity: stock,
      borrowedQuantity: 0,
      soldQuantity: 0,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully",
      book
    });

  } catch (error) {
    next(error);
  }
};

// UPDATE BOOK
export const updateBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      description,
      publisher,
      publishedYear,
      image,
      copies,
      price,
      stockAction,
      stockQuantity
    } = req.body;

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    if (copies !== undefined || stockAction) {
      const borrowed = book.borrowedQuantity || 0;
      const sold = book.soldQuantity || 0;
      let newTotal = copies !== undefined
        ? Number(copies)
        : (book.totalStock || book.copies || 0);
      if (stockAction === "increase") newTotal += Number(stockQuantity || 0);
      if (stockAction === "decrease") newTotal -= Number(stockQuantity || 0);

      if (newTotal < borrowed + sold) {
        return res.status(400).json({
          success: false,
          message: "Stock cannot be less than borrowed plus sold copies"
        });
      }

      book.copies = newTotal;
      book.totalStock = newTotal;
      book.availableCopies = newTotal - borrowed - sold;
      book.availableQuantity = newTotal - borrowed - sold;
    }

    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (isbn !== undefined) book.isbn = isbn;
    if (category !== undefined) book.category = category;
    if (description !== undefined) book.description = description;
    if (publisher !== undefined) book.publisher = publisher;
    if (publishedYear !== undefined) book.publishedYear = Number(publishedYear);
    if (image !== undefined) book.image = image;
    if (price !== undefined) book.price = Number(price);

    await book.save();

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      book
    });

  } catch (error) {
    next(error);
  }
};

// DELETE BOOK
export const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    const [purchaseCount, borrowCount] = await Promise.all([
      Purchase.exists({ book: book._id }),
      Borrow.exists({ book: book._id })
    ]);

    if (purchaseCount || borrowCount) {
      book.isActive = false;
      await book.save();
      return res.status(200).json({
        success: true,
        message: "Book deactivated to preserve transaction history"
      });
    }

    await book.deleteOne();

    res.status(200).json({
      success: true,
      message: "Book deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};
