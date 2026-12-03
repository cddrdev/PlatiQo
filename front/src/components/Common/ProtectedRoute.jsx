import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return <div style={{ padding: "2rem" }}>Cargando perfil…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/404" replace />;
  }

  if (requiredRole === "waiter" && !user?.es_waiter) {
    return <Navigate to="/404" replace />;
  }

  return children;
}
