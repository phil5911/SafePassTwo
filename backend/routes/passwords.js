const express = require("express");
const db = require("../db/database");

const router = express.Router();

// Ajouter un mot de passe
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
      res.json({ encrypted, iv, tag });
    }
  );
});

// Lister les mots de passe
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

module.exports = router;
