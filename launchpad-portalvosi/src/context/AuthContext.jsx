import React, { createContext, useContext, useEffect, useState } from 'react';
import { setAuthHeader } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('accessToken') || '';
    } catch (e) {
      return '';
    }
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    try {
      const storedToken = localStorage.getItem('accessToken') || '';
      const rawUser = localStorage.getItem('authUser');
      if (rawUser && storedToken) {
        const parsedUser = JSON.parse(rawUser);
        return parsedUser?.role === 'admin';
      }
      const raw = localStorage.getItem('isAdmin');
      return raw === 'true' && Boolean(storedToken);
    } catch (e) {
      return false;
    }
  });
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('authUser');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('isAdmin', isAdmin ? 'true' : 'false');
    } catch (e) {}
  }, [isAdmin]);

  useEffect(() => {
    if (!token) {
      setIsAdmin(false);
      return;
    }
    setIsAdmin(user?.role === 'admin');
  }, [token, user]);

  useEffect(() => {
    try {
      if (token) {
        localStorage.setItem('accessToken', token);
      } else {
        localStorage.removeItem('accessToken');
      }
    } catch (e) {}
    setAuthHeader(token);
  }, [token]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('authUser', JSON.stringify(user));
      } else {
        localStorage.removeItem('authUser');
      }
    } catch (e) {}
  }, [user]);

  function login(accessToken, loginUser) {
    setIsAdmin(loginUser?.role === 'admin');
    setToken(accessToken || '');
    setUser(loginUser || null);
  }
  function logout() {
    setIsAdmin(false);
    setToken('');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ isAdmin, token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
