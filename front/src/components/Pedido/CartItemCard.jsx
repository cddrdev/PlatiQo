import React from "react";
import styles from "./CartItemCard.module.css";

export default function CartItemCard({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}) {
  return (
    <div className={styles.card}>
      {item.image && (
        <img src={item.image} alt={item.title} className={styles.image} />
      )}
      <div className={styles.info}>
        <h3 className={styles.title}>{item.title}</h3>
        {item.desc && <p className={styles.desc}>{item.desc}</p>}
        <div className={styles.price}>€{item.price}</div>
      </div>
      <div className={styles.controls}>
        <button className={styles.qtyBtn} onClick={onDecrement}>
          <i className="fas fa-chevron-left" />
        </button>
        <span className={styles.qtyVal}>{item.quantity}</span>
        <button className={styles.qtyBtn} onClick={onIncrement}>
          <i className="fas fa-chevron-right" />
        </button>
      </div>
      <button className={styles.removeBtn} onClick={onRemove}>
        <i className="fas fa-trash-alt" />
      </button>
    </div>
  );
}
