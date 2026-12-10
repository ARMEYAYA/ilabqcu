import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

export default function RequireRole({ role, children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/not-authorized" replace />;
  }
  if (user.role !== role) return <Navigate to="/not-authorized" replace />;
  return children;
}
