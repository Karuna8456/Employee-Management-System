import React, { useEffect, useState } from 'react';
import { getLocalStorage, initializeLocalStorage } from '../Utils/LocalStorage';

import { AuthContext } from './AuthContext';

const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState(() => {
    initializeLocalStorage();
    return getLocalStorage().employees;
  });

  // Employee data change hote hi LocalStorage persist ho jata hai.
  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(userData));
  }, [userData]);

  return (
    <AuthContext.Provider value={[userData, setUserData]}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
