import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(!!user);
  const [isLoading, setIsLoading] = useState(true); // Added loading state

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

  // 1. Unified Logout Logic
  const logout = useCallback(async () => {
    try {
      // Call backend to clear HttpOnly Cookie (JWT)
      await fetch(`${API_BASE_URL}/google/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local state regardless of server success
      setUser(null);
      localStorage.removeItem('user');
      setIsAuthenticated(false);
    }
  }, [API_BASE_URL]);

  // 2. Session Validation Logic
  const checkSession = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/google/session`, {
        method: 'GET',
        credentials: 'include', // Important to send cookies
      });

      if (!response.ok) {
        // If 401/403, JWT is expired or invalid
        throw new Error('Session expired');
      }
      
      await response.json();
      // Optionally sync user data from server here
      // setUser(data.user); 
    } catch {
      console.warn('Session invalid, logging out...');
      await logout(); // Clear local storage and cookies
    } finally {
      setIsLoading(false);
    }
  }, [API_BASE_URL, logout]);

  // 3. Run session check on App Load
  useEffect(() => {
    if (user) {
      checkSession();
    } else {
      setIsLoading(false);
    }
  }, [user, checkSession]);

  const login = useCallback((userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setIsAuthenticated(true);
  }, []);

  const value = {
    user,
    isAuthenticated,
    isLoading, // Export loading state to prevent flickering on UI
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children} 
    </AuthContext.Provider>
  );
};