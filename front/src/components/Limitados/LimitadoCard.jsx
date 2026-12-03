import React, { useState, useCallback, useMemo } from "react";
import styles from "./LimitadoCard.module.css";
import { useCart } from "../../contexts/CartContext";

export default function LimitadoCard({ plato }) {
  const { addItem } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const platoId = useMemo(
    () => plato.plato_limitado_id ?? plato.id,
    [plato.plato_limitado_id, plato.id]
  );

  const cartItem = useMemo(
    () => ({
      id: Number(platoId),
      tipo: "limitado",
      title: plato.title,
      desc: plato.desc,
      image: plato.image,
      price: Number(plato.price),
    }),
    [platoId, plato.title, plato.desc, plato.image, plato.price]
  );

  const handleImageLoad = useCallback(() => {
    setImageLoaded(true);
  }, []);

  const handleImageError = useCallback(() => {
    setImageError(true);
    setImageLoaded(true);
  }, []);

  const handleAddToCart = useCallback(async () => {
    if (isAdding) return;

    setIsAdding(true);

    try {
      await addItem(cartItem);

      setTimeout(() => {
        setIsAdding(false);
      }, 800);
    } catch (error) {
      console.error("Error al añadir al carrito:", error);
      setIsAdding(false);
    }
  }, [isAdding, addItem, cartItem]);

  const formatPrice = useCallback((price) => {
    if (price == null) return null;
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(price));
  }, []);

  const formattedPrice = formatPrice(plato.price);

  return (
    <article
      className={`${styles.card} ${isAdding ? styles.loading : ""} ${
        isHovered ? styles.hovered : ""
      }`}
      role="article"
      aria-labelledby={`plato-title-${platoId}`}
      aria-describedby={`plato-desc-${platoId}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={styles.glowEffect} aria-hidden="true" />
      <div className={styles.sparkles} aria-hidden="true">
        <div className={styles.sparkle} />
        <div className={styles.sparkle} />
        <div className={styles.sparkle} />
      </div>

      <div className={styles.limitedBadge} aria-label="Edición limitada">
        <span className={styles.badgeIcon}>⚡</span>
        <span className={styles.badgeText}>Limitado</span>
        <div className={styles.badgePulse} />
      </div>

      <div className={styles.imageContainer}>
        <div className={styles.imageOverlay} />
        <img
          src={
            imageError ? "/placeholder.jpg" : plato.image || "/placeholder.jpg"
          }
          alt={plato.title ? `Imagen de ${plato.title}` : "Imagen del plato"}
          className={`${styles.image} ${imageLoaded ? styles.loaded : ""}`}
          onLoad={handleImageLoad}
          onError={handleImageError}
          loading="lazy"
          decoding="async"
        />

        {!imageLoaded && (
          <div className={styles.imagePlaceholder} aria-hidden="true">
            <div className={styles.placeholderSpinner}>
              <div className={styles.spinner} />
            </div>
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className={styles.placeholderIcon}
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        )}

        <div className={styles.quickInfo}>
          <div className={styles.quickInfoContent}>
            <span className={styles.quickInfoLabel}>Edición Especial</span>
            <span className={styles.quickInfoValue}>
              <i className="fas fa-fire" /> Exclusivo
            </span>
          </div>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.contentHeader}>
          <h2 className={styles.title} id={`plato-title-${platoId}`}>
            {plato.title || "Plato sin título"}
          </h2>

          {plato.categoria && (
            <span
              className={styles.categoria}
              aria-label={`Categoría: ${plato.categoria}`}
            >
              <i className="fas fa-tag" />
              {plato.categoria}
            </span>
          )}
        </div>

        {plato.desc && (
          <p className={styles.descripcion} id={`plato-desc-${platoId}`}>
            {plato.desc}
          </p>
        )}

        {formattedPrice && (
          <div className={styles.priceSection}>
            <div className={styles.priceContainer}>
              <span className={styles.priceLabel}>Precio especial</span>
              <p
                className={styles.precio}
                aria-label={`Precio: ${formattedPrice}`}
              >
                <span className={styles.priceValue}>{formattedPrice}</span>
              </p>
            </div>
            <div className={styles.priceGlow} />
          </div>
        )}

        <button
          className={`${styles.addButton} ${isAdding ? styles.adding : ""}`}
          onClick={handleAddToCart}
          disabled={isAdding}
          aria-label={`Añadir ${plato.title || "este plato"} al carrito`}
          aria-describedby={isAdding ? `adding-${platoId}` : undefined}
        >
          <div className={styles.buttonContent}>
            <span className={styles.buttonIcon}>
              {isAdding ? (
                <div className={styles.loadingSpinner}>
                  <div className={styles.spinnerRing} />
                </div>
              ) : (
                <i className="fas fa-shopping-cart" />
              )}
            </span>
            <span className={styles.buttonText}>
              {isAdding ? "Añadiendo..." : "Añadir al carrito"}
            </span>
          </div>

          <div className={styles.buttonRipple} />
          <div className={styles.buttonGlow} />

          {isAdding && (
            <span id={`adding-${platoId}`} className="sr-only">
              Añadiendo {plato.title} al carrito
            </span>
          )}
        </button>

        <div className={styles.successIndicator}>
          <i className="fas fa-check-circle" />
          <span>¡Añadido al carrito!</span>
        </div>
      </div>

      <div className={styles.cardBorder} />
      <div className={styles.cardReflection} />
    </article>
  );
}
