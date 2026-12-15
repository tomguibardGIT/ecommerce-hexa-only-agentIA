import { RotateCcw, ShieldCheck, Truck } from "lucide-react";

export default function Benefits() {
  return (
    <div className="benefits">
      <div><Truck /><span><strong>Livraison offerte</strong><small>Dès 99 € d’achat</small></span></div>
      <div><RotateCcw /><span><strong>Retours sous 30 jours</strong><small>Pour changer d’avis</small></span></div>
      <div><ShieldCheck /><span><strong>Paiement sécurisé</strong><small>Vos données sont protégées</small></span></div>
    </div>
  );
}
