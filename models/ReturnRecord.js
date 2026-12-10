import mongoose from "mongoose";

const returnSchema = new mongoose.Schema({
  borrow: { type: mongoose.Schema.Types.ObjectId, ref: "Borrow", required: true, index: true },
  member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  quantity: { type: Number, required: true, min: 1 },
  actualReturnDate: { type: Date, default: Date.now },
  overdueDays: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

export default mongoose.model("ReturnRecord", returnSchema);
