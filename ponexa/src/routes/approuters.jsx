import { Routes, Route } from "react-router-dom";

import Landing from "../pages/Landing";

import Login from "../pages/Login";
import Register from "../pages/Register";
import Catalog from "../pages/Catalog";
import Compare from "../pages/Compare";
import Cart from "../pages/Cart";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/cart" element={<Cart />} />

    </Routes>
  );
}

export default AppRoutes;