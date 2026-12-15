import { Routes, Route } from "react-router-dom";

import Landing from "../pages/landing";
import Home from "../pages/home";
import Login from "../pages/login";
import Register from "../pages/register";
import Catalog from "../pages/catalog";
import Compare from "../pages/compare";
import Cart from "../pages/cart";
import ProductDetail from "../pages/prodeucdetail";
import Profile from "../pages/profile";
import Opening from "../pages/opening";
import Favorit from "../pages/favorit";
import Admin from "../pages/admin";
import AdminStok from "../pages/adminstok";
import ProtectedRoute from "../components/ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      {/* Halaman terbuka untuk semua orang */}
      <Route path="/" element={<Opening />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/favorit" element={<Favorit />} />
      <Route path="/product-detail/:id" element={<ProductDetail />} />

      {/* Halaman yang wajib login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/home" element={<Home />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/stok" element={<AdminStok />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
