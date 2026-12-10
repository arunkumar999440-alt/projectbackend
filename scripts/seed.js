import dotenv from "dotenv";
import bcrypt from "bcrypt";
import connectDB from "../config/db.js";
import Book from "../models/Book.js";
import User from "../models/User.js";

dotenv.config();

const books = [
  ["Clean Code", "Robert C. Martin", "9780132350884", "Programming", "A guide to writing readable, maintainable code.", "Pearson", 2008, 12, 39.99],
  ["Introduction to Algorithms", "Thomas H. Cormen", "9780262046305", "Computer Science", "Comprehensive coverage of algorithms and data structures.", "MIT Press", 2022, 8, 89.99],
  ["Artificial Intelligence: A Modern Approach", "Stuart Russell", "9780134610993", "Artificial Intelligence", "Foundational and contemporary approaches to AI.", "Pearson", 2020, 7, 99.99],
  ["Hands-On Machine Learning", "Aurelien Geron", "9781492032649", "Machine Learning", "Practical machine learning with Scikit-Learn and TensorFlow.", "O'Reilly", 2022, 10, 74.99],
  ["Database System Concepts", "Abraham Silberschatz", "9781260084504", "Database Management", "A systematic introduction to database systems.", "McGraw Hill", 2020, 9, 79.99],
  ["Discrete Mathematics and Its Applications", "Kenneth Rosen", "9781260091991", "Mathematics", "Applications-oriented discrete mathematics.", "McGraw Hill", 2018, 11, 69.99],
  ["A Brief History of Time", "Stephen Hawking", "9780553380163", "Science", "A landmark introduction to cosmology and the universe.", "Bantam", 1998, 6, 18.99],
  ["The Hobbit", "J. R. R. Tolkien", "9780547928227", "Fiction", "A classic fantasy adventure.", "Mariner Books", 2012, 15, 14.99],
  ["The Guinness World Records 2025", "Guinness World Records", "9781913484691", "General Knowledge", "A collection of extraordinary world records.", "Guinness World Records", 2024, 5, 28.99]
];

async function seed() {
  await connectDB();
  let owner = await User.findOne({ role: "admin" });
  if (!owner) {
    owner = await User.create({
      name: "Library Admin",
      email: "admin@library.local",
      password: await bcrypt.hash("Admin123!", 12),
      role: "admin"
    });
  }

  let created = 0;
  for (const [title, author, isbn, category, description, publisher, publishedYear, stock, price] of books) {
    if (await Book.findOne({ isbn })) continue;
    await Book.create({
      title, author, isbn, category, description, publisher, publishedYear, price,
      copies: stock, totalStock: stock, availableCopies: stock, availableQuantity: stock,
      borrowedQuantity: 0, soldQuantity: 0, createdBy: owner._id
    });
    created++;
  }
  console.log(`Seed complete. Added ${created} new sample books.`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
