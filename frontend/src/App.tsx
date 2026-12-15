import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AccountPage from "./pages/AccountPage";
import CartPage from "./pages/CartPage";
import CatalogPage from "./pages/CatalogPage";
import HomePage from "./pages/HomePage";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { StoreProvider, useStore } from "./context/StoreContext";
import { Check } from "lucide-react";

function StoreApplication() {
  const { apiError, cart, notice, refreshCatalog } = useStore();
  const location = useLocation();

  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);

  return (
    <>
      <Header cartCount={cart.reduce((total, line) => total + line.quantity, 0)} />
      {apiError && <div className="api-error" role="alert">Connexion à l’API impossible : {apiError} <button onClick={() => void refreshCatalog()}>Réessayer</button></div>}
      {notice && <div className="toast" role="status"><Check size={17} />{notice}</div>}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/catalogue" element={<CatalogPage />} />
        <Route path="/panier" element={<CartPage />} />
        <Route path="/compte" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}

export default function App() {
  return <StoreProvider><StoreApplication /></StoreProvider>;
}
