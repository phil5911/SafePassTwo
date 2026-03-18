import axios from "axios";
import { webcrypto as crypto } from "crypto";

// Base64 utils compatibles Node
function arrayBufferToBase64(buffer) {
  return Buffer.from(buffer).toString("base64");
}

function base64ToArrayBuffer(base64) {
  return Buffer.from(base64, "base64");
}

// Derive AES-GCM key
async function deriveKey(userKey) {
  const encoder = new TextEncoder();

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(userKey),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: encoder.encode("safe-pass-salt"),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

// Encrypt password
async function addPassword(userId, site, plainPassword, userKey) {

  const encoder = new TextEncoder();
  const key = await deriveKey(userKey);

  const iv = crypto.getRandomValues(new Uint8Array(12));

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(plainPassword)
  );

  const encryptedBytes = new Uint8Array(encryptedBuffer);

  // tag = derniers 16 bytes (AES-GCM)
  const tagBytes = encryptedBytes.slice(encryptedBytes.length - 16);

  const encrypted = arrayBufferToBase64(encryptedBytes);
  const ivBase64 = arrayBufferToBase64(iv);
  const tag = arrayBufferToBase64(tagBytes);

  const response = await axios.post("http://localhost:3000/passwords/add", {
    userId,
    site,
    encrypted,
    iv: ivBase64,
    tag
  });

  return response.data;
}

// Decrypt password
async function decryptPassword(encryptedBase64, ivBase64, userKey) {

  const key = await deriveKey(userKey);

  const encryptedBuffer = base64ToArrayBuffer(encryptedBase64);
  const iv = base64ToArrayBuffer(ivBase64);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    encryptedBuffer
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

// List passwords
async function listPasswords(userId, userKey) {

  const response = await axios.get(
    `http://localhost:3000/passwords/list?userId=${userId}`
  );

  const passwords = response.data;

  const results = [];

  for (const p of passwords) {
    try {

      const decrypted = await decryptPassword(
        p.encrypted,
        p.iv,
        userKey
      );

      results.push({
        site: p.site,
        password: decrypted
      });

    } catch (err) {

      console.error("Erreur déchiffrement:", err.message);

      results.push({
        site: p.site,
        password: null
      });

    }
  }

  return results;
}

// MAIN
(async () => {

  const userId = "user1";
  const userKey = "maCleUtilisateur";

  const addResp = await addPassword(userId, "GitHub", "1234", userKey);
  console.log("Ajout :", addResp);

  const passwords = await listPasswords(userId, userKey);
  console.log("Mots de passe déchiffrés :", passwords);

})();