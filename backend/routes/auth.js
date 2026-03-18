const express = require("express");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const db = require("../db/database");

const router = express.Router();

const ITERATIONS = 100000;
const KEYLEN = 32;
const DIGEST = "sha256";
const ALGORITHM = "aes-256-cbc";

// Dérive la clé AES depuis le mot de passe + salt
function deriveKey(password, salt) {
  return crypto.pbkdf2Sync(password, salt, ITERATIONS, KEYLEN, DIGEST);
}

// Chiffrement AES
function encryptAES(text, key) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, "utf8", "hex");
  encrypted += cipher.final("hex");
  return { iv: iv.toString("hex"), data: encrypted };
}

// Déchiffrement AES
function decryptAES(encrypted, key) {
  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(encrypted.iv, "hex"));
  let decrypted = decipher.update(encrypted.data, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

// REGISTER
router.post("/register", async (req, res) => {
  const { email, masterPassword } = req.body;
  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = await bcrypt.hash(masterPassword, 10);

  const key = deriveKey(masterPassword, salt);
  const encryptedMasterPassword = encryptAES(masterPassword, key);

  db.run(
    "INSERT INTO users (email, passwordHash, salt, encryptedPassword) VALUES (?, ?, ?, ?)",
    [email, passwordHash, salt, JSON.stringify(encryptedMasterPassword)],
    function (err) {
      if (err) {
        console.error("SQL ERROR:", err);
        return res.status(400).json({ error: err.message });
      }
      res.json({ message: "User created", salt });
    }
  );
});

// LOGIN
router.post("/login", async (req, res) => {
  const { email, masterPassword } = req.body;

  db.get("SELECT * FROM users WHERE email=?", [email], async (err, user) => {
    if (!user) return res.status(404).json({ error: "User not found" });

    const valid = await bcrypt.compare(masterPassword, user.passwordHash);
    if (!valid) return res.status(401).json({ error: "Invalid password" });

    const key = deriveKey(masterPassword, user.salt);
    const decryptedPassword = decryptAES(JSON.parse(user.encryptedPassword), key);

    // 👉 LIGNE MANQUANTE AJOUTÉE ICI
    res.json({
      message: "Login successful",
      userId: user.id,
      decryptedPassword,
      salt: user.salt
    });
  });
});

module.exports = router;
