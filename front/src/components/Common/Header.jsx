import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LanguageDropdown from "./LanguageDropdown";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import LoginModal from "./LoginModal";
import styles from "./Header.module.css";

export default function Header() {
  const { isAuthenticated } = useAuth();
  const { cartItems, increment, decrement, removeItem, totalPrice } = useCart();
  const [modalOpen, setModalOpen] = useState(false);
  const [showCartIcon, setShowCartIcon] = useState(cartItems.length > 0);
  const [cartOpen, setCartOpen] = useState(false);
  const [emptyAnim, setEmptyAnim] = useState(false);
  const cartRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (cartItems.length > 0 && !showCartIcon) {
      setShowCartIcon(true);
      setEmptyAnim(false);
    }
    if (cartItems.length === 0 && showCartIcon) {
      setEmptyAnim(true);
      const timeout = setTimeout(() => {
        setShowCartIcon(false);
        setEmptyAnim(false);
        setCartOpen(false);
      }, 900);
      return () => clearTimeout(timeout);
    }
  }, [cartItems.length, showCartIcon]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (cartRef.current && !cartRef.current.contains(e.target)) {
        setCartOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const scrollTo = (e, id) => {
    e.preventDefault();
    if (location.pathname !== "/") {
      window.location.href = "/";
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <header className={`${styles.header} ${styles[`header-root`]}`}>
        <div className={`${styles.container} ${styles.headerContainer}`}>
          <div className={styles.logo}>
            <Link to="/">
              <h1>PlatiQo</h1>
            </Link>
          </div>

          <nav>
            <ul className={styles.navList}>
              <li>
                <a href="#hero" onClick={(e) => scrollTo(e, "hero")}>
                  Inicio
                </a>
              </li>
              <li>
                <Link to="/menu">Nuestra carta</Link>
              </li>
              <li>
                <Link to="/limitados">Limitado</Link>
              </li>
            </ul>
          </nav>

          <div
            className={`${styles.headerExtras} ${
              showCartIcon ? styles.hasCart : ""
            }`}
          >
            {isAuthenticated ? (
              <Link
                to="/profile"
                className={styles.profileIcon}
                title="Mi Perfil"
              >
                <i className="fas fa-user-circle fa-2x" />
              </Link>
            ) : (
              <button
                className={styles.profileBtn}
                onClick={() => setModalOpen(true)}
              >
                Acceder
              </button>
            )}

            {showCartIcon && (
              <div
                ref={cartRef}
                className={`${styles.cartContainer} ${
                  emptyAnim ? styles.emptyAnim : ""
                } ${styles.visible} ${cartOpen ? styles.open : ""}`}
              >
                <button
                  className={styles.cartBtn}
                  title="Ver carrito"
                  onClick={() => setCartOpen((o) => !o)}
                >
                  <i className="fas fa-shopping-cart fa-2x" />
                </button>

                <div className={styles.cartDropdown}>
                  {cartItems.length > 0 ? (
                    <>
                      <ul className={styles.cartList}>
                        {cartItems.map((item) => (
                          <li key={`${item.tipo}-${item.id}`} className={styles.cartItem}>
                            <img
                              src={item.image}
                              alt={item.title}
                              className={styles.itemImage}
                            />
                            <div className={styles.itemInfo}>{item.title}</div>
                            <div className={styles.quantityControls}>
                              <button
                                className={styles.quantityBtn}
                                onClick={() => decrement(item)}
                              >
                                <i className="fas fa-chevron-left" />
                              </button>
                              <span className={styles.quantityVal}>
                                {item.quantity}
                              </span>
                              <button
                                className={styles.quantityBtn}
                                onClick={() => increment(item)}
                              >
                                <i className="fas fa-chevron-right" />
                              </button>
                            </div>
                            <button
                              className={styles.removeBtn}
                              onClick={() => removeItem(item)}
                            >
                              <i className="fas fa-trash-alt" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div className={styles.cartFooter}>
                        <div className={styles.totalPrice}>
                          Total: €{totalPrice.toFixed(2)}
                        </div>
                        <button
                          className={styles.checkoutBtn}
                          onClick={() => {
                            setCartOpen(false);
                            navigate("/pedido");
                          }}
                        >
                          Ver pedido
                        </button>
                      </div>
                    </>
                  ) : (
                    <p>El carrito está vacío.</p>
                  )}
                </div>
              </div>
            )}

            <LanguageDropdown />
          </div>
        </div>
      </header>

      <LoginModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
