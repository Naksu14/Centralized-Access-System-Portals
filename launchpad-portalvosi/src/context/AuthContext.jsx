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
      const raw = localStorage.getItem('isAdmin');
      const storedToken = localStorage.getItem('accessToken') || '';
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
    // Keep UI auth state aligned with token presence.
    if (token && !isAdmin) {
      setIsAdmin(true);
      return;
    }
    if (!token && isAdmin) {
      setIsAdmin(false);
    }
  }, [token, isAdmin]);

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
    setIsAdmin(true);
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
