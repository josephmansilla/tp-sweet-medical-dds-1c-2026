import { useState } from "react";
import Login from "./features/auth/Login";
import { getStoredUser, removeUser, saveUser } from "./features/auth/authStorage";
import AdminLayout from "./features/layout/AdminLayout";
import PatientLayout from "./features/layout/PatientLayout";
import "./App.css";

function App() {
  const [user, setUser] = useState(getStoredUser);
  const [currentPage, setCurrentPage] = useState(() => (getStoredUser()?.role === "paciente" ? "turnos" : "servicios"));

  const handleLogin = (loggedUser) => {
    saveUser(loggedUser);
    setUser(loggedUser);
    setCurrentPage(loggedUser.role === "paciente" ? "turnos" : "servicios");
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

  const Layout = user.role === "paciente" ? PatientLayout : AdminLayout;

  return (
      <Layout
          user={user}
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
      />
  );
}

export default App;
