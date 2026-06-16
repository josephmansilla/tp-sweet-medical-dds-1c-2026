import { useState } from "react";
import Login from "./features/auth/Login";
import { getStoredUser, removeUser, saveUser } from "./features/auth/authStorage";
import AdminLayout from "./features/layout/AdminLayout";
import "./App.css";

function App() {
  const [user, setUser] = useState(getStoredUser);
  const [currentPage, setCurrentPage] = useState("servicios");

  const handleLogin = (loggedUser) => {
    saveUser(loggedUser);
    setUser(loggedUser);
    setCurrentPage("servicios");
  };

  const handleLogout = () => {
    removeUser();
    setUser(null);
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
      <AdminLayout
          user={user}
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
      />
  );
}

export default App;
