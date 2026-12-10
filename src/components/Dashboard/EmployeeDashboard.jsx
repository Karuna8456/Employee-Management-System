
import React, { useCallback, useEffect, useState } from 'react';
import Header from '../other/Header';
import TaskListNumbers from '../other/TaskListNumbers';
import TaskList from '../TaskList/TaskList';

import {
  getTasks,
  getDashboardStats,
} from '../../Utils/api';

const EmployeeDashboard = ({ changeUser, data }) => {
  const [tasks, setTasks] = useState([]);

  const [taskCounts, setTaskCounts] = useState({
    newTask: 0,
    active: 0,
    completed: 0,
    failed: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchEmployeeDashboard = useCallback(async () => {
    try {
      const [tasksResponse, statsResponse] = await Promise.all([
        getTasks(),
        getDashboardStats(),
      ]);

      const fetchedTasks =
        tasksResponse.tasks ||
        tasksResponse.data?.tasks ||
        (Array.isArray(tasksResponse.data)
          ? tasksResponse.data
          : []);

      const mappedTasks = fetchedTasks.map((task) => {
        const status =
          task.status === 'new' ? 'newTask' : task.status;

        return {
          ...task,
          id: task._id,
          taskTitle: task.title,
          taskDescription: task.description,
          taskDate: task.dueDate,
          category: task.category || 'General',

          newTask: status === 'newTask',
          active: status === 'active',
          completed: status === 'completed',
          failed: status === 'failed',
        };
      });

      setTasks(mappedTasks);

      const stats =
        statsResponse.stats || statsResponse.data?.stats;

      if (stats) {
        setTaskCounts({
          newTask: stats.newTasks || 0,
          active: stats.activeTasks || 0,
          completed: stats.completedTasks || 0,
          failed: stats.failedTasks || 0,
        });
      } else {
        setTaskCounts({
          newTask: mappedTasks.filter((task) => task.newTask).length,
          active: mappedTasks.filter((task) => task.active).length,
          completed: mappedTasks.filter((task) => task.completed).length,
          failed: mappedTasks.filter((task) => task.failed).length,
        });
      }

      setError('');
    } catch (err) {
      console.error('Employee Dashboard Error:', err);
      setError(err.message || 'Unable to load employee dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        await Promise.resolve();

        if (!cancelled) {
          await fetchEmployeeDashboard();
        }
      } catch (err) {
        console.error('Dashboard loading error:', err);
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [fetchEmployeeDashboard]);

  const employeeData = {
    ...data,
    firstName:
      data?.firstName ||
      data?.fullName?.split(' ')[0] ||
      'User',
    tasks,
    taskCounts,
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1C1C1C] text-white">
        Loading Employee Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#1C1C1C] text-white">
        <p className="text-red-400">{error}</p>

        <button
          onClick={fetchEmployeeDashboard}
          className="rounded-md bg-emerald-600 px-5 py-2 font-medium"
        >
          Retry
        </button>

        <button
          onClick={changeUser}
          className="rounded-md bg-red-600 px-5 py-2 font-medium"
        >
          Log Out
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1C1C1C] p-10">
      <Header
        changeUser={changeUser}
        data={employeeData}
      />

      <TaskListNumbers data={employeeData} />

      <TaskList
        data={employeeData}
        onTaskUpdated={fetchEmployeeDashboard}
      />
    </div>
  );
};

export default EmployeeDashboard;
