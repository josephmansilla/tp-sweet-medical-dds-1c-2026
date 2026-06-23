import { useState } from "react";
import Login from "./features/auth/Login";
import { getStoredUser, removeAuth, saveAuth } from "./features/auth/authStorage";
import AdminLayout from "./features/layout/admin/AdminLayout";
import PatientLayout from "./features/layout/paciente/PatientLayout";
import MedicoLayout from "./features/layout/medico/MedicoLayout";
import "./App.css";

function App() {
  const layouts = {
    admin: AdminLayout,
    paciente: PatientLayout,
    medico: MedicoLayout,
  };

  const [user, setUser] = useState(getStoredUser);
  const [currentPage, setCurrentPage] = useState(() => (getStoredUser()?.rol === "paciente" ? "turnos" : "servicios"));

  const handleLogin = (data) => {
    const { user: loggedUser, token } = data;
    saveAuth(loggedUser, token);
    setUser(loggedUser);
    setCurrentPage(loggedUser.rol === "paciente" ? "turnos" : "servicios");
  };

  const handleLogout = () => {
    removeAuth();
    setUser(null);
  };

  const handleNavigate = (page) => {
    setCurrentPage(page);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const Layout = layouts[user.rol];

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
