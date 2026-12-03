import React, { useState, useEffect } from "react";
import ReactDOM from "react-dom";
import styles from "./CategorySection.module.css";
import { useCart } from "../../contexts/CartContext";

function Modal({ children, onClose }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  return ReactDOM.createPortal(
    <div className={styles.modal} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default function CategorySection({ dishes = [], limitados = [] }) {
  const { addItem } = useCart();
  const [selectedImage, setSelectedImage] = useState(null);
  const [clickedId, setClickedId] = useState(null);
  const todos = [
    ...limitados.map((pl) => ({
      ...pl,
      tipo: "limitado",
      id: pl.plato_limitado_id ?? pl.id,
    })),
    ...dishes.map((d) => ({ ...d, tipo: "normal", id: d.plato_id ?? d.id })),
  ];

  const openModal = (plato) => {
    console.log("Abrir modal con:", plato);
    if (plato.image) setSelectedImage(plato);
  };
  const closeModal = () => setSelectedImage(null);

  const handleAddClick = (plato) => {
    addItem({
      id: Number(plato.id),
      tipo: plato.tipo,
      title: plato.title,
      desc: plato.desc,
      image: plato.image,
      price: Number(plato.price),
    });
    setClickedId(plato.id);
    closeModal();
    setTimeout(() => setClickedId(null), 1000);
  };

  if (!todos.length) {
    return (
      <div className={styles.emptyContainer}>
        <div className={styles.emptyIcon}>🍽️</div>
        <p className={styles.empty}>
          No hay platos disponibles en esta categoría
        </p>
        <p className={styles.emptySubtext}>
          Vuelve pronto para ver nuestras deliciosas opciones
        </p>
      </div>
    );
  }

  return (
    <>
      <section className={styles.section}>
        <div className={styles.grid}>
          {todos.map((p) => (
            <div
              key={`${p.tipo}-${p.id}`}
              className={
                p.tipo === "limitado" ? styles.limitadoCard : styles.card
              }
            >
              {p.tipo === "limitado" && (
                <div className={styles.badgeContainer}>
                  <span className={styles.badge}>
                    <span className={styles.badgeIcon}>✨</span>
                    Edición Limitada
                  </span>
                </div>
              )}

              <div className={styles.imageContainer}>
                {p.image ? (
                  <div className={styles.clickableImageWrapper}>
                    <img
                      src={p.image}
                      alt={p.title}
                      className={styles.image}
                      onClick={() => {
                        console.log("click en la imagen");
                        openModal(p);
                      }}
                      style={{ cursor: "pointer" }}
                    />
                    <div className={styles.imageOverlay}>
                      <div
                        className={styles.zoomIcon}
                        onClick={(e) => {
                          e.stopPropagation();
                          openModal(p);
                        }}
                      >
                        🔍
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className={styles.placeholderImage}>
                    <span className={styles.placeholderIcon}>🍽️</span>
                  </div>
                )}
              </div>

              <div className={styles.content}>
                <h3 className={styles.cardTitle}>{p.title}</h3>
                <p className={styles.cardDesc}>{p.desc}</p>
                <div className={styles.footer}>
                  {p.price != null && (
                    <div className={styles.priceContainer}>
                      <span className={styles.price}>{p.price}</span>
                      <span className={styles.currency}>€</span>
                    </div>
                  )}
                  <button
                    className={`${styles.addButton} ${
                      clickedId === p.id ? styles.success : ""
                    }`}
                    onClick={() => handleAddClick(p)}
                  >
                    <span className={styles.buttonIcon}>
                      {clickedId === p.id ? "✔️" : "🛒"}
                    </span>
                    <span className={styles.buttonText}>
                      {clickedId === p.id ? "" : "Añadir"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {selectedImage && (
        <Modal onClose={closeModal}>
          <button className={styles.closeButton} onClick={closeModal}>
            ✕
          </button>
          <div className={styles.modalImageContainer}>
            <img
              src={selectedImage.image}
              alt={selectedImage.title}
              className={styles.modalImage}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
