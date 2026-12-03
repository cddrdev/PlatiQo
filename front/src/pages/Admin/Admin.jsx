import React, { useState } from "react";
import Header from "../../components/Common/Header";
import Footer from "../../components/Common/Footer";
import ThemeToggle from "../../components/Common/ThemeToggle";
import BackToTop from "../../components/Common/BackToTop";
import UsersPanel from "../../components/Admin/UsersPanel";
import CategoriesPanel from "../../components/Admin/CategoriesPanel";
import PlatosPanel from "../../components/Admin/PlatosPanel";
import PlatosLimitadosPanel from "../../components/Admin/PlatosLimitadosPanel";
import ResenasPanel from "../../components/Admin/ReviewsPanel";
import PedidosPanel from "../../components/Admin/PedidosPanel";
import MetricsPanel from "../../components/Admin/MetricsPanel";
import styles from "./Admin.module.css";

export default function Admin() {
  const [section, setSection] = useState("usuarios");

  return (
    <>
      <Header />
      <main className={styles.admin}>
        <nav className={styles.nav}>
          <button
            className={`${styles.btnNav} ${
              section === "usuarios" ? styles.active : ""
            }`}
            onClick={() => setSection("usuarios")}
          >
            Usuarios
          </button>
          <button
            className={`${styles.btnNav} ${
              section === "categorias" ? styles.active : ""
            }`}
            onClick={() => setSection("categorias")}
          >
            Categorías
          </button>
          <button
            className={`${styles.btnNav} ${
              section === "platos" ? styles.active : ""
            }`}
            onClick={() => setSection("platos")}
          >
            Platos
          </button>{" "}
          <button
            className={`${styles.btnNav} ${
              section === "platosLimitados" ? styles.active : ""
            }`}
            onClick={() => setSection("platosLimitados")}
          >
            Platos Limitados
          </button>
          <button
            className={`${styles.btnNav} ${
              section === "resenas" ? styles.active : ""
            }`}
            onClick={() => setSection("resenas")}
          >
            Reseñas
          </button>
          <button
            className={`${styles.btnNav} ${
              section === "pedidos" ? styles.active : ""
            }`}
            onClick={() => setSection("pedidos")}
          >
            Pedidos
          </button>
          <button
            className={`${styles.btnNav} ${
              section === "metricas" ? styles.active : ""
            }`}
            onClick={() => setSection("metricas")}
          >
            Métricas
          </button>
        </nav>
        <section className={styles.content}>
          {section === "usuarios" && <UsersPanel />}
          {section === "categorias" && <CategoriesPanel />}
          {section === "platos" && <PlatosPanel />}
          {section === "platosLimitados" && <PlatosLimitadosPanel />}
          {section === "resenas" && <ResenasPanel />}
          {section === "pedidos" && <PedidosPanel />}
          {section === "metricas" && <MetricsPanel />}
        </section>
      </main>
      <Footer />
      <ThemeToggle />
      <BackToTop />
    </>
  );
}
