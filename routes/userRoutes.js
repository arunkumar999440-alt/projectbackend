import express from "express";
import User from "../models/User.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();
router.get("/", protect, adminOnly, async (req, res, next) => {
  try {
    const users = await User.find().select("name email role createdAt").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) { next(error); }
});
router.put("/profile", protect, async (req, res, next) => {
  try {
    if (req.body.name) req.user.name = req.body.name.trim();
    await req.user.save();
    res.status(200).json({ success: true, user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } });
  } catch (error) { next(error); }
});
export default router;
