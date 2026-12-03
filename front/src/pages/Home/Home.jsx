import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Common/Header.jsx";
import Footer from "../../components/Common/Footer.jsx";
import ThemeToggle from "../../components/Common/ThemeToggle.jsx";
import BackToTop from "../../components/Common/BackToTop.jsx";
import Chatbot from "../../components/Common/Chatbot.jsx";

import Hero from "../../components/main/Hero.jsx";
import Promotions from "../../components/main/Promotions.jsx";
import Featured from "../../components/main/Featured.jsx";
import Reviews from "../../components/main/Reviews.jsx";
import ReservaButton from "../../components/main/ReservaButton.jsx";

import styles from "./Home.module.css";

const Home = () => {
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
        <Hero />
        <Promotions />
        <Featured />

        <Reviews />
        <div className={styles.reservasContainer}>
          <ReservaButton>
            Reservar Mesa
          </ReservaButton>
        </div>
      </main>

      <Footer />
      <ThemeToggle />
      <BackToTop />
    </div>
  );
};

export default Home;
