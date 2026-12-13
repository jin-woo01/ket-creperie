"use client";
import { useEffect, useState } from 'react';
import "./admin.css";
import KetHeader from "../components/KetHeader";

type Commande = {
  id: number; customer_name: string; customer_phone: string;
  total: number; status: string; created_at: string;
  order_items: { product_name: string; quantity: number; price: number }[];
}

type Produit = {
  id: number;
  name: string;
  price: number;
  image: string;
}

export default function Admin() {
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [loading, setLoading] = useState(true);
  const [autorise, setAutorise] = useState(false);
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");

  // --- NOUVEAU : pour les prix ---
  const [produits, setProduits] = useState<Produit[]>([]);
  const [prixModifies, setPrixModifies] = useState<Record<number, number>>({});

  useEffect(() => { charger(); }, []);

  useEffect(() => {
    if (autorise) {
      chargerProduits();
    }
  }, [autorise]);

  const chargerProduits = async () => {
  const res = await fetch("/api/products", { cache: "no-store" });
  const data = await res.json();
  if (Array.isArray(data)) setProduits(data);
};

  const changerPrix = async (id: number, nouveauPrix: number) => {
    const res = await fetch("/api/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, price: nouveauPrix }),
    });
    if (res.ok) {
      alert("Prix mis à jour ! ✅");
      setProduits((prev) =>
        prev.map((p) => (p.id === id ? { ...p, price: nouveauPrix } : p))
      );
    } else {
      alert("Erreur lors de la mise à jour");
    }
  };

  const charger = async () => {
    const res = await fetch("/api/admin/commandes");
    if (res.status === 401) { setAutorise(false); setLoading(false); return; }
    const data = await res.json();
    setCommandes(data);
    setAutorise(true);
    setLoading(false);
  };

  const marquerLivree = async (id: number) => {
    await fetch("/api/admin/statut", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "livrée" }),
    });

    setCommandes((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: "livrée" } : x))
    );
  }; 

  const verifier = async () => {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: motDePasse }),
    });
    if (res.ok) { setAutorise(true); setErreur(""); charger(); }
    else setErreur("Mot de passe incorrect");
  };

  const deconnecter = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAutorise(false); setMotDePasse(""); setCommandes([]);
  };

  const changerStatut = async (id: number, nouveauStatut: string) => {
    const res = await fetch("/api/admin/statut", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nouveauStatut }),
    });
    if (!res.ok) alert("Erreur lors du changement");
    else charger();
  };

  if (!autorise) {
    return (
      <>
        <KetHeader />
        <div className="admin-login">
          <div className="admin-login-box">
            <h1 className="admin-titre">Kétoura mon argent?</h1>
            <p>Entre ton mot de passe 😒 :</p>
            <input type="password" value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && verifier()}
              placeholder="Mot de passe" className="admin-input" />
            {erreur && <p className="admin-erreur">{erreur}</p>}
            <button onClick={verifier} className="admin-btn-login">Entrer</button>
          </div>
        </div>
      </>
    );
  }

  if (loading) return <p className="admin-loading">Chargement...</p>;

  return (
    <>
      <KetHeader />
      <div className="admin-page">
        <div className="admin-card-head">
          <h1 className="admin-titre">Liste des commandes:</h1>
          <button onClick={deconnecter} className="admin-btn-logout">Déconnexion</button>
        </div>
        {commandes.length === 0 ? (
          <p className="admin-vide">Aucune commande pour le moment.</p>
        ) : (
          commandes.map((c) => (
            <div
              key={c.id}
              className={c.status === "livrée" ? "admin-card admin-card--livree" : "admin-card"}
            >
              <div className="admin-card-head">
                <b>N°{c.id} - {c.customer_name}</b>
                <span>{new Date(c.created_at).toLocaleString('fr-FR')}</span>
              </div>
              <p>Contact du client : {c.customer_phone}</p>
              <p>Statut : <b>{c.status}</b></p>
              <div className="admin-items">
                {c.order_items?.map((item, i) => (
                  <p key={i}>- {item.product_name} x {item.quantity} = {item.price * item.quantity} f</p>
                ))}
              </div>
              <p className="admin-total"><b>Total : {c.total} Fcfa</b></p>
              <div className="admin-actions">
                <button onClick={() => changerStatut(c.id, 'en_preparation')} className="btn-prepa">En préparation...</button>
                <button
                  onClick={() => marquerLivree(c.id)}
                  disabled={c.status === "livrée"}
                  className={c.status === "livrée" ? "btn-livree btn-livree--done" : "btn-livree"}
                >
                  {c.status === "livrée" ? "✅ Livrée" : "Marquer livrée"}
                </button>
              </div>
            </div>
          ))
        )}

        {/* --- NOUVEAU : GÉRER LES PRIX --- */}
        <div style={{ marginTop: "40px" }}>
          <h1 className="admin-titre">💰 Gérer les prix :</h1>
          {produits.length === 0 ? (
            <p className="admin-vide">Aucun produit trouvé.</p>
          ) : (
            produits.map((p) => (
              <div key={p.id} className="admin-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
                <b>{p.name}</b>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="number"
                    defaultValue={p.price}
                    onChange={(e) => setPrixModifies((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))}
                    className="admin-input"
                    style={{ width: "110px" }}
                  />
                  <span>Fcfa</span>
                  <button
                    onClick={() => changerPrix(p.id, prixModifies[p.id] ?? p.price)}
                    className="btn-prepa"
                  >
                    Enregistrer
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </>
  );
}