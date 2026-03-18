// frontend/src/utils/crypto.js

console.warn("⚠️ crypto.js LOADED — SHOULD NOT BE USED");

const ALGORITHM = "AES-GCM";

// ❌ BLOQUER l'utilisation de encrypt
export async function encrypt() {
  throw new Error("❌ encrypt() is deprecated. Use addPassword() instead.");
}

// ❌ BLOQUER decrypt aussi (optionnel mais conseillé)
export async function decrypt() {
  throw new Error("❌ decrypt() is deprecated.");
}

// --- Helpers (laissés au cas où, mais inutiles maintenant) ---
function hexToBytes(hex) {
  if (!hex || typeof hex !== "string") {
    throw new Error("Invalid hex input");
  }

  const bytes = new Uint8Array(hex.length / 2);

  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }

  return bytes;
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}