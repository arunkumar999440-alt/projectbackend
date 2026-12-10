import dotenv from "dotenv";
import connectDB from "../config/db.js";
import Book from "../models/Book.js";
import User from "../models/User.js";

dotenv.config();

const books = [
  {
    title: "Pride and Prejudice", author: "Jane Austen", isbn: "9780141439518",
    category: "English Literature and Classics", publisher: "Penguin Books", publishedYear: 2003,
    description: "A witty novel of manners, family expectations, and changing first impressions.",
    price: 12.99, stock: 8
  },
  {
    title: "Jane Eyre", author: "Charlotte Brontë", isbn: "9780141441146",
    category: "English Literature and Classics", publisher: "Penguin Classics", publishedYear: 2006,
    description: "An independent young woman seeks purpose, belonging, and love.",
    price: 13.99, stock: 7
  },
  {
    title: "Wuthering Heights", author: "Emily Brontë", isbn: "9780141439556",
    category: "English Literature and Classics", publisher: "Penguin Classics", publishedYear: 2002,
    description: "A dramatic story of passion and family conflict on the Yorkshire moors.",
    price: 12.99, stock: 6
  },
  {
    title: "Great Expectations", author: "Charles Dickens", isbn: "9780141439563",
    category: "English Literature and Classics", publisher: "Penguin Books", publishedYear: 1993,
    description: "Pip's coming-of-age journey explores ambition, loyalty, and social class.",
    price: 14.99, stock: 8
  },
  {
    title: "Oliver Twist", author: "Charles Dickens", isbn: "9780141439747",
    category: "English Literature and Classics", publisher: "Penguin Books", publishedYear: 2003,
    description: "A young orphan navigates hardship and injustice in Victorian London.",
    price: 13.99, stock: 7
  },
  {
    title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "9780743273565",
    category: "English Literature and Classics", publisher: "Scribner", publishedYear: 2004,
    description: "A portrait of wealth, longing, and reinvention in Jazz Age America.",
    price: 14.99, stock: 9
  },
  {
    title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "9780061120084",
    category: "English Literature and Classics", publisher: "Harper Perennial", publishedYear: 2006,
    description: "A young girl's perspective frames a story of justice and conscience.",
    price: 15.99, stock: 10
  },
  {
    title: "Little Women", author: "Louisa May Alcott", isbn: "9780147514011",
    category: "English Literature and Classics", publisher: "Puffin Books", publishedYear: 2015,
    description: "The four March sisters grow up, pursue their ambitions, and support one another.",
    price: 12.99, stock: 8
  },
  {
    title: "The Old Man and the Sea", author: "Ernest Hemingway", isbn: "9780684801223",
    category: "English Literature and Classics", publisher: "Scribner", publishedYear: 1996,
    description: "An aging fisherman's solitary struggle becomes a meditation on endurance.",
    price: 11.99, stock: 6
  },
  {
    title: "Animal Farm", author: "George Orwell", isbn: "9780451526342",
    category: "English Literature and Classics", publisher: "Signet Classics", publishedYear: 1996,
    description: "A farmyard revolution becomes a sharp fable about power and propaganda.",
    price: 10.99, stock: 8
  },
  {
    title: "The Notebook", author: "Nicholas Sparks", isbn: "9780446605236",
    category: "Romance and Love Stories", publisher: "Warner Books", publishedYear: 2004,
    description: "A long-lasting relationship is remembered through a shared story.",
    price: 13.99, stock: 6
  },
  {
    title: "Me Before You", author: "Jojo Moyes", isbn: "9780143124542",
    category: "Romance and Love Stories", publisher: "Penguin Books", publishedYear: 2013,
    description: "An unexpected friendship changes the outlook of two very different people.",
    price: 14.99, stock: 7
  },
  {
    title: "The Fault in Our Stars", author: "John Green", isbn: "9780142424179",
    category: "Romance and Love Stories", publisher: "Dutton Books", publishedYear: 2012,
    description: "Two teenagers meet and find humor, connection, and meaning together.",
    price: 13.99, stock: 8
  },
  {
    title: "Sense and Sensibility", author: "Jane Austen", isbn: "9780141439662",
    category: "Romance and Love Stories", publisher: "Penguin Books", publishedYear: 2003,
    description: "Two sisters navigate love and security in contrasting ways.",
    price: 12.99, stock: 6
  },
  {
    title: "Persuasion", author: "Jane Austen", isbn: "9780141439686",
    category: "Romance and Love Stories", publisher: "Penguin Books", publishedYear: 2003,
    description: "A second chance at love arrives years after a painful separation.",
    price: 12.99, stock: 6
  },
  {
    title: "Romeo and Juliet", author: "William Shakespeare", isbn: "9780743477116",
    category: "Romance and Love Stories", publisher: "Simon & Schuster", publishedYear: 2004,
    description: "A tragedy of young love caught between two feuding families.",
    price: 10.99, stock: 8
  },
  {
    title: "The Time Traveler's Wife", author: "Audrey Niffenegger", isbn: "9780156029438",
    category: "Romance and Love Stories", publisher: "Mariner Books", publishedYear: 2004,
    description: "A relationship unfolds across an unpredictable pattern of time travel.",
    price: 15.99, stock: 5
  },
  {
    title: "It Ends with Us", author: "Colleen Hoover", isbn: "9781501110368",
    category: "Romance and Love Stories", publisher: "Atria Books", publishedYear: 2016,
    description: "A young woman confronts difficult choices about love and the future.",
    price: 16.99, stock: 7
  },
  {
    title: "The Rosie Project", author: "Graeme Simsion", isbn: "9781476729091",
    category: "Romance and Love Stories", publisher: "Simon & Schuster", publishedYear: 2013,
    description: "A meticulous genetics professor's search for a partner takes an unexpected turn.",
    price: 14.99, stock: 5
  },
  {
    title: "Clean Code", author: "Robert C. Martin", isbn: "9780132350884",
    category: "Programming and Technology", publisher: "Prentice Hall", publishedYear: 2008,
    description: "Practical principles for writing clear, maintainable software.",
    price: 39.99, stock: 10
  },
  {
    title: "The Pragmatic Programmer", author: "Andrew Hunt and David Thomas", isbn: "9780135957059",
    category: "Programming and Technology", publisher: "Addison-Wesley", publishedYear: 2019,
    description: "A collection of practical techniques for thoughtful software development.",
    price: 44.99, stock: 8
  },
  {
    title: "Introduction to Algorithms", author: "Thomas H. Cormen and others", isbn: "9780262046305",
    category: "Programming and Technology", publisher: "MIT Press", publishedYear: 2022,
    description: "A broad introduction to algorithm design, analysis, and applications.",
    price: 89.99, stock: 6
  },
  {
    title: "Python Crash Course", author: "Eric Matthes", isbn: "9781718502703",
    category: "Programming and Technology", publisher: "No Starch Press", publishedYear: 2022,
    description: "A hands-on introduction to Python fundamentals and practical projects.",
    price: 34.99, stock: 9
  },
  {
    title: "Head First Java", author: "Kathy Sierra and Bert Bates", isbn: "9781491910771",
    category: "Programming and Technology", publisher: "O'Reilly Media", publishedYear: 2022,
    description: "A visual, example-led introduction to Java programming concepts.",
    price: 49.99, stock: 7
  },
  {
    title: "Artificial Intelligence: A Modern Approach", author: "Stuart Russell and Peter Norvig", isbn: "9780134610993",
    category: "Programming and Technology", publisher: "Pearson", publishedYear: 2020,
    description: "A comprehensive introduction to artificial intelligence methods and systems.",
    price: 99.99, stock: 5
  },
  {
    title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", isbn: "9781449373320",
    category: "Programming and Technology", publisher: "O'Reilly Media", publishedYear: 2017,
    description: "A guide to reliable, scalable, and maintainable data systems.",
    price: 54.99, stock: 7
  },
  {
    title: "Database System Concepts", author: "Abraham Silberschatz and others", isbn: "9781260084504",
    category: "Programming and Technology", publisher: "McGraw Hill", publishedYear: 2019,
    description: "Core concepts and practical foundations of database system design.",
    price: 79.99, stock: 6
  },
  {
    title: "A Brief History of Time", author: "Stephen Hawking", isbn: "9780553380163",
    category: "Science and Personal Development", publisher: "Bantam", publishedYear: 1998,
    description: "An accessible exploration of space, time, and the origins of the universe.",
    price: 16.99, stock: 6
  },
  {
    title: "The Power of Habit", author: "Charles Duhigg", isbn: "9780812981605",
    category: "Science and Personal Development", publisher: "Random House", publishedYear: 2012,
    description: "An account of how habits form and how patterns of behavior can change.",
    price: 17.99, stock: 7
  },
  {
    title: "Atomic Habits", author: "James Clear", isbn: "9780735211292",
    category: "Science and Personal Development", publisher: "Avery", publishedYear: 2018,
    description: "A practical framework for building helpful habits through small changes.",
    price: 18.99, stock: 10
  },
  {
    title: "Deep Work", author: "Cal Newport", isbn: "9781455586691",
    category: "Science and Personal Development", publisher: "Grand Central Publishing", publishedYear: 2016,
    description: "Strategies for focused work and reducing distractions in a busy world.",
    price: 17.99, stock: 7
  },
  {
    title: "Think and Grow Rich", author: "Napoleon Hill", isbn: "9781585424337",
    category: "Science and Personal Development", publisher: "Tarcher", publishedYear: 2005,
    description: "A classic work on goal setting, persistence, and personal achievement.",
    price: 12.99, stock: 6
  },
  {
    title: "The Alchemist", author: "Paulo Coelho", isbn: "9780062315007",
    category: "Science and Personal Development", publisher: "HarperOne", publishedYear: 2014,
    description: "A young shepherd travels in search of a treasure and a deeper purpose.",
    price: 14.99, stock: 8
  }
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function seed() {
  await connectDB();
  const owner = await User.findOne({ role: "admin" }).select("_id");
  let inserted = 0;

  for (const book of books) {
    const identity = [
      book.isbn ? { isbn: book.isbn } : null,
      {
        title: new RegExp(`^${escapeRegex(book.title)}$`, "i"),
        author: new RegExp(`^${escapeRegex(book.author)}$`, "i")
      }
    ].filter(Boolean);
    const existing = await Book.findOne({ $or: identity }).select("_id");
    if (existing) continue;

    await Book.create({
      ...book,
      copies: book.stock,
      totalStock: book.stock,
      availableCopies: book.stock,
      availableQuantity: book.stock,
      borrowedQuantity: 0,
      soldQuantity: 0,
      ...(owner ? { createdBy: owner._id } : {})
    });
    inserted++;
  }

  console.log(`Seed complete. Added ${inserted} new books; existing books and transaction history were preserved.`);
  await (await import("mongoose")).default.disconnect();
}

seed().catch(async (error) => {
  console.error("Sample book seed failed:", error);
  await (await import("mongoose")).default.disconnect();
  process.exitCode = 1;
});
