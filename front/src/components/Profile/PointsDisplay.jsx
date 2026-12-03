import React from "react";
import { useAuth } from "../../contexts/AuthContext";
import styles from "./PointsDisplay.module.css";

export default function PointsDisplay() {
  const { user, isAuthenticated, loading, error } = useAuth();

  if (!isAuthenticated || loading || error) return null;

  const points = user?.puntos ?? 0;

  return (
    <div className={styles.pointsContainer}>
      <div className={styles.pointsCard}>
        <div className={styles.pointsIcon}>
          <i className="fas fa-coins" aria-hidden="true" />
        </div>
        <div className={styles.pointsContent}>
          <h3 className={styles.pointsLabel}>Tus QPoints</h3>
          <div className={styles.pointsNumber} aria-label={`${points} puntos`}>
            {points.toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
