import React from "react";
import styles from "./CategoryNav.module.css";

export default function CategoryNav({ categories, active, onSelect }) {
  return (
    <nav className={styles.nav}>
      <ul className={styles.list}>
        {categories
          .slice()
          .sort((a, b) => a.id - b.id)
          .map((cat) => (
            <li key={cat.id}>
              <button
                className={cat.id === active ? styles.active : ""}
                onClick={() => onSelect(cat.id)}
              >
                {cat.label}
              </button>
            </li>
          ))}
      </ul>
    </nav>
  );
}
