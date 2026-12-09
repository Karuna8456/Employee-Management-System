import React, { useContext, useEffect, useState } from 'react';
import Login from './components/Auth/login';
import EmployeeDashboard from './components/Dashboard/EmployeeDashboard';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import { AuthContext } from './Context/AuthContext';
import { getLocalStorage } from './Utils/LocalStorage';

const App = () => {
  const [user, setUser] = useState(null);
  const [loggedInUserData, setLoggedInUserData] = useState(null);
  const [userData] = useContext(AuthContext);

  useEffect(() => {
    const savedSession = localStorage.getItem('loggedInUser');
    if (!savedSession) return;
    try {
      const session = JSON.parse(savedSession);
      if (session?.role === 'admin') setUser('admin');
      if (session?.role === 'employee' && session.data) {
        const currentEmployee = (userData || []).find((employee) => employee.id === session.data.id);
        if (currentEmployee) {
          setUser('employee');
          setLoggedInUserData(currentEmployee);
        } else {
          localStorage.removeItem('loggedInUser');
        }
      }
    } catch {
      localStorage.removeItem('loggedInUser');
    }
  }, [userData]);

  const handleLogin = (email, password) => {
    const { admin } = getLocalStorage();
    const matchingAdmin = admin.find((item) => item.email === email && item.password === password);
    if (matchingAdmin) {
      setUser('admin');
      setLoggedInUserData(null);
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'admin' }));
      return;
    }

    const employee = (userData || []).find((item) => item.email === email && item.password === password);
    if (employee) {
      setUser('employee');
      setLoggedInUserData(employee);
      localStorage.setItem('loggedInUser', JSON.stringify({ role: 'employee', data: { id: employee.id } }));
      return;
    }
    alert('Invalid email or password. Please try again.');
  };

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    setUser(null);
    setLoggedInUserData(null);
  };

  if (user === 'admin') return <AdminDashboard changeUser={handleLogout} />;
  if (user === 'employee' && loggedInUserData) {
    const latestEmployee = (userData || []).find((employee) => employee.id === loggedInUserData.id) || loggedInUserData;
    return <EmployeeDashboard changeUser={handleLogout} data={latestEmployee} />;
  }
  return <Login handleLogin={handleLogin} />;
};

export default App;
