
import express from "express";

import {
  register,
  login,
  logout,
  getMe
} from "../controllers/authController.js";

import {
  registerSchema,
  loginSchema
} from "../validators/authValidator.js";

import validate from "../middleware/validateMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  validate(registerSchema),
  register
);

router.post(
  "/login",
  validate(loginSchema),
  login
);

router.post("/logout", logout);

router.get("/me", protect, getMe);

export default router;
