
import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, Role, DecodedToken } from '../types';
import { apiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (token: string) => void;
  logout: () => void;
  updateUser: (updatedUserData: Partial<User>) => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const decodeToken = (token: string): DecodedToken | null => {
  try {
    const payload = token.split('.')[1];
    const decodedPayload = atob(payload);
    const parsed = JSON.parse(decodedPayload);
    // Assuming the backend includes the role in the JWT payload.
    // Based on the register response, it should be there.
    // If not, we might need a /profile call after login.
    return { ...parsed, role: parsed.role || Role.MEMBER };
  } catch (error) {
    console.error("Failed to decode token:", error);
    return null;
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    apiService.setToken(null);
  }, []);

  const login = useCallback((newToken: string) => {
    const decoded = decodeToken(newToken);
    if (decoded) {
      const currentUser: User = {
        id: decoded.sub,
        username: decoded.username,
        role: decoded.role,
      };
      setUser(currentUser);
      setToken(newToken);
      localStorage.setItem('token', newToken);
      apiService.setToken(newToken);
    } else {
        logout();
    }
  }, [logout]);
  
  const updateUser = (updatedUserData: Partial<User>) => {
    setUser(prevUser => {
        if (!prevUser) return null;
        return { ...prevUser, ...updatedUserData };
    });
  };

  useEffect(() => {
    if (token) {
        const decoded = decodeToken(token);
        if (decoded && decoded.exp * 1000 > Date.now()) {
            login(token);
        } else {
            logout();
        }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isAuthenticated = !!user && !!token;
  const isAdmin = user?.role === Role.ADMIN;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, isAdmin, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};