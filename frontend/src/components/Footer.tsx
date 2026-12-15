import { Zap } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link to="/" className="brand-logo"><span className="logo-mark"><Zap size={22} /></span><span>Buy my car pieces</span></Link>
          <p>Pièces automobiles toutes marques.</p>
          <small>Pièces auto multimarques&nbsp; / &nbsp;France métropolitaine</small>
        </div>
        <nav>
          <a href="#livraison">Livraison et retours</a>
          <a href="#contact">Aide et contact</a>
          <a href="#legal">Mentions légales</a>
        </nav>
      </div>
      <div className="footer-bottom"><span>© Buy my car pieces</span><span>France&nbsp; · &nbsp;EUR €</span></div>
    </footer>
  );
}
