import { useState } from "react";
import "./PatientLayout.css";

// ─── Icons ────────────────────────────────────────────────────────────────────
const IconCalendar = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);
const IconSearch = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
);
const IconHistorial = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-4.95" />
    </svg>
);
const IconLogout = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
);
const IconClock = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
);
const IconMapPin = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
);
const IconUser = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
);
const IconChevronRight = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6" />
    </svg>
);
const IconStethoscope = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" /><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" /><circle cx="20" cy="10" r="2" />
    </svg>
);
const IconBuilding = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
);
const IconActivity = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
);

// ─── Mock data ────────────────────────────────────────────────────────────────
const TURNOS_PROXIMOS = [
    { id: 1, medico: "Dra. Laura Fernández", especialidad: "Cardiología", fecha: "Jueves 19 jun", hora: "10:30", sede: "Sede Palermo", estado: "confirmado" },
    { id: 2, medico: "Dr. Marcos Ibáñez", especialidad: "Clínica Médica", fecha: "Lunes 23 jun", hora: "09:00", sede: "Sede Belgrano", estado: "confirmado" },
];

const TURNOS_HISTORIAL = [
    { id: 3, medico: "Dra. Laura Fernández", especialidad: "Cardiología", fecha: "Jue 20 mar", hora: "10:30", sede: "Sede Palermo", estado: "realizado" },
    { id: 4, medico: "Dr. Tomás Ruiz", especialidad: "Dermatología", fecha: "Mar 4 feb", hora: "15:00", sede: "Sede Centro", estado: "realizado" },
    { id: 5, medico: "Dra. Sofía Morales", especialidad: "Nutrición", fecha: "Mié 8 ene", hora: "11:00", sede: "Sede Belgrano", estado: "cancelado" },
];

const DISPONIBILIDAD = [
    { id: 1, medico: "Dra. Laura Fernández", especialidad: "Cardiología", fecha: "Vie 20 jun", hora: "14:00", sede: "Sede Palermo" },
    { id: 2, medico: "Dr. Ariel Soto", especialidad: "Traumatología", fecha: "Vie 20 jun", hora: "16:30", sede: "Sede Centro" },
    { id: 3, medico: "Dra. Camila Torres", especialidad: "Ginecología", fecha: "Lun 23 jun", hora: "08:30", sede: "Sede Belgrano" },
    { id: 4, medico: "Dr. Tomás Ruiz", especialidad: "Dermatología", fecha: "Lun 23 jun", hora: "17:00", sede: "Sede Centro" },
    { id: 5, medico: "Dra. Sofía Morales", especialidad: "Nutrición", fecha: "Mar 24 jun", hora: "10:00", sede: "Sede Palermo" },
    { id: 6, medico: "Dr. Marcos Ibáñez", especialidad: "Clínica Médica", fecha: "Mié 25 jun", hora: "09:30", sede: "Sede Belgrano" },
];

const MEDICOS = [
    { id: 1, nombre: "Dra. Laura Fernández", especialidad: "Cardiología", sedes: ["Palermo", "Belgrano"], rating: 4.9 },
    { id: 2, nombre: "Dr. Ariel Soto", especialidad: "Traumatología", sedes: ["Centro"], rating: 4.7 },
    { id: 3, nombre: "Dra. Camila Torres", especialidad: "Ginecología", sedes: ["Belgrano", "Palermo"], rating: 4.8 },
    { id: 4, nombre: "Dr. Tomás Ruiz", especialidad: "Dermatología", sedes: ["Centro", "Belgrano"], rating: 4.6 },
];

const SEDES = [
    { id: 1, nombre: "Sede Palermo", direccion: "Av. Santa Fe 3421", telefono: "(011) 4822-1100", servicios: 12 },
    { id: 2, nombre: "Sede Belgrano", direccion: "Cabildo 2150", telefono: "(011) 4783-2200", servicios: 9 },
    { id: 3, nombre: "Sede Centro", direccion: "Corrientes 1240", telefono: "(011) 4372-3300", servicios: 15 },
];

const SERVICIOS = [
    { id: 1, nombre: "Cardiología", descripcion: "Diagnóstico y tratamiento de enfermedades del corazón", medicos: 4 },
    { id: 2, nombre: "Traumatología", descripcion: "Lesiones del sistema musculoesquelético", medicos: 3 },
    { id: 3, nombre: "Ginecología", descripcion: "Salud reproductiva femenina", medicos: 5 },
    { id: 4, nombre: "Dermatología", descripcion: "Enfermedades de la piel, cabello y uñas", medicos: 3 },
    { id: 5, nombre: "Clínica Médica", descripcion: "Medicina general para adultos", medicos: 6 },
    { id: 6, nombre: "Nutrición", descripcion: "Planes alimentarios y seguimiento nutricional", medicos: 4 },
];

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { key: "turnos",     label: "Mis turnos",      icon: <IconCalendar /> },
    { key: "buscar",     label: "Reservar turno",   icon: <IconSearch /> },
    { key: "directorio", label: "Médicos y sedes",  icon: <IconHistorial /> },
];

