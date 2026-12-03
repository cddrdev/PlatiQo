import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminRoute({ children }) {
  const { isAuthenticated, loading, user } = useAuth();
  if (loading) {
    return <div>Cargando…</div>;
  }
  if (!isAuthenticated || !user?.es_admin) {
    return <Navigate to="/404" replace />;
  }
  return children;
}
