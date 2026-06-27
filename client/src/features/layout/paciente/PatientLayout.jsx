import { useEffect, useMemo, useState } from "react";
import {
    actualizarTurno,
    getMedicos,
    getPacientes,
    getSedes,
    getServicios,
    getTurnos,
    getTurnosDisponibles,
    reservarTurno,
    aceptarCambioFecha,
    proponerCambioFecha,
    rechazarCambioFecha,
} from "../../../api/apiResources";
import {
    IconActivity,
    IconBuilding,
    IconChevronRight,
    IconSearch,
    IconStethoscope,
    IconUser,
} from "../../../components/icons/IconsPaciente";
import PacienteSidebar from "../../../components/sidebars/paciente/PacienteSidebar";
import BuscarTurno from "../../turnos/BuscarTurno";
import MisTurnos from "../../turnos/MisTurnos";
import { useNavigate, useParams } from "react-router-dom";
import "./PatientLayout.css";

const DIR_TABS = [
    { key: "medicos", label: "Medicos", icon: <IconUser /> },
    { key: "sedes", label: "Sedes", icon: <IconBuilding /> },
    { key: "servicios", label: "Servicios", icon: <IconActivity /> },
];

const getEntityId = (entity) => entity?._id || entity?.id || entity;

const getNombreCompleto = (entity, fallback = "Sin nombre") => {
    if (!entity || typeof entity !== "object") {
        return fallback;
    }

    return [entity.nombre, entity.apellido].filter(Boolean).join(" ") || entity.name || fallback;
};

const formatTurnoDate = (value) => {
    if (!value) {
        return { fecha: "-", hora: "-" };
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return { fecha: String(value), hora: "-" };
    }

    return {
        fecha: date.toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short" }),
        hora: date.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
    };
};

const formatDireccion = (direccion) => {
    if (!direccion) {
        return "Sin direccion";
    }

    if (typeof direccion === "string") {
        return direccion;
    }

    const calle = direccion.direccion || direccion.calle;
    const localidad = [direccion.ciudad, direccion.provincia].filter(Boolean).join(", ");
    const codigoPostal = direccion.codigoPostal ? `CP ${direccion.codigoPostal}` : "";

    return [calle, localidad, codigoPostal].filter(Boolean).join(" - ") || "Sin direccion";
};

const formatSede = (sede) => {
    if (!sede) {
        return "Sede sin asignar";
    }

    if (typeof sede === "string") {
        return sede;
    }

    return sede.nombre || formatDireccion(sede.direccion);
};

const normalizeTurno = (turno) => {
    const { fecha, hora } = formatTurnoDate(turno.fechaHora);
    const servicios = Array.isArray(turno.servicios) ? turno.servicios : [];
    const medico = turno.id_medico;
    const sede = turno.sede;

    return {
        id: getEntityId(turno),
        medico: getNombreCompleto(medico, "Medico sin asignar"),
        especialidad: servicios.map((servicio) => servicio?.nombre).filter(Boolean).join(", ") || "Sin servicio",
        fecha,
        hora,
        fechaHora: turno.fechaHora,
        sede: formatSede(sede),
        estado: String(turno.estado || "").toLowerCase(),
        pacienteId: getEntityId(turno.paciente),
        raw: turno,
    };
};

const normalizeMedico = (medico) => ({
    id: getEntityId(medico),
    nombre: getNombreCompleto(medico),
    especialidad:
        medico.especialidad ||
        medico.servicios?.map((servicio) => servicio?.nombre).filter(Boolean).join(", ") ||
        "Sin especialidad",
    sedes: medico.sedes?.map(formatSede).filter(Boolean) || [],
    rating: medico.rating || "-",
});

const normalizeSede = (sede) => ({
    id: getEntityId(sede),
    nombre: sede.nombre || "Sede sin nombre",
    direccion: formatDireccion(sede.direccion),
    telefono: sede.telefono || "-",
    servicios: sede.servicios?.length || 0,
});

