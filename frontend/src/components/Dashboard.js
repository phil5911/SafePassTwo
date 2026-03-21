import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { decryptPassword } from "./AddPasswordForm";
import { addPassword } from "../utils/AddPassword";
import "./Dashboard.css";

const siteIcons = {
  GitHub: "🐙",
  Python: "🐍",
  Javascript: "🟨",
  Django: "🟢",
  JavaSpring: "☕",
  ReactNative: "📱",
};

export default function Dashboard({ user, refreshTrigger }) {
  const [passwords, setPasswords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPasswordIds, setShowPasswordIds] = useState({});
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null); // { message, type }
  const toastTimeoutRef = useRef(null);

  const [editSite, setEditSite] = useState("");
  const [editPassword, setEditPassword] = useState("");

  // FETCH passwords
  const fetchPasswords = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:3001/passwords/list", {
        params: { userId: user.userId },
      });

      const decrypted = await Promise.all(
        res.data.map(async (p) => {
          const password = await decryptPassword(p.encrypted, p.iv, p.tag, user.key);
          return { id: p.id, site: p.site, password };
        })
      );

      setPasswords(decrypted);
    } catch (err) {
      console.error("Erreur récupération passwords :", err);
      showToast("Erreur récupération mots de passe ⚠️", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasswords();
  }, [refreshTrigger]);

  const toggleShowPassword = (id) => {
    setShowPasswordIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // DELETE password
  const deletePassword = async (id) => {
    if (!window.confirm("Supprimer ce mot de passe ?")) return;

    await axios.delete(`http://localhost:3001/passwords/delete/${id}`, {
      data: { userId: user.userId },
    });

    setPasswords((prev) => prev.filter((p) => p.id !== id));
    showToast("Mot de passe supprimé 🗑", "success");
  };

  // OPEN MODAL
  const openEdit = (p) => {
    setEditing(p.id);
    setEditSite(p.site);
    setEditPassword(p.password);
  };

  // SAVE EDIT
  const saveEdit = async () => {
    try {
      const resp = await addPassword(user.userId, editSite, editPassword, user.key);

      await axios.put(`http://localhost:3001/passwords/update/${editing}`, {
        userId: user.userId,
        site: editSite,
        encrypted: resp.encrypted,
        iv: resp.iv,
        tag: resp.tag,
      });

      setPasswords((prev) =>
        prev.map((p) => (p.id === editing ? { ...p, site: editSite, password: editPassword } : p))
      );

      setEditing(null);
      showToast("Mot de passe modifié ✏️", "success");
    } catch (err) {
      console.error(err);
      showToast("Erreur lors de la modification ⚠️", "error");
    }
  };

  // COPY TO CLIPBOARD
  const copyToClipboard = async (password) => {
    try {
      await navigator.clipboard.writeText(password);
      showToast("Mot de passe copié 📋", "success");
    } catch (err) {
      console.error("Erreur copie :", err);
      showToast("Erreur lors de la copie ⚠️", "error");
    }
  };

  // SHOW TOAST
  const showToast = (message, type = "info") => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);

    setToast({ message, type });

    toastTimeoutRef.current = setTimeout(() => setToast(null), 2000);
  };

  // CLOSE TOAST on click
  const closeToast = () => {
    setToast(null);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
  };

  return (
    <div className="dashboard">
      {loading ? (
        <p>Chargement...</p>
      ) : (
        <div className="grid">
          {passwords.map((p) => (
            <div className="card" key={p.id}>
              <div className="card-left">
                <span className="icon">{siteIcons[p.site] || "🔑"}</span>
                <div>
                  <strong>{p.site}</strong>
                  <div className="password">{showPasswordIds[p.id] ? p.password : "••••••"}</div>
                </div>
              </div>

              <div className="card-actions">
                <button onClick={() => toggleShowPassword(p.id)}>👁</button>
                <button onClick={() => copyToClipboard(p.password)}>📋</button>
                <button onClick={() => openEdit(p)}>✏️</button>
                <button onClick={() => deletePassword(p.id)}>🗑</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODALE */}
      {editing && (
        <div className="modal" onClick={() => setEditing(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Modifier le mot de passe</h3>
            <input value={editSite} onChange={(e) => setEditSite(e.target.value)} placeholder="Site" />
            <input value={editPassword} onChange={(e) => setEditPassword(e.target.value)} placeholder="Mot de passe" />
            <div className="modal-actions">
              <button onClick={saveEdit}>💾 Sauvegarder</button>
              <button onClick={() => setEditing(null)}>❌ Annuler</button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className={`toast toast-${toast.type}`} onClick={closeToast}>
          {toast.message}
        </div>
      )}
    </div>
  );
}