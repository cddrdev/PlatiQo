import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import ProfileCard from "./ProfileCard";
import PointsDisplay from "./PointsDisplay";
import ProfileActions from "./ProfileActions";
import ProfileForm from "./ProfileForm";
import UserQRCodes from "./UserQrCodes";
import styles from "./ProfileContent.module.css";

export default function ProfileContent() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const handleEditToggle = () => setIsEditing(!isEditing);
  const handleSaveComplete = () => setIsEditing(false);

  if (isEditing) {
    return (
      <div className={styles.editMode}>
        <h2>Editar Perfil</h2>
        <ProfileForm
          initialData={{
            nombre: user.nombre || "",
            telefono: user.telefono || "",
            direccion: user.direccion || "",
          }}
          onCancel={handleEditToggle}
          onSaved={handleSaveComplete}
        />
      </div>
    );
  }

  return (
    <div className={styles.profileView}>
      <ProfileCard />
      <PointsDisplay />
      <UserQRCodes />
      <ProfileActions onEdit={handleEditToggle} />
    </div>
  );
}
