"use client";

import Image from "next/image";
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import KetHeader from "./components/KetHeader";

export default function Home() {
const [plats, setPlats] = useState([
  { id: 1, nom: "Crêpe au Nutella", prix: 2500, image: "/plats/crepe-nutella.jpeg" },
  { id: 2, nom: "Crêpe au cerelac", prix: 3500, image: "/plats/crepe-cerelac.jpeg" },
  { id: 3, nom: "Crêpe au Milo", prix: 4000, image: "/plats/crepe-milo.jpeg" },
  { id: 4, nom: "Crêpe Nature", prix: 3000, image: "/plats/crepe-nature.jpeg" },
]);

useEffect(() => {
  fetch("/api/products", { cache: "no-store" })
    .then(r => r.json())
    .then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        const traduits = data.map((p: any) => ({
          id: p.id,
          nom: p.name,
          prix: p.price,
          image: p.image,
        }));
        setPlats(traduits);
      }
    })
    .catch(() => {});
}, []);

type PanierItem = {
  id: number;
  nom: string;
  prix: number;
  image: string;
  qty: number;
}


  const [panier, setPanier] = useState<PanierItem[]>([]);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    supabase.from('products').select('*').then(({ data, error }) => {
      console.log('PRODUITS:', data, error)
    })
  }, [])

  const ajouter = (p: typeof plats[0]) => {
    setPanier((prev) => {
      const deja = prev.find((item) => item.nom === p.nom);
      if (deja) {
        return prev.map((item) => item.nom === p.nom ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...p, qty: 1 }];
    });
    setPanierOuvert(true);
  };

  const moins = (nom: string) => {
    setPanier((prev) => prev.map((i) => i.nom === nom ? { ...i, qty: i.qty - 1 } : i).filter((i) => i.qty > 0));
  };

  const plus = (nom: string) => {
    setPanier((prev) => prev.map((i) => i.nom === nom ? { ...i, qty: i.qty + 1 } : i));
  };

  const total = panier.reduce((sum, i) => sum + i.prix * i.qty, 0);
  const nbArticles = panier.reduce((sum, i) => sum + i.qty, 0);
  const listeDoublee = [...plats, ...plats];

  const validerCommande = async () => {
    if (!nom || !telephone) {
      alert("Mets ton nom et ton téléphone");
      return;
    }
    if (panier.length === 0) return;

    setEnvoi(true);

    const { data: commande, error } = await supabase
      .from("orders")
      .insert({
        customer_name: nom,
        customer_phone: telephone,
        total: total,
      })
      .select()
      .single();

    if (error) {
      console.log(error);
      alert("Erreur, réessaie");
      setEnvoi(false);
      return;
    }

    const items = panier.map((item) => ({
      order_id: commande.id,
      product_id: item.id,
      product_name: item.nom,
      price: item.prix,
      quantity: item.qty,
    }));

    await supabase.from("order_items").insert(items);

    alert("Commande envoyée ! Merci " + nom);
    setPanier([]);
    setNom("");
    setTelephone("");
    setEnvoi(false);
    setPanierOuvert(false);
  };

  return (
    <>
    <KetHeader nbArticles={nbArticles} onOpenPanier={() => setPanierOuvert(true)} />

      <main className="ket-page">
        <p className="ket-header-subtitle2">Passer une commande maintenant :</p>
        <section id="steps">
          <div className="wrapper">
            <ul className="steps-list">
              <li>
                <div className="steps-icone">🛒</div>
                <h4>Commander</h4>
                <p>Choisis tes produits préférés et valide ta commande en 2 minutes.</p>
              </li>
              <li>
                <div className="steps-icone">🍽️</div>
                <h4>Déguster</h4>
                <p>On prépare tout avec amour et on te livre chez toi, encore chaud.</p>
              </li>
              <li>
                <div className="steps-icone">💌</div>
                <h4>Partager</h4>
                <p>Partage avec tes proches et tague-nous sur Insta.</p>
              </li>
            </ul>
          </div>
        </section>
        
        <div className="ket-carousel">
          <div className="ket-track">
            {listeDoublee.map((p, i) => (
              <div key={i} className={`ket-card plat-${i % 4}`}>
                <Image src={p.image} alt={p.nom} width={220} height={220} className="ket-image" />
                <h3 className="ket-nom">{p.nom}</h3>
                <p className="ket-prix">{p.prix} F</p>
                <button onClick={() => ajouter(p)} className="ket-btn">Commander +</button>
              </div>
            ))}
          </div>
        </div>

        <div className="ket-dots">
          {plats.map((_, i) => (
            <div key={i} className="ket-dot"></div>
          ))}
        </div>
      </main>

      {panierOuvert && (
        <div className="panier-overlay" onClick={() => setPanierOuvert(false)}>
          <div className="panier-panel" onClick={(e) => e.stopPropagation()}>
            <div className="panier-top">
              <h2>Ton Panier 🛒</h2>
              <button onClick={() => setPanierOuvert(false)} className="panier-close">✕</button>
            </div>

            {panier.length === 0 ? (
              <p className="panier-vide">Ton panier est vide. Ajoute une crêpe !</p>
            ) : (
              <>
                {panier.map((item) => (
                  <div key={item.nom} className="panier-item">
                    <Image src={item.image} alt={item.nom} width={60} height={60} className="panier-item-img" />
                    <div className="panier-item-infos">
                      <p className="panier-item-nom">{item.nom}</p>
                      <p className="panier-item-prix">{item.prix.toLocaleString('fr-FR')} F</p>
                      <div className="panier-qty">
                        <button onClick={() => moins(item.nom)}>-</button>
                        <span>{item.qty}</span>
                        <button onClick={() => plus(item.nom)}>+</button>
                      </div>
                    </div>
                    <b className="panier-item-total">{(item.prix * item.qty).toLocaleString('fr-FR')} f</b>
                  </div>
                ))}
                <div className="panier-total-row">
                  <span>Total :</span>
                  <span className="panier-total-prix">{total.toLocaleString('fr-FR')} f</span>
                </div>

                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ton nom"
                  style={{ width: "100%", padding: "10px", marginTop: "10px", borderRadius: "8px", border: "1px solid #ddd" }}
                />
                <input
                  value={telephone}
                  onChange={(e) => setTelephone(e.target.value)}
                  placeholder="Ton téléphone (ex: 01 52 63 92 97)"
                  style={{ width: "100%", padding: "10px", marginTop: "8px", borderRadius: "8px", border: "1px solid #ddd" }}
                />

                <button onClick={validerCommande} disabled={envoi} className="panier-whatsapp" style={{ marginTop: "12px", width: "100%" }}>
                  {envoi ? "Envoi..." : "Valider la commande"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}