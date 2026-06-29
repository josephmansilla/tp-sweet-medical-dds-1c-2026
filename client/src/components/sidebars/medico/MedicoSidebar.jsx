import { IconCalendar, IconClock, IconLogout, IconStethoscope } from "../../icons/IconsMedico";
import "./MedicoSidebar.css";

const NAV_ITEMS = [
    { key: "turnos", label: "Mis turnos", icon: <IconCalendar /> },
    { key: "disponibilidad", label: "Disponibilidad", icon: <IconClock /> },
    { key: "servicios", label: "Servicios", icon: <IconStethoscope /> },
];

const MedicoSidebar = ({ currentPage, onNavigate, user, onLogout }) => (
    <aside className="medico-sidebar">
        <div className="medico-sidebar__brand">
          <img
              src="/logo192.png"
              alt="Logo Sweet Medical"
              className="admin-sidebar__logo"
              style={{ width: '40px', height: '40px', objectFit: 'contain' }}
          />
            <span>Sweet Medical</span>
        </div>

        <div className="medico-sidebar__user">
            <div className="medico-sidebar__avatar">
                {(user?.displayName || user?.username || "U").charAt(0).toUpperCase()}
            </div>
            <div>
                <p className="medico-sidebar__user-name">{user?.displayName || user?.username}</p>
                <p className="medico-sidebar__user-role">Médico</p>
            </div>
        </div>

        <nav className="medico-sidebar__nav">
            {NAV_ITEMS.map((item) => (
                <button
                    key={item.key}
                    className={`medico-sidebar__nav-item${currentPage === item.key ? " medico-sidebar__nav-item--active" : ""}`}
                    onClick={() => onNavigate(item.key)}
                >
                    {item.icon}
                    <span>{item.label}</span>
                </button>
            ))}
        </nav>

        <button className="medico-sidebar__logout" onClick={onLogout}>
            <IconLogout />
            <span>Cerrar sesión</span>
        </button>
    </aside>
);

export default MedicoSidebar;