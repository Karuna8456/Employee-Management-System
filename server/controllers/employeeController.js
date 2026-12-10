
import mongoose from "mongoose";
import User from "../models/User.js";
import Task from "../models/Task.js";

// GET all employees
export const getAllEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: "employee" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: employees.length,
      employees,
    });
  } catch (error) {
    console.error("Get employees error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employees.",
    });
  }
};

// GET single employee
export const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    const employee = await User.findOne({
      _id: id,
      role: "employee",
    }).select("-password");

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    return res.status(200).json({
      success: true,
      employee,
    });
  } catch (error) {
    console.error("Get employee error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch employee.",
    });
  }
};

// UPDATE employee
export const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    const {
      fullName,
      email,
      department,
      designation,
      password,
    } = req.body;

    const employee = await User.findOne({
      _id: id,
      role: "employee",
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    // Check duplicate email
    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid email is required.",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: employee._id },
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: "Email already exists.",
        });
      }

      employee.email = normalizedEmail;
    }

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Valid full name is required.",
        });
      }

      employee.fullName = fullName.trim();
    }

    if (department !== undefined) {
      employee.department = department;
    }

    if (designation !== undefined) {
      employee.designation = designation;
    }

    // Update password if provided
    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters long.",
        });
      }

      // User model pre-save hook hashes the password
      employee.password = password;
    }

    await employee.save();

    // Never expose password
    const updatedEmployee = await User.findById(employee._id)
      .select("-password");

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully.",
      employee: updatedEmployee,
    });
  } catch (error) {
    console.error("Update employee error:", error.message);

    return res.status(400).json({
      success: false,
      message: "Failed to update employee.",
    });
  }
};

// DELETE employee and all assigned tasks
export const deleteEmployee = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID.",
      });
    }

    let deletedEmployee = null;
    let deletedTasksCount = 0;

    // Both deletions happen in one transaction
    await session.withTransaction(async () => {
      deletedEmployee = await User.findOneAndDelete({
        _id: id,
        role: "employee",
      }).session(session);

      if (!deletedEmployee) {
        return;
      }

      const taskResult = await Task.deleteMany({
        assignedTo: deletedEmployee._id,
      }).session(session);

      deletedTasksCount = taskResult.deletedCount;
    });

    if (!deletedEmployee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee and assigned tasks deleted successfully.",
      deletedEmployeeId: deletedEmployee._id,
      deletedTasksCount,
    });
  } catch (error) {
    console.error("Delete employee error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete employee and assigned tasks.",
    });
  } finally {
    await session.endSession();
  }
};
