import { Navigate, Outlet } from "react-router-dom";
import { sudahLogin } from "../utils/auth";

// Halaman di dalam rute ini hanya bisa dibuka setelah login
function ProtectedRoute() {
  return sudahLogin() ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
