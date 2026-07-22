import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Loader } from '../loaders/Loader';

export const ProviderRoute = ({ children }) => {
  const { isAuthenticated, isProvider, loading } = useAuth();

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!isAuthenticated || !isProvider) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};
