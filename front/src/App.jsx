import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home/Home";
import Menu from "./pages/menu/Menu";
import Profile from "./pages/Profile/Profile";
import Admin from "./pages/Admin/Admin";
import Limitados from "./pages/Limitados/Limitados";
import ProtectedRoute from "./components/Common/ProtectedRoute";
import AdminRoute from "./components/Common/AdminRoute";
import Resenas from "./pages/Reseñas/Reseñas";
import Pedido from "./pages/Pedido/Pedido.jsx";
import KitchenPage from "./pages/Kitchen/Kitchen.jsx";
import Reservas from "./pages/Reservas/Reservas";
import ErrorPage from "./pages/error/Error.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<Menu />} />
      <Route path="/limitados" element={<Limitados />} />
      <Route path="/reseñas" element={<Resenas />} />
      <Route path="/pedido" element={<Pedido />} />
      <Route path="/kitchen" element={<KitchenPage />} />
      <Route path="/reservas" element={<Reservas />} />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <Admin />
          </AdminRoute>
        }
      />
      <Route path="/404" element={<ErrorPage />} />
      <Route path="*" element={<ErrorPage />} />
    </Routes>
  );
}
