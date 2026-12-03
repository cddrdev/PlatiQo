import React from "react";
import styles from "./UserInfo.module.css";

const InfoItem = ({ icon, value, label }) => {
  if (!value) return null;

  return (
    <div className={styles.infoItem}>
      <i className={`fas fa-${icon}`} aria-hidden="true" />
      <span>{value}</span>
      <span className={styles.srOnly}>{label}</span>
    </div>
  );
};

export default function UserInfo({ user }) {
  return (
    <div className={styles.userInfo}>
      <h2 className={styles.userName}>{user.nombre || "Usuario"}</h2>

      <div className={styles.contactInfo}>
        <InfoItem
          icon="envelope"
          value={user.email}
          label="Correo electrónico"
        />
        <InfoItem icon="phone" value={user.telefono} label="Teléfono" />
        <InfoItem
          icon="map-marker-alt"
          value={user.direccion}
          label="Dirección"
        />
      </div>
    </div>
  );
}
