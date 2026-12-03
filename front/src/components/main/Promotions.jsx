import React from "react";
import styles from "./Promotions.module.css";

import prom1 from "../../assets/img/prom1.png"
import prom2 from "../../assets/img/prom2.png"
import prom3 from "../../assets/img/prom3.png"

const promotionsData = [
  {
    img: prom1,
    title: "Descuento del 20%",
    text: "Disfruta de un 20% de descuento en tu primera visita.",
  },
  {
    img: prom2,
    title: "Happy Hour PlatiQo",
    text: "Bebidas a mitad de precio de 6pm a 8pm.",
  },
  {
    img: prom3,
    title: "Menú del Chef",
    text: "Prueba nuestro menú exclusivo a un precio especial.",
  },
];

export default function Promotions() {
  return (
    <section id="promotions" className={`${styles.promotions} fade-in`}>
      <div className={styles.container}>
        <h2 className={styles.title}>Promociones y Ofertas</h2>
        <div className={styles.grid}>
          {promotionsData.map((promo, i) => (
            <div key={i} className={`${styles.card} card`}>
              <img src={promo.img} alt={promo.title} className={styles.image} />
              <h3 className={styles.cardTitle}>{promo.title}</h3>
              <p className={styles.cardText}>{promo.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
