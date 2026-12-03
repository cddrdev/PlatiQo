import React, { useState, useEffect } from "react";
import styles from "./BackToTop.module.css";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [dark, setDark] = useState(
    document.body.classList.contains("dark-mode")
  );

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    const bodyObserver = new MutationObserver(() =>
      setDark(document.body.classList.contains("dark-mode"))
    );

    window.addEventListener("scroll", onScroll);
    bodyObserver.observe(document.body, { attributes: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      bodyObserver.disconnect();
    };
  }, []);

  const background = dark
    ? "linear-gradient(45deg, #333, #555)"
    : "linear-gradient(45deg, #ff8a00, #ff69b4)";

  return (
    <button
      className={styles.backToTop}
      title="Volver arriba"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      style={{
        display: visible ? "block" : "none",
        background,
      }}
    >
      <i className="fas fa-chevron-up"></i>
    </button>
  );
}
