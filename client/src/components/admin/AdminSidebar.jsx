import "./AdminSidebar.css";

const navigationItems = [
    { id: "dashboard", label: "Dashboard", icon: "⌂" },
    { id: "doctors", label: "Médicos", icon: "👨‍⚕️" },
    { id: "patients", label: "Pacientes", icon: "◉" },
    { id: "appointments", label: "Turnos", icon: "▦" },
    { id: "servicios", label: "Servicios", icon: "✚" },
    { id: "locations", label: "Sedes", icon: "⌖" },
    { id: "users", label: "Usuarios", icon: "◐" },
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