
import React, { useContext } from 'react';
import Login from './components/Auth/login';
import EmployeeDashboard from './components/Dashboard/EmployeeDashboard';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import { AuthContext } from './Context/AuthContext';

const App = () => {
  const { user, loading, login, logout } = useContext(AuthContext);

  const handleLogin = async (email, password) => {
    try {
      await login(email, password);
    } catch (error) {
      alert(error.message || 'Invalid email or password.');
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      alert(error.message || 'Logout failed.');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1C1C1C] text-white">
        Checking login session...
      </div>
    );
  }

  if (user?.role === 'admin') {
    return <AdminDashboard changeUser={handleLogout} />;
  }

  if (user?.role === 'employee') {
    const employeeData = {
      ...user,
      firstName: user.fullName?.split(' ')[0] || 'User',
      tasks: [],
      taskCounts: {
        newTask: 0,
        active: 0,
        completed: 0,
        failed: 0,
      },
    };

    return (
      <EmployeeDashboard
        changeUser={handleLogout}
        data={employeeData}
      />
    );
  }

  return <Login handleLogin={handleLogin} />;
};

export default App;
