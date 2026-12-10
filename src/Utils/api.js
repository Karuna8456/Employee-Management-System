
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const apiRequest = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,

      // JWT HttpOnly cookie automatically send hogi
      credentials: "include",

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },

      body: options.body
        ? JSON.stringify(options.body)
        : undefined,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.message || "Something went wrong."
      );
    }

    return data;
  } catch (error) {
    console.error("API Error:", error.message);
    throw error;
  }
};

// Authentication APIs
export const loginUser = (email, password) => {
  return apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
  });
};

export const getCurrentUser = () => {
  return apiRequest("/auth/me", {
    method: "GET",
  });
};

export const logoutUser = () => {
  return apiRequest("/auth/logout", {
    method: "POST",
  });
};

// Dashboard API
export const getDashboardStats = () => {
  return apiRequest("/dashboard/stats", {
    method: "GET",
  });
};


// ===============================
// EMPLOYEE APIs
// ===============================

export const getEmployees = () => {
  return apiRequest("/employees", {
    method: "GET",
  });
};

export const createEmployee = (employeeData) => {
  return apiRequest("/auth/register", {
    method: "POST",
    body: employeeData,
  });
};

export const updateEmployee = (id, employeeData) => {
  return apiRequest(`/employees/${id}`, {
    method: "PUT",
    body: employeeData,
  });
};

export const deleteEmployee = (id) => {
  return apiRequest(`/employees/${id}`, {
    method: "DELETE",
  });
};


// ===============================
// TASK APIs
// ===============================

export const getTasks = () => {
  return apiRequest("/tasks", {
    method: "GET",
  });
};

export const createTask = (taskData) => {
  return apiRequest("/tasks", {
    method: "POST",
    body: taskData,
  });
};

export const updateTask = (id, taskData) => {
  return apiRequest(`/tasks/${id}`, {
    method: "PUT",
    body: taskData,
  });
};

export const deleteTask = (id) => {
  return apiRequest(`/tasks/${id}`, {
    method: "DELETE",
  });
};
