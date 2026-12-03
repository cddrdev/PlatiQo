import React, { useState, useEffect } from "react";
import Header from "../../components/Common/Header";
import Footer from "../../components/Common/Footer";
import ThemeToggle from "../../components/Common/ThemeToggle";
import BackToTop from "../../components/Common/BackToTop";
import CategoryNav from "../../components/menu/CategoryNav";
import CategorySection from "../../components/menu/CategorySection";
import {
  fetchMenuCategories,
  fetchMenuPlatos,
} from "../../services/menuService";
import { listPlatosLimitadosPublic } from "../../services/limitadoService";
import styles from "./Menu.module.css";
import Chatbot from "../../components/Common/Chatbot.jsx";

export default function Menu() {
  const [menuData, setMenuData] = useState([]);
  const [activeCat, setActiveCat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadMenu() {
      setLoading(true);
      try {
        const categories = await fetchMenuCategories();
        const platos = await fetchMenuPlatos();
        const limitados = await listPlatosLimitadosPublic();

        const mapped = categories.map((cat) => ({
          id: cat.categoria_id,
          label: cat.nombre,
          dishes: platos
            .filter((p) => p.categoria_id === cat.categoria_id)
            .map((p) => ({
              id: p.id,
              title: p.nombre,
              desc: p.descripcion,
              price: Number(p.precio) || 0,
              image: p.foto_url,
            })),
          limitados: limitados
            .filter((p) => p.categoria_id === cat.categoria_id)
            .map((p) => ({
              id: p.plato_limitado_id,
              title: p.nombre,
              desc: p.descripcion,
              price: Number(p.precio) || 0,
              image: p.foto_url,
              categoria: p.categoria?.nombre || cat.nombre,
            })),
        }));

        setMenuData(mapped);
        if (mapped.length) setActiveCat(mapped[0].id);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadMenu();
  }, []);

  if (loading) return <p className={styles.loading}>Cargando menú…</p>;
  if (error) return <p className={styles.error}>Error: {error}</p>;
  if (!menuData.length)
    return <p className={styles.error}>No hay categorías.</p>;

  const active = menuData.find((c) => c.id === activeCat);

  return (
    <>
      <Header />
      <Chatbot />
      <main className={styles.menu}>
        <div className={styles.body}>
          <aside>
            <CategoryNav
              categories={menuData}
              active={activeCat}
              onSelect={setActiveCat}
            />
          </aside>
          <section className={styles.content}>
            <h2 className={`fade-in ${styles.sectionTitle}`}>{active.label}</h2>
            <CategorySection
              dishes={active.dishes}
              limitados={active.limitados}
            />
          </section>
        </div>
      </main>
      <Footer />
      <ThemeToggle />
      <BackToTop />
    </>
  );
}
