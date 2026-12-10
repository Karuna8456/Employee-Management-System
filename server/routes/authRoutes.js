
import express from "express";

import {
  registerEmployee,
  login,
  logout,
  getMe,
} from "../controllers/authController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Login
router.post("/login", login);

// Logout
router.post("/logout", logout);

// Current user
router.get("/me", protect, getMe);

// Only admin can create employee accounts
router.post(
  "/register",
  protect,
  authorizeRoles("admin"),
  registerEmployee
);

export default router;
