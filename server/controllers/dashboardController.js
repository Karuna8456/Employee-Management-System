
import User from "../models/User.js";
import Task from "../models/Task.js";

// GET DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";

    // Common task filter
    const taskFilter = isAdmin
      ? {}
      : { assignedTo: req.user._id };

    // Fetch task statistics
    const [
      totalTasks,
      newTasks,
      activeTasks,
      completedTasks,
      failedTasks,
      overdueTasks,
    ] = await Promise.all([
      Task.countDocuments(taskFilter),

      Task.countDocuments({
        ...taskFilter,
        status: "new",
      }),

      Task.countDocuments({
        ...taskFilter,
        status: "active",
      }),

      Task.countDocuments({
        ...taskFilter,
        status: "completed",
      }),

      Task.countDocuments({
        ...taskFilter,
        status: "failed",
      }),

      Task.countDocuments({
        ...taskFilter,
        status: { $in: ["new", "active"] },
        dueDate: { $lt: new Date() },
      }),
    ]);

    // Employee count (Admin only)
    let totalEmployees = 0;

    if (isAdmin) {
      totalEmployees = await User.countDocuments({
        role: "employee",
        isActive: true,
      });
    }

    return res.status(200).json({
      success: true,
      role: req.user.role,
      stats: {
        totalEmployees,
        totalTasks,
        newTasks,
        activeTasks,
        completedTasks,
        failedTasks,
        overdueTasks,
      },
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
    });
  }
};
