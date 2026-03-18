import React, { useEffect, useState } from "react";
import axios from "axios";
import { decryptPassword } from "./AddPasswordForm";

const siteIcons = {
  GitHub: "🐙",
  Python: "🐍",
  Javascript: "🟨",
  Django: "🟢",
  JavaSpring: "☕",
};

export default function Dashboard({ user, refreshTrigger }) {
  const [passwords, setPasswords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPasswordIds, setShowPasswordIds] = useState({});

  const fetchPasswords = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3001/passwords/list", {
        params: { userId: user.userId },
      });

      const decrypted = await Promise.all(
        res.data.map(async (p) => {
          try {
            const password = await decryptPassword(
              p.encrypted,
              p.iv,
              p.tag,
              user.key
            );
            return { id: p.id, site: p.site, password };
          } catch (err) {
            console.error(`Erreur de décryptage pour ${p.site}:`, err.message);
            return { id: p.id, site: p.site, password: "[ERREUR_DECRYPT]" };
          }
        })
      );

      setPasswords(decrypted);
    } catch (err) {
      console.error("Erreur récupération passwords :", err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔄 relance fetch à chaque ajout (trigger)
  useEffect(() => {
    fetchPasswords();
  }, [refreshTrigger]);

  const toggleShowPassword = (id) => {
    setShowPasswordIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div>
      {loading ? (
        <p>Chargement des mots de passe...</p>
      ) : passwords.length === 0 ? (
        <p>Aucun mot de passe trouvé.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {passwords.map((p) => (
            <li
              key={p.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
                padding: 8,
                borderBottom: "1px solid #ccc",
              }}
            >
              <div>
                <span style={{ marginRight: 8 }}>
                  {siteIcons[p.site] || "🔑"}
                </span>
                <strong>{p.site}</strong>:{" "}
                {showPasswordIds[p.id] ? p.password : "••••••"}
              </div>
              <button
                onClick={() => toggleShowPassword(p.id)}
                style={{
                  marginLeft: 10,
                  cursor: "pointer",
                  border: "none",
                  borderRadius: 4,
                  padding: "2px 8px",
                  backgroundColor: "#007bff",
                  color: "#fff",
                }}
              >
                {showPasswordIds[p.id] ? "Cacher" : "Afficher"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}