import React, { useState } from "react";
import Home from "./components/Home";

function App() {
  const [user, setUser] = useState(null);

  return (
    <Home user={user} setUser={setUser} />
  );
}

export default App;