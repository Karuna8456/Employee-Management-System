
import mongoose from "mongoose";
import Task from "../models/Task.js";
import User from "../models/User.js";

const validStatuses = ["new", "active", "completed", "failed"];
const employeeAllowedStatuses = ["active", "completed", "failed"];

// CREATE TASK - Admin only
export const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      dueDate,
      priority,
      category,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !assignedTo || !dueDate) {
      return res.status(400).json({
        success: false,
        message: "Title, description, employee and due date are required.",
      });
    }

    if (!mongoose.isValidObjectId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    const employee = await User.findOne({
      _id: assignedTo,
      role: "employee",
      isActive: true,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Active employee not found.",
      });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description.trim(),
      assignedTo: employee._id,
      assignedBy: req.user._id,
      dueDate,
      priority: priority || "medium",
      category: category || "General",
    });

    const populatedTask = await Task.findById(task._id)
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email");

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task: populatedTask,
    });
  } catch (error) {
    console.error("Create task error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Failed to create task.",
    });
  }
};

// GET ALL TASKS
// Admin sees all tasks; employee sees only assigned tasks
export const getAllTasks = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { assignedTo: req.user._id };

    const tasks = await Task.find(filter)
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks.",
    });
  }
};

// GET SINGLE TASK
export const getTaskById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isAssignedEmployee =
      task.assignedTo?._id.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedEmployee) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this task.",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    console.error("Get task error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch task.",
    });
  }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isAssignedEmployee =
      task.assignedTo.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedEmployee) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this task.",
      });
    }

    const previousStatus = task.status;
    const { status } = req.body;

    if (isAdmin) {
      const allowedFields = [
        "title",
        "description",
        "assignedTo",
        "dueDate",
        "priority",
        "category",
        "status",
      ];

      const invalidFields = Object.keys(req.body).filter(
        (key) => !allowedFields.includes(key)
      );

      if (invalidFields.length > 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid task update fields.",
        });
      }

      const {
        title,
        description,
        assignedTo,
        dueDate,
        priority,
        category,
      } = req.body;

      if (title !== undefined) {
        if (typeof title !== "string" || !title.trim()) {
          return res.status(400).json({
            success: false,
            message: "Valid task title is required.",
          });
        }
        task.title = title.trim();
      }

      if (description !== undefined) {
        if (typeof description !== "string" || !description.trim()) {
          return res.status(400).json({
            success: false,
            message: "Valid task description is required.",
          });
        }
        task.description = description.trim();
      }

      if (dueDate !== undefined) task.dueDate = dueDate;

      if (category !== undefined) task.category = category;

      if (priority !== undefined) {
        if (!["low", "medium", "high"].includes(priority)) {
          return res.status(400).json({
            success: false,
            message: "Invalid task priority.",
          });
        }
        task.priority = priority;
      }

      if (assignedTo !== undefined) {
        if (!mongoose.isValidObjectId(assignedTo)) {
          return res.status(400).json({
            success: false,
            message: "Invalid employee ID.",
          });
        }

        const employee = await User.findOne({
          _id: assignedTo,
          role: "employee",
          isActive: true,
        });

        if (!employee) {
          return res.status(404).json({
            success: false,
            message: "Active employee not found.",
          });
        }

        task.assignedTo = employee._id;
      }
    } else {
      // Employees can update only their own task status
      if (Object.keys(req.body).some((key) => key !== "status")) {
        return res.status(403).json({
          success: false,
          message: "Employees can only update task status.",
        });
      }

      if (!employeeAllowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status.",
        });
      }
    }

    if (status !== undefined) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status.",
        });
      }

      task.status = status;
    }

    if (task.status === "completed") {
      if (previousStatus !== "completed") {
        task.completedAt = new Date();
      }
    } else {
      task.completedAt = null;
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("assignedTo", "fullName email")
      .populate("assignedBy", "fullName email");

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Failed to update task.",
    });
  }
};

// DELETE TASK - Admin only
export const deleteTask = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error("Delete task error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete task.",
    });
  }
};
