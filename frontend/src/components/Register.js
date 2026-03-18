// frontend/src/Register.jsx
import React, { useState } from "react";
import axios from "axios";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [salt, setSalt] = useState("");

  const handleRegister = async () => {
    try {
      // Utilisation de la variable d'environnement Docker
      const backendUrl = "http://localhost:3001";

      console.log("Backend URL:", backendUrl);

      const res = await axios.post(`${backendUrl}/auth/register`, {
        email,
        masterPassword: password
      });
      setSalt(res.data.salt);
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  return (
    <div>
      <h2>Register</h2>
      <input
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />
      <input
        placeholder="Master Password"
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      <button onClick={handleRegister}>Register</button>
    </div>
  );
}