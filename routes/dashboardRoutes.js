import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { getAdminDashboard, getMemberDashboard } from "../controllers/dashboardController.js";

const router = express.Router();
router.get("/admin", protect, adminOnly, getAdminDashboard);
router.get("/member", protect, getMemberDashboard);
export default router;
