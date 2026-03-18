import React, { useState } from "react";
import axios from "axios";
import { deriveKey } from "../utils/kdf";

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:3001/auth/login", {
        email,
        masterPassword: password,
      });

      // derive la clé AES côté frontend
      const keyHex = await deriveKey(password, res.data.salt);

      setUser({
        userId: res.data.userId,
        key: keyHex,
      });

    } catch (err) {
      alert(err.response?.data?.error || err.message);
    }
  };

  return (
    <div>
      <h2>Login</h2>
      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        placeholder="Master Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}
