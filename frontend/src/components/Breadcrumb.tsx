import { Link } from "react-router-dom";

export default function Breadcrumb({ current }: { current: string }) {
  return <div className="breadcrumb"><Link to="/">Accueil</Link><span>/</span><span>{current}</span></div>;
}
