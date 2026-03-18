// utils/AddPassword.js
export function uint8ArrayToBase64(bytes) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, chunk);
  }
  return btoa(binary);
}

export async function addPassword(userId, site, password, userKey) {
  const encoder = new TextEncoder();

  // 1️⃣ dériver la clé depuis le userKey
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
    ["encrypt"]
  );

  // 2️⃣ créer un IV aléatoire
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // 3️⃣ chiffrer le mot de passe complet
  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(password)
  );

  const encryptedBytes = new Uint8Array(encryptedBuffer);

  // 4️⃣ séparer ciphertext et tag
  const tagLength = 16;
  const tagBytes = encryptedBytes.slice(-tagLength);
  const cipherBytes = encryptedBytes.slice(0, -tagLength);

  // 5️⃣ convertir en Base64
  const encryptedB64 = uint8ArrayToBase64(cipherBytes);
  const ivB64 = uint8ArrayToBase64(iv);
  const tagB64 = uint8ArrayToBase64(tagBytes);

  // 6️⃣ envoyer au backend
  const res = await fetch("http://localhost:3001/passwords/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      userId,
      site,
      encrypted: encryptedB64,
      iv: ivB64,
      tag: tagB64
    })
  });

  if (!res.ok) throw new Error(await res.text());
  return res.json(); // { encrypted, iv, tag }
}