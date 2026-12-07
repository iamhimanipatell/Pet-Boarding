import React, { createContext, useContext, useState, useEffect } from 'react';
import { adminLogin, registerUnauthorizedCallback } from '../lib/api';

const AdminAuthContext = createContext(undefined);

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const payloadBase64 = token.split('.')[1];
    if (!payloadBase64) return true;
    const decodedPayload = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(decodedPayload);
    const expiry = payload.exp;
    const now = Math.floor(Date.now() / 1000);
    return now >= expiry;
  } catch (e) {
    return true;
  }
};

export const AdminAuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setIsLoggedIn(false);
    setToken(null);
    setUser(null);
  };

  useEffect(() => {
    // Register global 401 handler
    registerUnauthorizedCallback(() => {
      logout();
    });

    const storedToken = localStorage.getItem('adminToken');
    const storedUser = localStorage.getItem('adminUser');
    
    if (storedToken && storedUser) {
      if (!isTokenExpired(storedToken)) {
        setIsLoggedIn(true);
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } else {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
      }
    }
    setIsLoading(false);

    return () => {
      registerUnauthorizedCallback(null);
    };
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await adminLogin(email, password);
      if (response.success && response.token) {
        localStorage.setItem('adminToken', response.token);
        localStorage.setItem('adminUser', JSON.stringify(response.admin));
        
        setIsLoggedIn(true);
        setToken(response.token);
        setUser(response.admin);
        setIsLoading(false);
        return true;
      } else {
        throw new Error(response.message || 'Login failed.');
      }
    } catch (err) {
      setIsLoading(false);
      throw err;
    }
  };

  return (
    <AdminAuthContext.Provider value={{ isLoggedIn, user, token, isLoading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};


