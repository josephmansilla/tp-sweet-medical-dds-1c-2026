import { IconCalendar, IconHistorial, IconLogout, IconSearch, IconShield } from "../../icons/IconsPaciente";
import "./PacienteSidebar.css";

const NAV_ITEMS = [
    { key: "turnos", label: "Mis turnos", icon: <IconCalendar /> },
    { key: "buscar", label: "Reservar turno", icon: <IconSearch /> },
    { key: "directorio", label: "Directorio", icon: <IconHistorial /> },
];

const PacienteSidebar = ({ currentPage, onNavigate, user, onLogout }) => (
    <aside className="patient-sidebar">
        <div className="patient-sidebar__brand">
          <img
              src="/logo192.png"
              alt="Logo Sweet Medical"
              className="admin-sidebar__logo"
              style={{ width: '40px', height: '40px', objectFit: 'contain' }}
          />
            <span>Sweet Medical</span>
        </div>

        <div className="patient-sidebar__user">
            <div className="patient-sidebar__avatar">
                {(user?.displayName || user?.username || "U").charAt(0).toUpperCase()}
            </div>
            <div>
                <p className="patient-sidebar__user-name">{user?.displayName || user?.username}</p>
                <p className="patient-sidebar__user-role">Paciente</p>
            </div>
        </div>

        <nav className="patient-sidebar__nav">
            {NAV_ITEMS.map((item) => (
                <button
                    key={item.key}
                    className={`patient-sidebar__nav-item${currentPage === item.key ? " patient-sidebar__nav-item--active" : ""}`}
                    onClick={() => onNavigate(item.key)}
                >
                    {item.icon}
                    <span>{item.label}</span>
                </button>
            ))}
        </nav>

        <button className="patient-sidebar__logout" onClick={onLogout}>
            <IconLogout />
            <span>Cerrar sesión</span>
        </button>
    </aside>
);

export default PacienteSidebar;