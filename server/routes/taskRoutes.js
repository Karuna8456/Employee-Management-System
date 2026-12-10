
import express from "express";

import {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from "../controllers/taskController.js";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Every task route requires authentication
router.use(protect);

// Admin-only task creation
router.post("/", authorizeRoles("admin"), createTask);

// Admin and employees can view permitted tasks
router.get("/", getAllTasks);
router.get("/:id", getTaskById);

// Admin and assigned employee can update permitted fields
router.put("/:id", updateTask);

// Only admin can delete tasks
router.delete("/:id", authorizeRoles("admin"), deleteTask);

export default router;
