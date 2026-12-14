import { Routes, Route } from "react-router-dom";

import Landing from "../pages/landing";
import Home from "../pages/home";
import Login from "../pages/login";
import Register from "../pages/register";
import Catalog from "../pages/catalog";
import Compare from "../pages/compare";
import Cart from "../pages/Cart";
import ProductDetail from "../pages/prodeucdetail";
import Profile from "../pages/profile";
import Opening from "../pages/opening";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Opening />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<Catalog />} />
      <Route path="/compare" element={<Compare />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/home" element={<Home />}/>
      <Route path="/product-detail/:id" element={<ProductDetail/>}/>
      <Route path="/profile" element={<Profile/>}/>

    </Routes>
  );
}

export default AppRoutes;