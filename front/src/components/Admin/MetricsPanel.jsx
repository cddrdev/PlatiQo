import React, { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import {
  getPopularDishes,
  getRevenueByMonth,
  getOrdersByDay,
} from "../../services/adminService";
import styles from "./Admin.module.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function MetricsPanel() {
  const [popular, setPopular] = useState([]);
  const [revenue, setRevenue] = useState([]);
  const [orders, setOrders] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    getPopularDishes(token).then(setPopular).catch(console.error);
    getRevenueByMonth(token).then(setRevenue).catch(console.error);
    getOrdersByDay(token).then(setOrders).catch(console.error);
  }, [token]);

  const sortedPopular = React.useMemo(
    () => [...popular].sort((a, b) => b.total_cantidad - a.total_cantidad),
    [popular]
  );
  const top10 = sortedPopular.slice(0, 10);

  const popularData = {
    labels: top10.map((p) => p.nombre),
    datasets: [
      {
        label: "Unidades vendidas",
        data: top10.map((p) => p.total_cantidad),
        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );
          gradient.addColorStop(0, "#8E44AD");
          gradient.addColorStop(1, "#2980B9");
          return gradient;
        },
        borderColor: "#FF6384",
        borderWidth: 1,
      },
    ],
  };

  const revenueData = {
    labels: revenue.map((r) =>
      new Date(r.mes).toLocaleString("default", { month: "short" })
    ),
    datasets: [
      {
        label: "Ingresos (€)",
        data: revenue.map((r) => parseFloat(r.total_revenue)),
        fill: true,
        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(
            0,
            chartArea.bottom,
            0,
            chartArea.top
          );
          gradient.addColorStop(0, "#8E44AD");
          gradient.addColorStop(1, "#2980B9");
          return gradient;
        },
        borderColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(
            chartArea.left,
            0,
            chartArea.right,
            0
          );
          gradient.addColorStop(0, "#8E44AD");
          gradient.addColorStop(1, "#2980B9");
          return gradient;
        },
        borderWidth: 2,
      },
    ],
  };

  const ordersData = {
    labels: orders.map((o) => new Date(o.fecha).toLocaleDateString()),
    datasets: [
      {
        label: "Pedidos/día",
        data: orders.map((o) => o.count),
        fill: true,
        backgroundColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(
            0,
            chartArea.bottom,
            0,
            chartArea.top
          );
          gradient.addColorStop(0, "#8E44AD");
          gradient.addColorStop(1, "#2980B9");
          return gradient;
        },
        borderColor: (context) => {
          const { ctx, chartArea } = context.chart;
          if (!chartArea) return null;
          const gradient = ctx.createLinearGradient(
            chartArea.left,
            0,
            chartArea.right,
            0
          );
          gradient.addColorStop(0, "#8E44AD");
          gradient.addColorStop(1, "#2980B9");
          return gradient;
        },
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className={styles.panel}>
      <h2 className={styles.panelTitle}>Métricas</h2>
      <section className={styles.metricSection}>
        <h3>Top 10 Platos</h3>
        <Bar data={popularData} options={{ maintainAspectRatio: false }} />
      </section>
      <section className={styles.metricSection}>
        <h3>Ingresos por mes (año actual)</h3>
        <Line data={revenueData} options={{ maintainAspectRatio: false }} />
      </section>
      <section className={styles.metricSection}>
        <h3>Pedidos últimos 30 días</h3>
        <Line data={ordersData} options={{ maintainAspectRatio: false }} />
      </section>
    </div>
  );
}
