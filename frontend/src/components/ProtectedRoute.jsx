import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireAdmin }) => {
  const { user } = useContext(AuthContext);

  // If no user is found, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If they are logged in but NOT an admin, kick them to the home page
  if (requireAdmin && user.role !== 'Admin') {
    return <Navigate to="/" replace />;
  }

  // If they pass all checks, let them see the page!
  return children;
};

export default ProtectedRoute;