import { useState } from "react";
import { addPassword } from "../utils/AddPassword";

// conversion Base64 -> Uint8Array
function base64ToUint8Array(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// fonction de décryptage AES-GCM côté frontend
export async function decryptPassword(encryptedB64, ivB64, tagB64, userKey) {
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(userKey),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: encoder.encode("safe-pass-salt"),
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"]
  );

  const ciphertext = base64ToUint8Array(encryptedB64);
  const iv = base64ToUint8Array(ivB64);
  const tag = base64ToUint8Array(tagB64);

  const fullBuffer = new Uint8Array([...ciphertext, ...tag]);
  const decryptedBuffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, fullBuffer);

  return decoder.decode(decryptedBuffer);
}

export default function AddPasswordForm({ userId, userKey, onSuccess }) {
  const [site, setSite] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resp = await addPassword(userId, site, password, userKey);
      const plain = await decryptPassword(resp.encrypted, resp.iv, resp.tag, userKey);

      console.log("Mot de passe décrypté :", plain);
      setMessage(`Mot de passe ajouté pour ${site} ✅`);
      setSite("");
      setPassword("");

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error(err);
      setMessage(`Erreur : ${err.message}`);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "20px auto" }}>
      <h2>Ajouter un mot de passe</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 10 }}>
          <label>Site</label>
          <input value={site} onChange={(e) => setSite(e.target.value)} required />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label>Mot de passe</label>
          <input value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit">Ajouter</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}