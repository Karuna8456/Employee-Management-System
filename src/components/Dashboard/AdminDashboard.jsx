
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Header from '../other/Header';

import {
  getEmployees,
  getTasks,
  createEmployee,
  updateEmployee,
  deleteEmployee as deleteEmployeeAPI,
  createTask,
  updateTask,
  deleteTask as deleteTaskAPI,
} from '../../Utils/api';

const emptyEmployee = {
  firstName: '',
  email: '',
  password: '',
};

const emptyTask = {
  employeeId: '',
  taskTitle: '',
  taskDescription: '',
  taskDate: '',
  category: '',
  status: 'newTask',
};

const statusLabels = {
  newTask: 'New',
  active: 'Active',
  completed: 'Completed',
  failed: 'Failed',
};

const getStatus = (task) => {
  return task.status === 'new' ? 'newTask' : task.status;
};

const Field = ({ label, ...props }) => (
  <label className="block text-sm text-gray-300">
    <span className="mb-1 block">{label}</span>
    <input
      {...props}
      className="w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white outline-none focus:border-emerald-500"
    />
  </label>
);

const AdminDashboard = ({ changeUser }) => {
  const [employees, setEmployees] = useState([]);
  const [allTasks, setAllTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('overview');

  const [employeeForm, setEmployeeForm] = useState(emptyEmployee);
  const [editingEmployeeId, setEditingEmployeeId] = useState(null);

  const [taskForm, setTaskForm] = useState(emptyTask);
  const [editingTask, setEditingTask] = useState(null);

  const [employeeSearch, setEmployeeSearch] = useState('');
  const [taskSearch, setTaskSearch] = useState('');

  // =====================================
  // FETCH EMPLOYEES AND TASKS
  // =====================================


  // =====================================
  // FETCH EMPLOYEES AND TASKS
  // =====================================

  const fetchDashboardData = useCallback(async () => {
    try {
      const [employeeResponse, taskResponse] = await Promise.all([
        getEmployees(),
        getTasks(),
      ]);

      setError('');

      const formattedEmployees = (
        employeeResponse.employees || []
      ).map((employee) => ({
        ...employee,
        id: employee._id,
        firstName: employee.fullName || 'User',
      }));

      const formattedTasks = (
        taskResponse.tasks || []
      ).map((task) => ({
        ...task,
        employeeId: task.assignedTo?._id,
        employeeName:
          task.assignedTo?.fullName || 'Unknown Employee',
        taskTitle: task.title,
        taskDescription: task.description,
        taskDate: task.dueDate
          ? task.dueDate.slice(0, 10)
          : '',
      }));

      setEmployees(formattedEmployees);
      setAllTasks(formattedTasks);
    } catch (error) {
      setError(
        error.message || 'Failed to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboardData();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchDashboardData]);


  // =====================================
  // DASHBOARD TASK COUNTS
  // =====================================

  const totals = useMemo(() => {
    const counts = {
      newTask: 0,
      active: 0,
      completed: 0,
      failed: 0,
    };

    allTasks.forEach((task) => {
      const status = getStatus(task);

      if (counts[status] !== undefined) {
        counts[status]++;
      }
    });

    return counts;
  }, [allTasks]);

  // =====================================
  // EMPLOYEE CREATE / UPDATE
  // =====================================

  const saveEmployee = async (event) => {
    event.preventDefault();

    const fullName = employeeForm.firstName.trim();
    const email = employeeForm.email.trim().toLowerCase();
    const password = employeeForm.password;

    if (!fullName || !email) {
      return alert('Please fill employee name and email.');
    }

    if (!editingEmployeeId && !password) {
      return alert('Please enter employee password.');
    }

    try {
      if (editingEmployeeId) {
        await updateEmployee(editingEmployeeId, {
          fullName,
          email,
        });

        alert('Employee updated successfully.');
      } else {
        await createEmployee({
          fullName,
          email,
          password,
        });

        alert('Employee created successfully.');
      }

      setEmployeeForm(emptyEmployee);
      setEditingEmployeeId(null);

      await fetchDashboardData();
    } catch (error) {
      alert(error.message || 'Failed to save employee.');
    }
  };

  // =====================================
  // EDIT EMPLOYEE
  // =====================================

  const editEmployee = (employee) => {
    setEmployeeForm({
      firstName: employee.fullName || employee.firstName,
      email: employee.email,
      password: '',
    });

    setEditingEmployeeId(employee.id);
    setActiveTab('employees');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // =====================================
  // DELETE EMPLOYEE
  // =====================================

  const deleteEmployee = async (employee) => {
    if (!window.confirm(`Delete ${employee.firstName}?`)) {
      return;
    }

    try {
      await deleteEmployeeAPI(employee.id);

      if (editingEmployeeId === employee.id) {
        setEmployeeForm(emptyEmployee);
        setEditingEmployeeId(null);
      }

      await fetchDashboardData();

      alert('Employee deleted successfully.');
    } catch (error) {
      alert(error.message || 'Failed to delete employee.');
    }
  };

  // =====================================
  // CREATE / UPDATE TASK
  // =====================================

  const saveTask = async (event) => {
    event.preventDefault();

    const employee = employees.find(
      (item) => item.id === taskForm.employeeId
    );

    if (!employee) {
      return alert('Please select an employee.');
    }

    if (
      !taskForm.taskTitle.trim() ||
      !taskForm.taskDate ||
      !taskForm.category.trim()
    ) {
      return alert(
        'Please fill task title, date and category.'
      );
    }

    const taskData = {
      title: taskForm.taskTitle.trim(),
      description: taskForm.taskDescription.trim(),
      dueDate: taskForm.taskDate,
      category: taskForm.category.trim(),
    };

    try {
      if (editingTask) {
        await updateTask(editingTask, {
          ...taskData,
          status:
            taskForm.status === 'newTask'
              ? 'new'
              : taskForm.status,
        });

        alert('Task updated successfully.');
      } else {
        const response = await createTask({
          ...taskData,
          assignedTo: employee.id,
        });

        // Backend creates new tasks with status "new".
        // Update status separately if another status was selected.

        if (taskForm.status !== 'newTask') {
          await updateTask(response.task._id, {
            status: taskForm.status,
          });
        }

        alert('Task created successfully.');
      }

      setTaskForm(emptyTask);
      setEditingTask(null);

      await fetchDashboardData();
    } catch (error) {
      alert(error.message || 'Failed to save task.');
    }
  };

  // =====================================
  // EDIT TASK
  // =====================================

  const editTask = (task) => {
    setTaskForm({
      employeeId: task.assignedTo?._id || '',
      taskTitle: task.title || '',
      taskDescription: task.description || '',
      taskDate: task.dueDate
        ? task.dueDate.slice(0, 10)
        : '',
      category: task.category || 'General',
      status: getStatus(task),
    });

    setEditingTask(task._id);
    setActiveTab('tasks');

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  // =====================================
  // DELETE TASK
  // =====================================

  const deleteTask = async (task) => {
    if (
      !window.confirm(`Delete task "${task.title}"?`)
    ) {
      return;
    }

    try {
      await deleteTaskAPI(task._id);

      if (editingTask === task._id) {
        setTaskForm(emptyTask);
        setEditingTask(null);
      }

      await fetchDashboardData();

      alert('Task deleted successfully.');
    } catch (error) {
      alert(error.message || 'Failed to delete task.');
    }
  };

  // =====================================
  // TABS
  // =====================================

  const tabs = [
    ['overview', 'Overview'],
    ['employees', 'Employees'],
    ['tasks', 'Tasks'],
  ];

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#111] text-white">
        <p className="text-lg">
          Loading Admin Dashboard...
        </p>
      </main>
    );
  }

  // =====================================
  // MAIN DASHBOARD
  // =====================================

  return (
    <main className="min-h-screen bg-[#111] p-4 text-white sm:p-7">

      <Header
        changeUser={changeUser}
        data={{ firstName: 'Admin' }}
      />

      {error && (
        <div className="mt-5 rounded-lg border border-red-500 bg-red-500/10 p-4 text-red-300">
          <p>{error}</p>

          <button
            onClick={fetchDashboardData}
            className="mt-2 rounded bg-red-600 px-4 py-2 text-sm text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* TABS */}

      <div className="mt-7 flex flex-wrap gap-2 border-b border-gray-700 pb-3">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`rounded-lg px-5 py-2 text-sm font-semibold ${
              activeTab === id
                ? 'bg-emerald-500 text-black'
                : 'bg-[#242424] text-gray-300 hover:bg-[#333]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}

      {activeTab === 'overview' && (
        <section className="mt-6">

          <h2 className="mb-4 text-2xl font-bold">
            Dashboard Overview
          </h2>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Object.entries(statusLabels).map(
              ([key, label]) => (
                <div
                  key={key}
                  className="rounded-xl border border-gray-700 bg-[#202020] p-5"
                >
                  <p className="text-sm text-gray-400">
                    {label} Tasks
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {totals[key]}
                  </p>
                </div>
              )
            )}
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl bg-[#202020] p-4">

            <h3 className="mb-4 text-lg font-semibold">
              Employee Task Summary
            </h3>

            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="text-gray-400">
                <tr>
                  {[
                    'Employee',
                    'Email',
                    'New',
                    'Active',
                    'Completed',
                    'Failed',
                  ].map((item) => (
                    <th key={item} className="p-3">
                      {item}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => {
                  const employeeTasks = allTasks.filter(
                    (task) =>
                      task.employeeId === employee.id
                  );

                  const count = {
                    newTask: 0,
                    active: 0,
                    completed: 0,
                    failed: 0,
                  };

                  employeeTasks.forEach((task) => {
                    const status = getStatus(task);

                    if (count[status] !== undefined) {
                      count[status]++;
                    }
                  });

                  return (
                    <tr
                      key={employee.id}
                      className="border-t border-gray-700"
                    >
                      <td className="p-3 font-semibold">
                        {employee.fullName}
                      </td>

                      <td className="p-3">
                        {employee.email}
                      </td>

                      <td className="p-3">
                        {count.newTask}
                      </td>

                      <td className="p-3">
                        {count.active}
                      </td>

                      <td className="p-3">
                        {count.completed}
                      </td>

                      <td className="p-3">
                        {count.failed}
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>

            {employees.length === 0 && (
              <p className="py-5 text-center text-gray-400">
                No employees found.
              </p>
            )}

          </div>
        </section>
      )}

      {/* EMPLOYEES */}

      {activeTab === 'employees' && (
        <section className="mt-6 grid gap-6 lg:grid-cols-[350px_1fr]">

          {/* EMPLOYEE FORM */}

          <form
            onSubmit={saveEmployee}
            className="h-fit rounded-xl bg-[#202020] p-5"
          >

            <h2 className="mb-4 text-xl font-bold">
              {editingEmployeeId
                ? 'Edit Employee'
                : 'Add New Employee'}
            </h2>

            <div className="space-y-3">

              <Field
                label="Employee Name"
                value={employeeForm.firstName}
                onChange={(e) =>
                  setEmployeeForm({
                    ...employeeForm,
                    firstName: e.target.value,
                  })
                }
                placeholder="Enter full name"
                required
              />

              <Field
                label="Email"
                type="email"
                value={employeeForm.email}
                onChange={(e) =>
                  setEmployeeForm({
                    ...employeeForm,
                    email: e.target.value,
                  })
                }
                placeholder="employee@example.com"
                required
              />

              {!editingEmployeeId && (
                <Field
                  label="Password"
                  type="password"
                  value={employeeForm.password}
                  onChange={(e) =>
                    setEmployeeForm({
                      ...employeeForm,
                      password: e.target.value,
                    })
                  }
                  placeholder="Set password"
                  required
                />
              )}

            </div>

            <button
              type="submit"
              className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-3 font-bold text-black hover:bg-emerald-400"
            >
              {editingEmployeeId
                ? 'Save Employee'
                : 'Add Employee'}
            </button>

            {editingEmployeeId && (
              <button
                type="button"
                onClick={() => {
                  setEmployeeForm(emptyEmployee);
                  setEditingEmployeeId(null);
                }}
                className="mt-2 w-full rounded-lg bg-gray-700 px-4 py-2"
              >
                Cancel Edit
              </button>
            )}

          </form>

          {/* EMPLOYEE LIST */}

          <div className="rounded-xl bg-[#202020] p-5">

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-xl font-bold">
                All Employees ({employees.length})
              </h2>

              <input
                value={employeeSearch}
                onChange={(e) =>
                  setEmployeeSearch(e.target.value)
                }
                placeholder="Search employee..."
                className="rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-sm outline-none"
              />

            </div>

            <div className="space-y-3">

              {employees
                .filter((employee) =>
                  `${employee.fullName} ${employee.email}`
                    .toLowerCase()
                    .includes(employeeSearch.toLowerCase())
                )
                .map((employee) => {

                  const taskCount = allTasks.filter(
                    (task) =>
                      task.employeeId === employee.id
                  ).length;

                  return (
                    <div
                      key={employee.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-700 p-4"
                    >

                      <div>
                        <p className="font-semibold">
                          {employee.fullName}
                        </p>

                        <p className="text-sm text-gray-400">
                          {employee.email}
                        </p>

                        <p className="text-xs text-gray-500">
                          {taskCount} tasks
                        </p>
                      </div>

                      <div className="flex gap-2">

                        <button
                          type="button"
                          onClick={() => editEmployee(employee)}
                          className="rounded-md bg-blue-600 px-3 py-2 text-sm"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteEmployee(employee)}
                          className="rounded-md bg-red-600 px-3 py-2 text-sm"
                        >
                          Delete
                        </button>

                      </div>
                    </div>
                  );
                })}

              {employees.length === 0 && (
                <p className="py-5 text-center text-gray-400">
                  No employees found.
                </p>
              )}

            </div>
          </div>

        </section>
      )}

      {/* TASKS */}

      {activeTab === 'tasks' && (
        <section className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">

          {/* TASK FORM */}

          <form
            onSubmit={saveTask}
            className="h-fit rounded-xl bg-[#202020] p-5"
          >

            <h2 className="mb-4 text-xl font-bold">
              {editingTask
                ? 'Edit Task'
                : 'Create / Assign Task'}
            </h2>

            <div className="space-y-3">

              <label className="block text-sm text-gray-300">
                Assign To

                <select
                  required
                  disabled={Boolean(editingTask)}
                  value={taskForm.employeeId}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      employeeId: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white"
                >
                  <option value="">
                    Select employee
                  </option>

                  {employees.map((employee) => (
                    <option
                      key={employee.id}
                      value={employee.id}
                    >
                      {employee.fullName}
                    </option>
                  ))}
                </select>
              </label>

              <Field
                label="Task Title"
                value={taskForm.taskTitle}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    taskTitle: e.target.value,
                  })
                }
                placeholder="Enter task title"
                required
              />

              <label className="block text-sm text-gray-300">
                Description

                <textarea
                  value={taskForm.taskDescription}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      taskDescription: e.target.value,
                    })
                  }
                  rows="3"
                  className="mt-1 w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white outline-none focus:border-emerald-500"
                  placeholder="Task details"
                />
              </label>

              <Field
                label="Due Date"
                type="date"
                value={taskForm.taskDate}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    taskDate: e.target.value,
                  })
                }
                required
              />

              <Field
                label="Category"
                value={taskForm.category}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    category: e.target.value,
                  })
                }
                placeholder="Design, Development..."
                required
              />

              <label className="block text-sm text-gray-300">
                Status

                <select
                  value={taskForm.status}
                  onChange={(e) =>
                    setTaskForm({
                      ...taskForm,
                      status: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-white"
                >
                  {Object.entries(statusLabels).map(
                    ([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    )
                  )}
                </select>
              </label>

            </div>

            <button
              type="submit"
              disabled={!employees.length}
              className="mt-5 w-full rounded-lg bg-emerald-500 px-4 py-3 font-bold text-black hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {editingTask
                ? 'Save Task'
                : 'Create Task'}
            </button>

            {editingTask && (
              <button
                type="button"
                onClick={() => {
                  setTaskForm(emptyTask);
                  setEditingTask(null);
                }}
                className="mt-2 w-full rounded-lg bg-gray-700 px-4 py-2"
              >
                Cancel Edit
              </button>
            )}

            {!employees.length && (
              <p className="mt-3 text-sm text-amber-300">
                Create an employee before assigning tasks.
              </p>
            )}

          </form>

          {/* TASK LIST */}

          <div className="rounded-xl bg-[#202020] p-5">

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

              <h2 className="text-xl font-bold">
                All Tasks ({allTasks.length})
              </h2>

              <input
                value={taskSearch}
                onChange={(e) =>
                  setTaskSearch(e.target.value)
                }
                placeholder="Search task or employee..."
                className="rounded-lg border border-gray-600 bg-[#111] px-3 py-2 text-sm outline-none"
              />

            </div>

            <div className="space-y-3">

              {allTasks
                .filter((task) =>
                  `${task.title} ${task.employeeName} ${task.category}`
                    .toLowerCase()
                    .includes(taskSearch.toLowerCase())
                )
                .map((task) => (

                  <div
                    key={task._id}
                    className="rounded-lg border border-gray-700 p-4"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <div>

                        <p className="font-semibold">
                          {task.title}
                        </p>

                        <p className="text-sm text-gray-400">
                          Assigned to: {task.employeeName} ·{' '}
                          {task.category || 'General'}
                        </p>

                        <p className="mt-1 text-sm text-gray-400">
                          Due: {task.taskDate} · Status:{' '}
                          <span className="text-emerald-300">
                            {statusLabels[getStatus(task)] || 'New'}
                          </span>
                        </p>

                        <p className="text-sm text-gray-400">
                          Priority: {task.priority || 'medium'}
                        </p>

                        {task.description && (
                          <p className="mt-2 text-sm text-gray-300">
                            {task.description}
                          </p>
                        )}

                      </div>

                      <div className="flex gap-2">

                        <button
                          type="button"
                          onClick={() => editTask(task)}
                          className="rounded-md bg-blue-600 px-3 py-2 text-sm"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteTask(task)}
                          className="rounded-md bg-red-600 px-3 py-2 text-sm"
                        >
                          Delete
                        </button>

                      </div>

                    </div>
                  </div>
                ))}

              {allTasks.length === 0 && (
                <p className="py-5 text-center text-gray-400">
                  No tasks found. Create your first task.
                </p>
              )}

            </div>
          </div>

        </section>
      )}

    </main>
  );
};

export default AdminDashboard;
