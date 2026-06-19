import { useState } from "react";
import "./MedicoLayout.css";

// ─── Icons ────────────────────────────────────────────────────────────────────
const IconCalendar = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
);
const IconClock = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
);
const IconLogout = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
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
const IconPlus = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
);
const IconEdit = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
);
const IconTrash = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
);
const IconCheck = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
    </svg>
);
const IconX = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
);
const IconChevronRight = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6" />
    </svg>
);

// ─── Mock data ────────────────────────────────────────────────────────────────
const DIAS_SEMANA = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

const SEDES_MOCK = ["Sede Palermo", "Sede Belgrano", "Sede Centro"];

const DISPONIBILIDADES_MOCK = [
    { id: 1, diaSemana: "Lunes",     horaDesde: "08:00", horaHasta: "12:00", sede: "Sede Palermo" },
    { id: 2, diaSemana: "Miércoles", horaDesde: "14:00", horaHasta: "18:00", sede: "Sede Belgrano" },
    { id: 3, diaSemana: "Viernes",   horaDesde: "09:00", horaHasta: "13:00", sede: "Sede Centro" },
];

const TURNOS_MOCK = [
    { id: 1,  fechaHora: "2026-06-19T10:00", estado: "confirmado", paciente: "Ana García",    sede: "Sede Palermo",  duracion: 30, costo: 5000 },
    { id: 2,  fechaHora: "2026-06-19T10:30", estado: "confirmado", paciente: "Carlos López",  sede: "Sede Palermo",  duracion: 30, costo: 5000 },
    { id: 3,  fechaHora: "2026-06-19T11:00", estado: "disponible", paciente: null,            sede: "Sede Palermo",  duracion: 30, costo: 5000 },
    { id: 4,  fechaHora: "2026-06-21T14:00", estado: "confirmado", paciente: "Marta Ruiz",    sede: "Sede Belgrano", duracion: 30, costo: 5000 },
    { id: 5,  fechaHora: "2026-06-21T14:30", estado: "disponible", paciente: null,            sede: "Sede Belgrano", duracion: 30, costo: 5000 },
    { id: 6,  fechaHora: "2026-06-23T09:00", estado: "confirmado", paciente: "Pedro Sosa",    sede: "Sede Centro",   duracion: 30, costo: 5000 },
    { id: 7,  fechaHora: "2026-06-10T10:00", estado: "realizado",  paciente: "Ana García",    sede: "Sede Palermo",  duracion: 30, costo: 5000 },
    { id: 8,  fechaHora: "2026-06-05T11:00", estado: "cancelado",  paciente: "Luis Herrera",  sede: "Sede Palermo",  duracion: 30, costo: 5000 },
    { id: 9,  fechaHora: "2026-06-12T14:00", estado: "realizado",  paciente: "Marta Ruiz",    sede: "Sede Belgrano", duracion: 30, costo: 5000 },
    { id: 10, fechaHora: "2026-06-15T09:00", estado: "realizado",  paciente: "Carlos López",  sede: "Sede Centro",   duracion: 30, costo: 5000 },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatFechaHora = (value) => {
    const date = new Date(value);
    return date.toLocaleString("es-AR", {
        weekday: "short", day: "numeric", month: "short",
        hour: "2-digit", minute: "2-digit",
    });
};

const formatFecha = (value) => {
    const date = new Date(value);
    return date.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short" });
};

const formatHora = (value) => {
    const date = new Date(value);
    return date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
};

const esProximo = (turno) =>
    new Date(turno.fechaHora) > new Date() && turno.estado !== "cancelado" && turno.estado !== "realizado";

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
    { key: "turnos",         label: "Mis turnos",       icon: <IconCalendar /> },
    { key: "disponibilidad", label: "Disponibilidad",   icon: <IconClock /> },
];

