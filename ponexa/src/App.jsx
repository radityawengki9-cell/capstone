import AppRoutes from "./routes/approuters";
import Navbar from "./components/Navbar";
import Footer from "./components/footer";
import { useContext } from "react";
import { ThemeContext } from "./context/ThemeContext";

function App() {
  const { darkMode } = useContext(ThemeContext);

  return (
    <div
      className={
        darkMode
          ? "bg-black text-white min-h-screen"
          : "bg-white text-black min-h-screen"
      }
    >
      <Navbar />
      <AppRoutes />
      <Footer />
    </div>
  );
}

export default App;