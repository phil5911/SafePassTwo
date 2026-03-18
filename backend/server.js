require("dotenv").config();
const express = require("express");
const cors = require("cors"); 
const authRoutes = require("./routes/auth");
const passwordRoutes = require("./routes/passwords");
require("./db/database");

const app = express();

app.use(cors()); 
app.use(express.json());

app.use((req, res, next) => {
  console.log("Requête reçue :", req.method, req.url);
  next();
});

app.use("/auth", authRoutes);
app.use("/passwords", passwordRoutes);

// Endpoint de test
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`SafePass server running on port ${PORT}`);
});
