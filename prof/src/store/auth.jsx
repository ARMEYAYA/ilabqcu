import React, { createContext, useContext } from 'react';
import { DEMO_EMPLOYEE_USER } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const user = DEMO_EMPLOYEE_USER;
  return <AuthContext.Provider value={{ user }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

