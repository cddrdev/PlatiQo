import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Button from "./Button";
import styles from "./ProfileActions.module.css";

export default function ProfileActions({ onEdit }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  return (
    <div className={styles.actionsContainer}>
      <div className={styles.actions}>
        <Button
          variant="primary"
          onClick={onEdit}
          icon="fas fa-edit"
          aria-label="Editar información del perfil"
        >
          Editar Perfil
        </Button>

        <Button
          variant="secondary"
          onClick={handleLogout}
          icon="fas fa-sign-out-alt"
          aria-label="Cerrar sesión"
        >
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );
}
