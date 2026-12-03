import React, { useEffect } from "react";
import Header from "../../components/Common/Header.jsx";
import Footer from "../../components/Common/Footer.jsx";
import ThemeToggle from "../../components/Common/ThemeToggle.jsx";
import BackToTop from "../../components/Common/BackToTop.jsx";

import ReviewsList from "../../components/reviews/ReviewsList.jsx";
import Chatbot from "../../components/Common/Chatbot.jsx";

import styles from "./Reseñas.module.css";

const Resenas = () => {
  useEffect(() => {
    const elems = document.querySelectorAll(".fade-in");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    elems.forEach((el) => observer.observe(el));
  }, []);

  return (
    <div className={styles.page}>
      <Header />
      <Chatbot />

      <main>
        <h1 className={`${styles.title} fade-in`}>Todas las Reseñas</h1>

        <ReviewsList />
      </main>

      <Footer />
      <ThemeToggle />
      <BackToTop />
    </div>
  );
};

export default Resenas;
