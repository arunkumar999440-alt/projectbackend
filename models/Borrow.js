import mongoose from "mongoose";

const borrowSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  borrowedQuantity: { type: Number, required: true, min: 1 },
  returnedQuantity: { type: Number, required: true, min: 0, default: 0 },
  borrowDate: { type: Date, default: Date.now, index: true },
  expectedReturnDate: { type: Date, required: true },
  actualReturnDate: { type: Date },
  status: { type: String, enum: ["Borrowed", "Returned", "Overdue"], default: "Borrowed" },
  overdueDays: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

export default mongoose.model("Borrow", borrowSchema);