const normalizeServicio = (servicio) => ({
    id: getEntityId(servicio),
    nombre: servicio.nombre || "Servicio sin nombre",
    descripcion: servicio.descripcion || servicio.tipoServicio || "Sin descripcion",
    medicos: servicio.medicos?.length || 0,
});

const resolvePaciente = (pacientes, user) => {
    const userId = user?.pacienteId || user?.id || user?._id;
    const username = user?.username?.toLowerCase();
    const displayName = user?.displayName?.toLowerCase();

    return (
        pacientes.find((paciente) => {
            const pacienteId = getEntityId(paciente);
            const usuario = paciente.usuario;
            const usuarioId = getEntityId(usuario);
            const nombreCompleto = getNombreCompleto(paciente, "").toLowerCase();

            return (
                pacienteId === userId ||
                usuarioId === userId ||
                paciente.dni === user?.username ||
                usuario?.username?.toLowerCase() === username ||
                nombreCompleto === displayName
            );
        }) || null
    );
};

const PatientState = ({ error, loading }) => {
    if (error) {
        return <div className="patient-state patient-state--error">{error}</div>;
    }

    if (!loading) {
        return null;
    }

    return (
        <div className="patient-state">
            <div className="patient-state__loader" />
            <p>Cargando datos...</p>
        </div>
    );
};

const mSafe = (value) => String(value || "").toLowerCase();

