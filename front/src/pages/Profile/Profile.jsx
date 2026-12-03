import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Common/Header";
import Footer from "../../components/Common/Footer";
import ThemeToggle from "../../components/Common/ThemeToggle";
import BackToTop from "../../components/Common/BackToTop";
import Chatbot from "../../components/Common/Chatbot.jsx";
import ProfileContent from "../../components/Profile/ProfileContent";
import LoadingSpinner from "../../components/Profile/LoadingSpinner";
import styles from "./Profile.module.css";

export default function Profile() {
  const navigate = useNavigate();
  const { isAuthenticated, user, loading } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [loading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!loading && user) {
      const timer = setTimeout(() => setIsVisible(true), 100);
      return () => clearTimeout(timer);
    }
  }, [loading, user]);

  if (loading || !user) {
    return (
      <div className={styles.loadingContainer}>
        <LoadingSpinner />
        <p>Cargando perfil…</p>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <Header />
      <Chatbot />

      <main
        className={`${styles.profileSection} ${
          isVisible ? styles.visible : ""
        }`}
        role="main"
        aria-label="Perfil de usuario"
      >
        <div className={styles.container}>
          <ProfileContent />
        </div>
      </main>

      <Footer />
      <ThemeToggle />
      <BackToTop />
    </div>
  );
}