const MedicoSidebar = ({ currentPage, onNavigate, user, onLogout }) => (
    <aside className="medico-sidebar">
        <div className="medico-sidebar__brand">
            <div className="medico-sidebar__logo">SM</div>
            <span>Sweet Medical</span>
        </div>

        <div className="medico-sidebar__user">
            <div className="medico-sidebar__avatar">
                {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
                <p className="medico-sidebar__user-name">{user.displayName}</p>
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

// ─── Badge estado ─────────────────────────────────────────────────────────────
const BadgeEstado = ({ estado }) => {
    const map = {
        confirmado: "confirmado",
        disponible: "disponible",
        realizado:  "realizado",
        cancelado:  "cancelado",
    };
    const label = { confirmado: "Confirmado", disponible: "Disponible", realizado: "Realizado", cancelado: "Cancelado" };
    return <span className={`badge badge--${map[estado] ?? "disponible"}`}>{label[estado] ?? estado}</span>;
};

// ─── Empty state ──────────────────────────────────────────────────────────────
const EmptyState = ({ icon, title, subtitle }) => (
    <div className="empty-state">
        {icon}
        <p>{title}</p>
        {subtitle && <span>{subtitle}</span>}
    </div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => (
    <div className="modal-backdrop" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
                <h3>{title}</h3>
                <button className="modal__close" onClick={onClose}><IconX /></button>
            </div>
            <div className="modal__body">{children}</div>
        </div>
    </div>
);

// ─── Mis Turnos ───────────────────────────────────────────────────────────────
const ESTADOS_POSIBLES = ["confirmado", "disponible", "realizado", "cancelado"];

const MisTurnos = () => {
    const [turnos, setTurnos]           = useState(TURNOS_MOCK);
    const [editando, setEditando]       = useState(null);   // turno siendo editado
    const [formEdit, setFormEdit]       = useState({});
    const [viendoPaciente, setViendoPaciente] = useState(null);

    const proximos  = turnos.filter(esProximo);
    const historial = turnos.filter((t) => !esProximo(t));

    const abrirEdicion = (turno) => {
        setEditando(turno);
        setFormEdit({
            fechaHora: turno.fechaHora,
            estado:    turno.estado,
        });
    };

    const guardarEdicion = () => {
        setTurnos((prev) =>
            prev.map((t) => t.id === editando.id ? { ...t, ...formEdit } : t)
        );
        setEditando(null);
    };

    const cambiarEstado = (turno, nuevoEstado) => {
        setTurnos((prev) =>
            prev.map((t) => t.id === turno.id ? { ...t, estado: nuevoEstado } : t)
        );
    };

    const TurnoCard = ({ turno, acciones = false }) => (
        <div className={`turno-card${acciones ? " turno-card--activo" : ""}`}>
            <div className="turno-card__header">
                <div className="turno-card__avatar">
                    {turno.paciente ? turno.paciente.charAt(0) : "–"}
                </div>
                <div className="turno-card__info">
                    <p className="turno-card__medico">
                        {turno.paciente ?? <span className="turno-card__sin-paciente">Sin paciente asignado</span>}
                    </p>
                    <p className="turno-card__especialidad">
                        <IconMapPin /> {turno.sede}
                    </p>
                </div>
                <BadgeEstado estado={turno.estado} />
            </div>

            <div className="turno-card__meta">
                <span><IconClock style={{ width: 16, height: 16 }} /> {formatFechaHora(turno.fechaHora)}</span>
                <span><IconUser /> {turno.duracion} min · ${turno.costo.toLocaleString("es-AR")}</span>
            </div>

            {acciones && (
                <div className="turno-card__actions">
                    {turno.paciente && (
                        <button
                            className="btn-ghost btn-ghost--patient"
                            onClick={() => setViendoPaciente(turno.paciente)}
                        >
                            <IconUser /> Ver paciente
                        </button>
                    )}
                    <div className="turno-card__actions-right">
                        {turno.estado === "confirmado" && (
                            <>
                                <button className="btn-icon btn-icon--success" title="Marcar como realizado" onClick={() => cambiarEstado(turno, "realizado")}>
                                    <IconCheck />
                                </button>
                                <button className="btn-icon btn-icon--danger" title="Cancelar turno" onClick={() => cambiarEstado(turno, "cancelado")}>
                                    <IconX />
                                </button>
                            </>
                        )}
                        <button className="btn-icon" title="Editar" onClick={() => abrirEdicion(turno)}>
                            <IconEdit />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="medico-section">
            <div className="medico-section__header">
                <div>
                    <p className="eyebrow">Agenda</p>
                    <h2>Mis turnos</h2>
                </div>
            </div>

            {/* Próximos */}
            <div className="turnos-group">
                <h3 className="turnos-group__title">Próximos · {proximos.length}</h3>
                {proximos.length === 0 ? (
                    <EmptyState icon={<IconCalendar />} title="No tenés turnos próximos." />
                ) : (
                    <div className="turnos-list">
                        {proximos.map((t) => <TurnoCard key={t.id} turno={t} acciones />)}
                    </div>
                )}
            </div>

            {/* Historial */}
            <div className="turnos-group">
                <h3 className="turnos-group__title">Historial · {historial.length}</h3>
                {historial.length === 0 ? (
                    <EmptyState icon={<IconClock />} title="Sin historial de turnos." />
                ) : (
                    <div className="turnos-list">
                        {historial.map((t) => <TurnoCard key={t.id} turno={t} acciones />)}
                    </div>
                )}
            </div>

            {/* Modal edición de turno */}
            {editando && (
                <Modal title="Editar turno" onClose={() => setEditando(null)}>
                    <div className="modal-form">
                        <label className="form-field">
                            <span>Fecha y hora</span>
                            <input
                                type="datetime-local"
                                value={formEdit.fechaHora}
                                onChange={(e) => setFormEdit((f) => ({ ...f, fechaHora: e.target.value }))}
                            />
                        </label>
                        <label className="form-field">
                            <span>Estado</span>
                            <select
                                value={formEdit.estado}
                                onChange={(e) => setFormEdit((f) => ({ ...f, estado: e.target.value }))}
                            >
                                {ESTADOS_POSIBLES.map((e) => (
                                    <option key={e} value={e}>{e.charAt(0).toUpperCase() + e.slice(1)}</option>
                                ))}
                            </select>
                        </label>
                        <div className="modal-form__actions">
                            <button className="btn-ghost" onClick={() => setEditando(null)}>Cancelar</button>
                            <button className="primary-button" onClick={guardarEdicion}>Guardar cambios</button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal ver paciente (placeholder) */}
            {viendoPaciente && (
                <Modal title="Historial del paciente" onClose={() => setViendoPaciente(null)}>
                    <div className="modal-placeholder">
                        <div className="modal-placeholder__avatar">{viendoPaciente.charAt(0)}</div>
                        <p className="modal-placeholder__name">{viendoPaciente}</p>
                        <span>El historial del paciente se implementará en la próxima etapa.</span>
                        <button className="primary-button" onClick={() => setViendoPaciente(null)}>Cerrar</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

// ─── Disponibilidad ───────────────────────────────────────────────────────────
const FORM_VACIO = { diaSemana: "Lunes", horaDesde: "08:00", horaHasta: "12:00", sede: "Sede Palermo" };

const Disponibilidad = () => {
    const [items, setItems]         = useState(DISPONIBILIDADES_MOCK);
    const [modal, setModal]         = useState(null);  // null | "crear" | item (editar)
    const [form, setForm]           = useState(FORM_VACIO);
    const [confirmDelete, setConfirmDelete] = useState(null);

    const abrirCrear = () => {
        setForm(FORM_VACIO);
        setModal("crear");
    };

    const abrirEditar = (item) => {
        setForm({ diaSemana: item.diaSemana, horaDesde: item.horaDesde, horaHasta: item.horaHasta, sede: item.sede });
        setModal(item);
    };

    const guardar = () => {
        if (modal === "crear") {
            setItems((prev) => [...prev, { id: Date.now(), ...form }]);
        } else {
            setItems((prev) => prev.map((i) => i.id === modal.id ? { ...i, ...form } : i));
        }
        setModal(null);
    };

    const eliminar = (id) => {
        setItems((prev) => prev.filter((i) => i.id !== id));
        setConfirmDelete(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    };

    // Agrupar por día para mejor lectura
    const porDia = DIAS_SEMANA.reduce((acc, dia) => {
        const del_dia = items.filter((i) => i.diaSemana === dia);
        if (del_dia.length > 0) acc[dia] = del_dia;
        return acc;
    }, {});

    return (
        <div className="medico-section">
            <div className="medico-section__header">
                <div>
                    <p className="eyebrow">Configuración</p>
                    <h2>Disponibilidad horaria</h2>
                </div>
                <button className="primary-button" onClick={abrirCrear}>
                    <IconPlus /> Agregar franja
                </button>
            </div>

            {items.length === 0 ? (
                <EmptyState
                    icon={<IconClock />}
                    title="No tenés disponibilidades cargadas."
                    subtitle="Agregá una franja horaria para que el sistema genere turnos."
                />
            ) : (
                <div className="disponibilidad-tabla">
                    {Object.entries(porDia).map(([dia, franjas]) => (
                        <div key={dia} className="disponibilidad-dia">
                            <h3 className="disponibilidad-dia__nombre">{dia}</h3>
                            <div className="disponibilidad-dia__franjas">
                                {franjas.map((item) => (
                                    <div key={item.id} className="franja-card">
                                        <div className="franja-card__horario">
                                            <IconClock />
                                            <span>{item.horaDesde} – {item.horaHasta}</span>
                                        </div>
                                        <div className="franja-card__sede">
                                            <IconMapPin />
                                            <span>{item.sede}</span>
                                        </div>
                                        <div className="franja-card__actions">
                                            <button className="btn-icon" title="Editar" onClick={() => abrirEditar(item)}>
                                                <IconEdit />
                                            </button>
                                            <button className="btn-icon btn-icon--danger" title="Eliminar" onClick={() => setConfirmDelete(item)}>
                                                <IconTrash />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal crear / editar disponibilidad */}
            {modal !== null && (
                <Modal
                    title={modal === "crear" ? "Nueva franja horaria" : "Editar franja horaria"}
                    onClose={() => setModal(null)}
                >
                    <div className="modal-form">
                        <label className="form-field">
                            <span>Día de la semana</span>
                            <select name="diaSemana" value={form.diaSemana} onChange={handleChange}>
                                {DIAS_SEMANA.map((d) => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </label>
                        <div className="modal-form__row">
                            <label className="form-field">
                                <span>Hora desde</span>
                                <input type="time" name="horaDesde" value={form.horaDesde} onChange={handleChange} />
                            </label>
                            <label className="form-field">
                                <span>Hora hasta</span>
                                <input type="time" name="horaHasta" value={form.horaHasta} onChange={handleChange} />
                            </label>
                        </div>
                        <label className="form-field">
                            <span>Sede</span>
                            <select name="sede" value={form.sede} onChange={handleChange}>
                                {SEDES_MOCK.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </label>
                        <div className="modal-form__actions">
                            <button className="btn-ghost" onClick={() => setModal(null)}>Cancelar</button>
                            <button className="primary-button" onClick={guardar}>
                                {modal === "crear" ? "Agregar" : "Guardar cambios"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal confirmación de borrado */}
            {confirmDelete && (
                <Modal title="Eliminar disponibilidad" onClose={() => setConfirmDelete(null)}>
                    <div className="modal-form">
                        <p className="modal-confirm__text">
                            ¿Eliminás la franja del <strong>{confirmDelete.diaSemana}</strong> de{" "}
                            <strong>{confirmDelete.horaDesde} a {confirmDelete.horaHasta}</strong> en{" "}
                            <strong>{confirmDelete.sede}</strong>?
                        </p>
                        <div className="modal-form__actions">
                            <button className="btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
                            <button className="primary-button primary-button--danger" onClick={() => eliminar(confirmDelete.id)}>
                                Eliminar
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

// ─── Layout principal ─────────────────────────────────────────────────────────
const MedicoLayout = ({ user, onLogout, currentPage, onNavigate }) => {
    const renderPage = () => {
        if (currentPage === "disponibilidad") return <Disponibilidad />;
        return <MisTurnos />;
    };

    return (
        <div className="medico-layout">
            <MedicoSidebar
                currentPage={currentPage}
                onNavigate={onNavigate}
                user={user}
                onLogout={onLogout}
            />
            <main className="medico-layout__main">{renderPage()}</main>
        </div>
    );
};

export default MedicoLayout;