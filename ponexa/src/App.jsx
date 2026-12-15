import AppRoutes from "./routes/approuters";
import Navbar from "./components/Navbar";
import Footer from "./components/footer";
import { useContext } from "react";
import { useLocation } from "react-router-dom";
import { ThemeContext } from "./context/ThemeContext";

function App() {
  const { darkMode } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const halamanAdmin = pathname.startsWith("/admin");

  return (
    <div
      className={
        darkMode
          ? "bg-black text-white min-h-screen"
          : "bg-white text-black min-h-screen"
      }
    >
      {!halamanAdmin && <Navbar />}
      <AppRoutes />
      {!halamanAdmin && <Footer />}
    </div>
  );
}

export default App;