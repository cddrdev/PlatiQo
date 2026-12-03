import React from "react";
import styles from "./Admin.module.css";

export default function AdminSidebar({ section, onChangeSection }) {
  return (
    <nav className={styles.nav}>
      <button
        className={`${styles.item} ${
          section === "categories" ? styles.active : ""
        }`}
        onClick={() => onChangeSection("categories")}
      >
        Categorías
      </button>
    </nav>
  );
}
