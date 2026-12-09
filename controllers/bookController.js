
import Book from "../models/Book.js";

// GET ALL BOOKS
export const getBooks = async (req, res, next) => {
  try {
    const {
      search,
      category,
      sort = "newest",
      page = 1,
      limit = 12
    } = req.query;

    const filter = {};

    if (search) {
      const term = new RegExp(String(search).trim(), "i");
      filter.$or = [{ title: term }, { author: term }, { isbn: term }];
    }

    if (category) {
      filter.category = String(category).trim();
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      title: { title: 1 },
      available: { availableCopies: -1 }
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
      image,
      copies
    } = req.body;

    const book = await Book.create({
      title,
      author,
      isbn,
      category,
      description,
      image,
      copies,
      availableCopies: copies,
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
      image,
      copies
    } = req.body;

    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: "Book not found"
      });
    }

    if (copies !== undefined) {
      const borrowed = book.copies - book.availableCopies;

      if (copies < borrowed) {
        return res.status(400).json({
          success: false,
          message: "Copies cannot be less than borrowed copies"
        });
      }

      book.copies = copies;
      book.availableCopies = copies - borrowed;
    }

    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (isbn !== undefined) book.isbn = isbn;
    if (category !== undefined) book.category = category;
    if (description !== undefined) book.description = description;
    if (image !== undefined) book.image = image;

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

    await book.deleteOne();

    res.status(200).json({
      success: true,
      message: "Book deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};
