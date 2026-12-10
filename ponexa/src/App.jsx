import AppRoutes from "./routes/approuters";
import Navbar from "./components/Navbar";
import Footer from "./components/footer";

function App() {
  return (
    <>
    <Navbar />
    <AppRoutes />
    <Footer/>
  </>
  );
}

export default App;