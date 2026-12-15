import type { Address } from "../types";

export default function AddressCards({ addresses }: { addresses: Address[] }) {
  if (!addresses.length) {
    return (
      <section className="panel address-empty">
        <h2>Mes adresses</h2>
        <p>Votre adresse de livraison sera enregistrée lors de votre première commande.</p>
      </section>
    );
  }

  return (
    <div className="address-cards">
      {addresses.map((address, index) => (
        <section className="panel" key={address.id ?? `${address.street}-${index}`}>
          <div className="panel-heading"><h2>Adresse {index === 0 ? "principale" : `n°${index + 1}`}</h2></div>
          <p>{address.street}<br />{address.zipCode} {address.city}, {address.country}</p>
        </section>
      ))}
    </div>
  );
}
