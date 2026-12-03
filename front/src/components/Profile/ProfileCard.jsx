import { useAuth } from "../../contexts/AuthContext";
import AvatarUpload from "./AvatarUpload";
import UserInfo from "./UserInfo";
import styles from "./ProfileCard.module.css";

export default function ProfileCard() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className={styles.card}>
      <AvatarUpload
        currentPhoto={user.foto_perfil_url}
        userName={user.nombre}
      />
      <UserInfo user={user} />
    </div>
  );
}
