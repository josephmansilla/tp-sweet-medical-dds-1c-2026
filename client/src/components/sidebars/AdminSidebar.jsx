import "./AdminSidebar.css";

const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "servicios", label: "Servicios", icon: "✚" },
    { id: "medicos", label: "Médicos", icon: "👨‍⚕️" },
    { id: "pacientes", label: "Pacientes", icon: "◉" },
    { id: "turnos", label: "Turnos", icon: "▦" },
    { id: "sedes", label: "Sedes", icon: "⌖" },
    { id: "usuarios", label: "Usuarios", icon: "◐" },
    { id: "obrasSociales", label: "Obras sociales", icon: "▣" },
    { id: "planes", label: "Planes", icon: "◎" },
];

const roleLabels = {
    admin: "Administrador",
    recepcionista: "Recepcionista",
    medico: "Médico",
    paciente: "Paciente",
};

const AdminSidebar = ({ currentPage, onNavigate, user, onLogout }) => {
    return (
        <aside className="admin-sidebar">
            <div className="admin-sidebar__brand">
                <div className="admin-sidebar__logo">SM</div>

                <div>
                    <strong>Sweet Medical</strong>
                    <span>Admin panel</span>
                </div>
            </div>

            <nav className="admin-sidebar__nav">
                {navigationItems.map((item) => (
                    <button
                        key={item.id}
                        type="button"
                        className={`admin-sidebar__item ${currentPage === item.id ? "admin-sidebar__item--active" : ""}`}
                        onClick={() => onNavigate(item.id)}
                    >
                        <span>{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>

            <div className="admin-sidebar__user">
                <div className="admin-sidebar__avatar">{user.displayName?.[0] || "U"}</div>

                <div>
                    <strong>{user.displayName}</strong>
                    <span>{roleLabels[user.role] || user.role}</span>
                </div>
            </div>

            <button className="admin-sidebar__logout" type="button" onClick={onLogout}>
                Cerrar sesión
            </button>
        </aside>
    );
};

export default AdminSidebar;