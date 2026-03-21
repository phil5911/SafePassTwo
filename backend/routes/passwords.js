const express = require("express");
const db = require("../db/database");

const router = express.Router();

// =========================
// ➕ Ajouter un mot de passe
// =========================
router.post("/add", (req, res) => {
  const { userId, site, encrypted, iv, tag } = req.body;

  console.log("Données reçues :", req.body);

  if (!userId || !site || !encrypted || !iv || !tag) {
    return res.status(400).json({ error: "Missing fields" });
  }

  db.run(
    "INSERT INTO passwords (userId, site, encryptedPassword, iv, tag) VALUES (?, ?, ?, ?, ?)",
    [userId, site, encrypted, iv, tag],
    function (err) {
      if (err) {
        console.error("Erreur DB :", err);
        return res.status(400).json({ error: "Error saving password" });
      }

      res.json({ id: this.lastID, site, encrypted, iv, tag });
    }
  );
});

// =========================
// 📥 Lister les mots de passe
// =========================
router.get("/list", (req, res) => {
  const { userId } = req.query;

  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  db.all(
    "SELECT id, site, encryptedPassword AS encrypted, iv, tag FROM passwords WHERE userId=?",
    [userId],
    (err, rows) => {
      if (err) {
        console.error("Erreur DB :", err);
        return res.status(400).json({ error: "Error fetching passwords" });
      }
      res.json(rows);
    }
  );
});

// =========================
// ❌ Supprimer un mot de passe
// =========================
router.delete("/delete/:id", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }

  db.run(
    "DELETE FROM passwords WHERE id=? AND userId=?",
    [id, userId],
    function (err) {
      if (err) {
        console.error("Erreur DB :", err);
        return res.status(500).json({ error: "Error deleting password" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Password not found" });
      }

      res.json({ message: "Mot de passe supprimé ✅" });
    }
  );
});

// =========================
// ✏️ Modifier un mot de passe
// =========================
router.put("/update/:id", (req, res) => {
  const { id } = req.params;
  const { userId, site, encrypted, iv, tag } = req.body;

  if (!userId || !site || !encrypted || !iv || !tag) {
    return res.status(400).json({ error: "Missing fields" });
  }

  db.run(
    `UPDATE passwords 
     SET site=?, encryptedPassword=?, iv=?, tag=? 
     WHERE id=? AND userId=?`,
    [site, encrypted, iv, tag, id, userId],
    function (err) {
      if (err) {
        console.error("Erreur DB :", err);
        return res.status(500).json({ error: "Error updating password" });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Password not found" });
      }

      res.json({ message: "Mot de passe mis à jour ✅" });
    }
  );
});

module.exports = router;