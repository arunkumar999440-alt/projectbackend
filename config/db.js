
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await mongoose.connection.collection("books").updateMany(
      { $or: [{ totalStock: { $exists: false } }, { availableQuantity: { $exists: false } }] },
      [
        {
          $set: {
            totalStock: { $ifNull: ["$copies", 0] },
            availableQuantity: { $ifNull: ["$availableCopies", "$copies", 0] },
            borrowedQuantity: { $ifNull: ["$borrowedQuantity", 0] },
            soldQuantity: { $ifNull: ["$soldQuantity", 0] },
            price: { $ifNull: ["$price", 0] },
            isActive: { $ifNull: ["$isActive", true] }
          }
        }
      ]
    );

    console.log("MongoDB Connected Successfully");

  } catch (error) {
    console.error("MongoDB Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;
