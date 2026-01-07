import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("login"); // 'login' or 'register'

  useEffect(() => {
    const token = localStorage.getItem("token");
    setLoggedIn(!!token);
    setLoading(false);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    setLoggedIn(false);
    setView("login");
  };

  if (loading) return null; // Or a spinner

  if (loggedIn) {
    return <Dashboard onLogout={handleLogout} />;
  }

  return view === "login" ? (
    <Login
      onLogin={() => setLoggedIn(true)}
      onSwitchToRegister={() => setView("register")}
    />
  ) : (
    <Register onSwitchToLogin={() => setView("login")} />
  );
}

export default App;