const Directorio = ({ medicos, sedes, servicios, loading, error }) => {
    const [tab, setTab] = useState("medicos");
    const [query, setQuery] = useState("");

    const medicosFiltrados = medicos.filter(
        (m) =>
            m.nombre.toLowerCase().includes(query.toLowerCase()) ||
            m.especialidad.toLowerCase().includes(query.toLowerCase()),
    );
    const sedesFiltradas = sedes.filter(
        (s) =>
            mSafe(s.nombre).includes(query.toLowerCase()) ||
            mSafe(s.direccion).includes(query.toLowerCase()),
    );
    const serviciosFiltrados = servicios.filter(
        (s) =>
            s.nombre.toLowerCase().includes(query.toLowerCase()) ||
            s.descripcion.toLowerCase().includes(query.toLowerCase()),
    );

    return (
        <div className="patient-section">
            <div className="patient-section__header">
                <div>
                    <p className="eyebrow">Explorar</p>
                    <h2>Medicos y sedes</h2>
                </div>
            </div>

            <div className="search-bar">
                <IconSearch />
                <input
                    type="text"
                    placeholder={`Buscar ${tab}...`}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                    }}
                />
            </div>

            <div className="dir-tabs">
                {DIR_TABS.map((t) => (
                    <button
                        key={t.key}
                        className={`dir-tab${tab === t.key ? " dir-tab--active" : ""}`}
                        onClick={() => {
                            setTab(t.key);
                            setQuery("");
                        }}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            <PatientState error={error} loading={loading} />

            {!loading && tab === "medicos" && (
                <div className="dir-grid">
                    {medicosFiltrados.map((m) => (
                        <div key={m.id} className="dir-card">
                            <div className="dir-card__avatar">{m.nombre.split(" ").pop().charAt(0)}</div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{m.nombre}</p>
                                <p className="dir-card__sub">{m.especialidad}</p>
                                <p className="dir-card__meta">{m.sedes.map((s) => `Sede ${s}`).join(" - ")}</p>
                            </div>
                            <div className="dir-card__rating">{m.rating !== "-" ? `* ${m.rating}` : ""}</div>
                            <button className="dir-card__cta">
                                <IconChevronRight />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {!loading && tab === "sedes" && (
                <div className="dir-grid">
                    {sedesFiltradas.map((s) => (
                        <div key={s.id} className="dir-card">
                            <div className="dir-card__avatar dir-card__avatar--building">
                                <IconBuilding />
                            </div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{s.nombre}</p>
                                <p className="dir-card__sub">{s.direccion}</p>
                                <p className="dir-card__meta">{s.servicios} servicios - {s.telefono}</p>
                            </div>
                            <button className="dir-card__cta">
                                <IconChevronRight />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {!loading && tab === "servicios" && (
                <div className="dir-grid">
                    {serviciosFiltrados.map((s) => (
                        <div key={s.id} className="dir-card">
                            <div className="dir-card__avatar dir-card__avatar--service">
                                <IconStethoscope />
                            </div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{s.nombre}</p>
                                <p className="dir-card__sub">{s.descripcion}</p>
                                <p className="dir-card__meta">{s.medicos} medicos disponibles</p>
                            </div>
                            <button className="dir-card__cta">
                                <IconChevronRight />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const PatientLayout = ({ user, onLogout }) => {
    const { page: currentPage } = useParams();
    const navigate = useNavigate();
    const onNavigate = (page) => navigate(`/paciente/${page}`);

    const [data, setData] = useState({
        medicos: [],
        sedes: [],
        servicios: [],
        turnos: [],
        turnosDisponibles: [],
        paciente: null,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [medicos, sedes, servicios, turnosDisponibles, turnos, pacientes] = await Promise.all([
                getMedicos(),
                getSedes(),
                getServicios(),
                getTurnosDisponibles(),
                getTurnos(),
                getPacientes(),
            ]);
            const paciente = resolvePaciente(pacientes, user);

            setData({
                medicos: medicos.map(normalizeMedico),
                sedes: sedes.map(normalizeSede),
                servicios: servicios.map(normalizeServicio),
                turnos: turnos.map(normalizeTurno),
                turnosDisponibles: turnosDisponibles.map(normalizeTurno),
                paciente,
            });
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const turnosPaciente = useMemo(() => {
        const pacienteId = getEntityId(data.paciente);

        if (!pacienteId) {
            return [];
        }

        return data.turnos.filter((turno) => String(turno.pacienteId) === String(pacienteId));
    }, [data.paciente, data.turnos]);

    const handleReservarTurno = async (turno) => {
        const pacienteId = getEntityId(data.paciente);

        if (!pacienteId) {
            throw new Error("No se encontro un paciente asociado al usuario logueado.");
        }

        await reservarTurno(turno.id, pacienteId);
        await loadData();
    };

    const handleCancelarTurno = async (turno) => {
        const fechaTurno = new Date(turno.fechaHora);
        const unaHoraAntes = new Date(fechaTurno.getTime() - 60 * 60 * 1000);

        if (new Date() > unaHoraAntes) {
            throw new Error("No es posible cancelar el turno con menos de 1 hora de anticipación.");
        }

        await actualizarTurno(turno.id, { estado: "CANCELADO" });
        await loadData();
    };

    const handleProponerCambio = async (turno, fechaHora) => {
        await proponerCambioFecha(turno.id, fechaHora, null, getEntityId(data.paciente));
        await loadData();
    };

    const handleAceptarCambio = async (turno) => {
        await aceptarCambioFecha(turno.id, null, getEntityId(data.paciente));
        await loadData();
    };

    const handleRechazarCambio = async (turno) => {
        await rechazarCambioFecha(turno.id, null, getEntityId(data.paciente));
        await loadData();
    };

    const renderPage = () => {
        if (currentPage === "buscar") {
            return (
                <BuscarTurno
                    turnos={data.turnosDisponibles}
                    paciente={data.paciente}
                    loading={loading}
                    error={error}
                    onReservar={handleReservarTurno}
                />
            );
        }

        if (currentPage === "directorio") {
            return (
                <Directorio
                    medicos={data.medicos}
                    sedes={data.sedes}
                    servicios={data.servicios}
                    loading={loading}
                    error={error}
                />
            );
        }

        return (
            <MisTurnos
                turnos={turnosPaciente}
                loading={loading}
                error={error}
                paciente={data.paciente}
                onCancelar={handleCancelarTurno}
                onProponerCambio={handleProponerCambio}
                onAceptarCambio={handleAceptarCambio}
                onRechazarCambio={handleRechazarCambio}
            />
        );
    };

    return (
        <div className="patient-layout">
            <PacienteSidebar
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