import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, ShoppingCart, Truck, UserRound } from "lucide-react";
import { getAccount } from "../api";
import AddressCards from "../components/AddressCards";
import Breadcrumb from "../components/Breadcrumb";
import OrderTable from "../components/OrderTable";
import { useStore } from "../context/StoreContext";
import type { AccountDetails } from "../types";

export default function AccountPage() {
  const { user, authenticate, signOut } = useStore();
  const [tab, setTab] = useState("overview");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accountDetails, setAccountDetails] = useState<AccountDetails | null>(null);

  useEffect(() => {
    if (!user) {
      setAccountDetails(null);
      return;
    }

    let active = true;
    getAccount().then(details => {
      if (active) setAccountDetails(details);
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : "Impossible de charger votre compte.");
    });

    return () => { active = false; };
  }, [user]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      await authenticate(
        isRegister
          ? {
              mode: "register",
              email: String(data.get("email")),
              password: String(data.get("password")),
              firstname: String(data.get("firstname")),
              lastname: String(data.get("lastname")),
            }
          : {
              mode: "login",
              email: String(data.get("email")),
              password: String(data.get("password")),
            },
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Connexion impossible.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "La déconnexion a échoué.");
    }
  };

  if (!user) {
    return (
      <main className="page-shell account-page">
        <Breadcrumb current="Mon compte" />
        <span className="eyebrow">ESPACE CLIENT</span>
        <h1>Mon compte</h1>
        <p className="page-intro">Connectez-vous pour suivre vos commandes et gérer vos informations.</p>
        <section className="login-panel panel">
          <div className="login-tabs">
            <button className={!isRegister ? "active" : ""} onClick={() => { setIsRegister(false); setError(""); }}>Se connecter</button>
            <button className={isRegister ? "active" : ""} onClick={() => { setIsRegister(true); setError(""); }}>Créer un compte</button>
          </div>
          <form className="checkout-form" onSubmit={submit}>
            {isRegister && <>
              <label>Prénom<input name="firstname" autoComplete="given-name" required /></label>
              <label>Nom<input name="lastname" autoComplete="family-name" required /></label>
            </>}
            <label>Adresse e-mail<input name="email" type="email" autoComplete="email" required /></label>
            <label>Mot de passe<input name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} minLength={8} required /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button--dark button--full" disabled={loading}>{loading ? "Veuillez patienter…" : isRegister ? "Créer mon compte" : "Se connecter"} <ArrowRight size={18} /></button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell account-page">
      <Breadcrumb current="Mon compte" />
      <span className="eyebrow">ESPACE CLIENT</span>
      <h1>Mon compte</h1>
      <p className="page-intro">Bonjour {user.firstname}, retrouvez vos informations et le suivi de vos commandes.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="account-layout">
        <nav className="account-nav panel" aria-label="Menu du compte">
          <button className={tab === "overview" ? "selected" : ""} onClick={() => setTab("overview")}><UserRound size={17} />Vue d’ensemble</button>
          <button className={tab === "orders" ? "selected" : ""} onClick={() => setTab("orders")}><ShoppingCart size={17} />Mes commandes</button>
          <button className={tab === "addresses" ? "selected" : ""} onClick={() => setTab("addresses")}><Truck size={17} />Mes adresses</button>
          <button className="logout-button" onClick={() => void handleSignOut()}>Se déconnecter</button>
        </nav>
        {tab === "overview" && (
          <div className="account-main">
            <section className="panel personal-panel">
              <div className="panel-heading"><h2>Informations personnelles</h2></div>
              <div className="personal-grid">
                <div><small>Prénom</small><span>{user.firstname}</span></div>
                <div><small>Nom</small><span>{user.lastname}</span></div>
                <div><small>Adresse e-mail</small><span>{user.email}</span></div>
              </div>
            </section>
            <AddressCards addresses={accountDetails?.addresses ?? []} />
            <OrderTable title="Mes commandes" orders={accountDetails?.orders ?? []} />
          </div>
        )}
        {tab === "orders" && <section className="panel account-tab-panel"><OrderTable title="Mes commandes" orders={accountDetails?.orders ?? []} /></section>}
        {tab === "addresses" && <AddressCards addresses={accountDetails?.addresses ?? []} />}
      </div>
    </main>
  );
}