const PatientSidebar = ({ currentPage, onNavigate, user, onLogout }) => (
    <aside className="patient-sidebar">
        <div className="patient-sidebar__brand">
            <div className="patient-sidebar__logo">SM</div>
            <span>Sweet Medical</span>
        </div>

        <div className="patient-sidebar__user">
            <div className="patient-sidebar__avatar">
                {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
                <p className="patient-sidebar__user-name">{user.displayName}</p>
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

// ─── Badge de estado ──────────────────────────────────────────────────────────
const BadgeEstado = ({ estado }) => (
    <span className={`badge badge--${estado}`}>
        {estado === "confirmado" ? "Confirmado" : estado === "realizado" ? "Realizado" : "Cancelado"}
    </span>
);

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = ({ icon, title, subtitle }) => (
    <div className="empty-state">
        {icon}
        <p>{title}</p>
        {subtitle && <span>{subtitle}</span>}
    </div>
);

// ─── Turno card ───────────────────────────────────────────────────────────────
const TurnoCard = ({ turno, proximos, onCancelar }) => (
    <div className={`turno-card${proximos ? " turno-card--proximos" : ""}`}>
        <div className="turno-card__header">
            <div className="turno-card__avatar">{turno.medico.split(" ").pop().charAt(0)}</div>
            <div className="turno-card__info">
                <p className="turno-card__medico">{turno.medico}</p>
                <p className="turno-card__especialidad">{turno.especialidad}</p>
            </div>
            <BadgeEstado estado={turno.estado} />
        </div>
        <div className="turno-card__meta">
            <span><IconClock /> {turno.fecha} · {turno.hora}</span>
            <span><IconMapPin /> {turno.sede}</span>
        </div>
        {proximos && turno.estado === "confirmado" && (
            <div className="turno-card__actions">
                <button className="btn-ghost btn-ghost--danger" onClick={() => onCancelar?.(turno)}>Cancelar</button>
                <button className="btn-ghost">Ver detalles</button>
            </div>
        )}
    </div>
);

// ─── Mis Turnos ───────────────────────────────────────────────────────────────
const MisTurnos = () => (
    <div className="patient-section">
        <div className="patient-section__header">
            <div>
                <p className="eyebrow">Mi agenda</p>
                <h2>Mis turnos</h2>
            </div>
        </div>

        <div className="turnos-group">
            <h3 className="turnos-group__title">Próximos</h3>
            {TURNOS_PROXIMOS.length === 0 ? (
                <EmptyState
                    icon={<IconCalendar />}
                    title="No tenés turnos próximos."
                    subtitle='Reservá uno desde "Reservar turno".'
                />
            ) : (
                <div className="turnos-list">
                    {TURNOS_PROXIMOS.map((t) => <TurnoCard key={t.id} turno={t} proximos />)}
                </div>
            )}
        </div>

        <div className="turnos-group">
            <h3 className="turnos-group__title">Historial</h3>
            <div className="turnos-list">
                {TURNOS_HISTORIAL.map((t) => <TurnoCard key={t.id} turno={t} />)}
            </div>
        </div>
    </div>
);

// ─── Buscar Turno ─────────────────────────────────────────────────────────────
const BuscarTurno = () => {
    const [query, setQuery]         = useState("");
    const [reservado, setReservado] = useState(null);

    const filtered = DISPONIBILIDAD.filter(
        (t) =>
            t.medico.toLowerCase().includes(query.toLowerCase()) ||
            t.especialidad.toLowerCase().includes(query.toLowerCase()) ||
            t.sede.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div className="patient-section">
            <div className="patient-section__header">
                <div>
                    <p className="eyebrow">Agenda</p>
                    <h2>Reservar turno</h2>
                </div>
            </div>

            {reservado && (
                <div className="success-banner">
                    <strong>¡Turno reservado!</strong>
                    <span>Tu turno con {reservado.medico} el {reservado.fecha} a las {reservado.hora} fue confirmado.</span>
                    <button onClick={() => setReservado(null)}>✕</button>
                </div>
            )}

            <div className="search-bar">
                <IconSearch />
                <input
                    type="text"
                    placeholder="Buscar por médico, especialidad o sede..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            <div className="disponibilidad-grid">
                {filtered.length === 0 ? (
                    <EmptyState
                        icon={<IconSearch />}
                        title={`Sin resultados para "${query}".`}
                        subtitle="Probá con otra especialidad o médico."
                    />
                ) : (
                    filtered.map((t) => (
                        <div key={t.id} className="disponibilidad-card">
                            <div className="disponibilidad-card__top">
                                <div className="turno-card__avatar">{t.medico.split(" ").pop().charAt(0)}</div>
                                <div>
                                    <p className="turno-card__medico">{t.medico}</p>
                                    <p className="turno-card__especialidad">{t.especialidad}</p>
                                </div>
                            </div>
                            <div className="turno-card__meta">
                                <span><IconClock /> {t.fecha} · {t.hora}</span>
                                <span><IconMapPin /> {t.sede}</span>
                            </div>
                            <button className="primary-button" onClick={() => setReservado(t)}>
                                Reservar
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

// ─── Directorio ───────────────────────────────────────────────────────────────
const DIR_TABS = [
    { key: "medicos",   label: "Médicos",   icon: <IconUser /> },
    { key: "sedes",     label: "Sedes",     icon: <IconBuilding /> },
    { key: "servicios", label: "Servicios", icon: <IconActivity /> },
];

const Directorio = () => {
    const [tab, setTab]     = useState("medicos");
    const [query, setQuery] = useState("");

    const medicosFiltrados = MEDICOS.filter(
        (m) =>
            m.nombre.toLowerCase().includes(query.toLowerCase()) ||
            m.especialidad.toLowerCase().includes(query.toLowerCase())
    );
    const sedesFiltradas = SEDES.filter(
        (s) =>
            s.nombre.toLowerCase().includes(query.toLowerCase()) ||
            s.direccion.toLowerCase().includes(query.toLowerCase())
    );
    const serviciosFiltrados = SERVICIOS.filter(
        (s) =>
            s.nombre.toLowerCase().includes(query.toLowerCase()) ||
            s.descripcion.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div className="patient-section">
            <div className="patient-section__header">
                <div>
                    <p className="eyebrow">Explorar</p>
                    <h2>Médicos y sedes</h2>
                </div>
            </div>

            <div className="search-bar">
                <IconSearch />
                <input
                    type="text"
                    placeholder={`Buscar ${tab}...`}
                    value={query}
                    onChange={(e) => { setQuery(e.target.value); }}
                />
            </div>

            <div className="dir-tabs">
                {DIR_TABS.map((t) => (
                    <button
                        key={t.key}
                        className={`dir-tab${tab === t.key ? " dir-tab--active" : ""}`}
                        onClick={() => { setTab(t.key); setQuery(""); }}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {tab === "medicos" && (
                <div className="dir-grid">
                    {medicosFiltrados.map((m) => (
                        <div key={m.id} className="dir-card">
                            <div className="dir-card__avatar">{m.nombre.split(" ").pop().charAt(0)}</div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{m.nombre}</p>
                                <p className="dir-card__sub">{m.especialidad}</p>
                                <p className="dir-card__meta">{m.sedes.map((s) => `Sede ${s}`).join(" · ")}</p>
                            </div>
                            <div className="dir-card__rating">★ {m.rating}</div>
                            <button className="dir-card__cta"><IconChevronRight /></button>
                        </div>
                    ))}
                </div>
            )}

            {tab === "sedes" && (
                <div className="dir-grid">
                    {sedesFiltradas.map((s) => (
                        <div key={s.id} className="dir-card">
                            <div className="dir-card__avatar dir-card__avatar--building"><IconBuilding /></div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{s.nombre}</p>
                                <p className="dir-card__sub">{s.direccion}</p>
                                <p className="dir-card__meta">{s.servicios} servicios · {s.telefono}</p>
                            </div>
                            <button className="dir-card__cta"><IconChevronRight /></button>
                        </div>
                    ))}
                </div>
            )}

            {tab === "servicios" && (
                <div className="dir-grid">
                    {serviciosFiltrados.map((s) => (
                        <div key={s.id} className="dir-card">
                            <div className="dir-card__avatar dir-card__avatar--service"><IconStethoscope /></div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{s.nombre}</p>
                                <p className="dir-card__sub">{s.descripcion}</p>
                                <p className="dir-card__meta">{s.medicos} médicos disponibles</p>
                            </div>
                            <button className="dir-card__cta"><IconChevronRight /></button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// ─── Layout principal ─────────────────────────────────────────────────────────
const PatientLayout = ({ user, onLogout, currentPage, onNavigate }) => {
    const renderPage = () => {
        if (currentPage === "buscar")     return <BuscarTurno />;
        if (currentPage === "directorio") return <Directorio />;
        return <MisTurnos />;
    };

    return (
        <div className="patient-layout">
            <PatientSidebar
                currentPage={currentPage}
                onNavigate={onNavigate}
                user={user}
                onLogout={onLogout}
            />
            <main className="patient-layout__main">{renderPage()}</main>
        </div>
    );
};

export default PatientLayout;
