import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [userName, setUserName] = useState('');

  // Check if user is logged in on mount
  useEffect(() => {
    const auth = localStorage.getItem('doctorAuth');
    const role = localStorage.getItem('userRole');
    const name = localStorage.getItem('userName');
    if (auth === 'true') {
      setIsAuthenticated(true);
      setUserRole(role);
      setUserName(name);
    }
  }, []);

  const login = (email, password, role) => {
    // Simple credentials - in production use proper backend authentication
    const validCredentials = {
      doctor: { email: 'doctor@physio.com', password: 'doctor123' },
      admin: { email: 'admin@physio.com', password: 'admin123' }
    };

    const creds = validCredentials[role];
    if (creds && creds.email === email && creds.password === password) {
      setIsAuthenticated(true);
      setUserRole(role);
      setUserName(email.split('@')[0]);
      localStorage.setItem('doctorAuth', 'true');
      localStorage.setItem('userRole', role);
      localStorage.setItem('userName', email.split('@')[0]);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUserRole(null);
    setUserName('');
    localStorage.removeItem('doctorAuth');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userRole, userName, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
