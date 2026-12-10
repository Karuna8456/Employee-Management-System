
import React, { useEffect, useState } from 'react';
import { AuthContext } from './AuthContext';
import {
  loginUser,
  getCurrentUser,
  logoutUser,
} from '../Utils/api';

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Page refresh hone par existing login session check karega
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await getCurrentUser();
        setUser(response.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Backend login
  const login = async (email, password) => {
    const response = await loginUser(email, password);
    setUser(response.user);
    return response;
  };

  // Backend logout
  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
