import React, { useState } from "react";
import Dashboard from "./Dashboard";
import AddPasswordForm from "./AddPasswordForm";
import Login from "./Login";
import Register from "./Register";
import "./Home.css";

export default function Home({ user, setUser }) {
  const [darkMode, setDarkMode] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [refreshVault, setRefreshVault] = useState(false); // 🔑 Trigger pour Dashboard

  const toggleTheme = () => setDarkMode(!darkMode);
  const toggleVault = () => setVaultOpen(!vaultOpen);

  return (
    <div className={darkMode ? "home dark" : "home light"}>
      <header className="header">
        <h1>SafePass 🗄️</h1>
        <button className="theme-button" onClick={toggleTheme}>
          {darkMode ? "Mode Clair" : "Mode Sombre"}
        </button>
      </header>

      <section
        className={`vault ${vaultOpen ? "open" : "closed"}`}
        onClick={toggleVault}
      >
        <div className="vault-header">
          <h2>Coffre à mots de passe 🔐</h2>
          <span className="vault-arrow">{vaultOpen ? "▲" : "▼"}</span>
        </div>
        <div className="vault-body">
          {user ? (
            <Dashboard user={user} refreshTrigger={refreshVault} />
          ) : (
            <p>Connectez-vous pour voir votre coffre.</p>
          )}
        </div>
      </section>

      {/* Formulaire ajout mot de passe */}
      {user && (
        <section className="add-password">
          <AddPasswordForm
            userId={user.userId}
            userKey={user.key}
            onSuccess={() => setRefreshVault((prev) => !prev)} // 🔄 force Dashboard à refetch
          />
        </section>
      )}

      {/* Si pas connecté, proposer Login / Register */}
      {!user && (
        <section className="auth-section">
          <p>Veuillez vous connecter ou vous inscrire pour gérer vos mots de passe.</p>
          <div className="auth-buttons">
            <button
              className="btn btn-login"
              onClick={() => {
                setShowLogin(true);
                setShowRegister(false);
              }}
            >
              Login
            </button>
            <button
              className="btn btn-register"
              onClick={() => {
                setShowRegister(true);
                setShowLogin(false);
              }}
            >
              Register
            </button>
          </div>

          {showLogin && <Login setUser={setUser} />}
          {showRegister && <Register />}
        </section>
      )}
    </div>
  );
}