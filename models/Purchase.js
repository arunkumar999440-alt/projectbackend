import mongoose from "mongoose";

const purchaseSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  book: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true, index: true },
  quantity: { type: Number, required: true, min: 1 },
  pricePerBook: { type: Number, required: true, min: 0 },
  totalAmount: { type: Number, required: true, min: 0 },
  transactionDate: { type: Date, default: Date.now, index: true },
  status: { type: String, enum: ["Completed", "Cancelled"], default: "Completed" }
}, { timestamps: true });

export default mongoose.model("Purchase", purchaseSchema);
