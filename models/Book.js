
import mongoose from "mongoose";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: {
      type: String,
      trim: true,
      default: undefined,
      set: (value) => (typeof value === "string" && value.trim() ? value.trim() : undefined)
    },
    category: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    publisher: { type: String, trim: true, default: "" },
    publishedYear: { type: Number, min: 1000, max: 2100 },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0, default: 0 },
    copies: { type: Number, required: true, min: 0, default: 0 },
    totalStock: { type: Number, required: true, min: 0, default: 0 },
    availableCopies: { type: Number, required: true, min: 0, default: 0 },
    availableQuantity: { type: Number, required: true, min: 0, default: 0 },
    borrowedQuantity: { type: Number, required: true, min: 0, default: 0 },
    soldQuantity: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  {
    timestamps: true
  }
);

bookSchema.index({ isbn: 1 }, {
  unique: true,
  partialFilterExpression: { isbn: { $type: "string" } }
});

const Book = mongoose.model("Book", bookSchema);

export default Book;
