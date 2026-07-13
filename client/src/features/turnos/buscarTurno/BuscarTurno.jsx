import { useEffect, useState } from "react";
import { apiClient } from "../../../api/apiClient";
import { reservarTurno } from "../../../api/apiResources";
import { getEntityId, getNombreCompleto } from "../../layout/paciente/patientHelpers";
import Modal from "../../../components/modals/Modal";
import PasoTipo from "./PasoTipo";
import PasoCriterio from "./PasoCriterio";
import PasoFecha from "./PasoFecha";
import PasoTurno from "./PasoTurno";
import "./BuscarTurno.css";

// Deja cada turno del backend con solo lo que necesita el wizard.
const mapearTurno = (turno) => ({
    id: getEntityId(turno),
    medicoId: getEntityId(turno.id_medico),
    medicoNombre: getNombreCompleto(turno.id_medico, "Médico"),
    servicios: (turno.servicios || []).map((s) => ({
        id: getEntityId(s),
        nombre: s?.nombre || "Servicio",
        costoConsulta: s?.costoConsulta ?? 0,
        duracionEnMinutos: s?.duracionEnMinutos ?? 30,
    })),
    sedeNombre: turno.sede?.nombre || "Sede",
    fechaHora: turno.fechaHora,
});

// Clave del dia (YYYY-MM-DD en hora local) para agrupar turnos por fecha.
const claveDia = (fechaHora) => {
    const f = new Date(fechaHora);
    const pad = (n) => String(n).padStart(2, "0");
    return `${f.getFullYear()}-${pad(f.getMonth() + 1)}-${pad(f.getDate())}`;
};

const formatearFecha = (fechaHora) => {
    const f = new Date(fechaHora);
    if (Number.isNaN(f.getTime())) return "";
    return f.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
};

const formatearHora = (fechaHora) => {
    const f = new Date(fechaHora);
    if (Number.isNaN(f.getTime())) return "";
    return f.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
};

const BuscarTurno = ({ paciente, onReservar }) => {
    // Plan del paciente para calcular coberturas (puede no tener).
    const plan = paciente?.plan ?? null;

    // Datos (una sola llamada al backend).
    const [disponibles, setDisponibles] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState("");

    // Estado del wizard.
    const [paso, setPaso] = useState(1);
    const [tipo, setTipo] = useState(null);
    const [termino, setTermino] = useState("");
    const [medicoSel, setMedicoSel] = useState(null);
    const [servicioSel, setServicioSel] = useState(null);
    const [fechaSel, setFechaSel] = useState(null);

    // Reserva.
    const [turnoAConfirmar, setTurnoAConfirmar] = useState(null);
    const [reservando, setReservando] = useState(false);
    const [errorReserva, setErrorReserva] = useState("");
    const [exito, setExito] = useState("");

    // Carga inicial: unica llamada al backend (limit=500 para traer todos).
    useEffect(() => {
        const cargar = async () => {
            setCargando(true);
            setErrorCarga("");
            try {
                const res = await apiClient.get("/turnos/disponibles?limit=500");
                const data = Array.isArray(res?.data) ? res.data : [];
                setDisponibles(data.map(mapearTurno));
            } catch (e) {
                setErrorCarga("No se pudieron cargar los turnos disponibles.");
            } finally {
                setCargando(false);
            }
        };
        cargar();
    }, []);

    // ── Derivaciones (arrays chicos, se calculan en cada render) ──
    const ahora = new Date();
    const futuros = disponibles.filter((t) => new Date(t.fechaHora) >= ahora);

    // Medicos distintos que tienen turnos, filtrados por lo escrito.
    const medicos = [];
    const medicosVistos = new Set();
    for (const t of futuros) {
        if (t.medicoId && !medicosVistos.has(t.medicoId)) {
            medicosVistos.add(t.medicoId);
            medicos.push({ id: t.medicoId, nombre: t.medicoNombre });
        }
    }
    const medicosFiltrados = medicos.filter((m) =>
        m.nombre.toLowerCase().includes(termino.trim().toLowerCase())
    );

    // Servicios distintos que tienen turnos.
    const servicios = [];
    const serviciosVistos = new Set();
    for (const t of futuros) {
        for (const s of t.servicios) {
            if (s.id && !serviciosVistos.has(s.id)) {
                serviciosVistos.add(s.id);
                servicios.push(s);
            }
        }
    }

    // Turnos que cumplen el criterio del paso 1.
    const turnosCriterio = futuros.filter((t) => {
        if (tipo === "nombre" && medicoSel) return t.medicoId === medicoSel.id;
        if (tipo === "servicio" && servicioSel) return t.servicios.some((s) => s.id === servicioSel.id);
        return false;
    });

    // Fechas (dias) distintas del criterio, ordenadas cronologicamente.
    const fechasMap = new Map();
    for (const t of turnosCriterio) {
        const clave = claveDia(t.fechaHora);
        if (!fechasMap.has(clave)) {
            fechasMap.set(clave, { clave, fechaHora: t.fechaHora, label: formatearFecha(t.fechaHora) });
        }
    }
    const fechas = [...fechasMap.values()].sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

    // Turnos de la fecha elegida, ordenados por hora.
    const turnosFecha = turnosCriterio
        .filter((t) => claveDia(t.fechaHora) === fechaSel)
        .sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

    // ── Handlers ──
    const reiniciar = () => {
        setPaso(1);
        setTipo(null);
        setTermino("");
        setMedicoSel(null);
        setServicioSel(null);
        setFechaSel(null);
        setTurnoAConfirmar(null);
        setErrorReserva("");
    };

    const elegirTipo = (nuevoTipo) => {
        setTipo(nuevoTipo);
        setTermino("");
        setMedicoSel(null);
        setServicioSel(null);
        setPaso(2);
    };

    const elegirMedico = (medico) => {
        setMedicoSel(medico);
        setFechaSel(null);
        setPaso(3);
    };

    const elegirServicio = (servicio) => {
        setServicioSel(servicio);
        setFechaSel(null);
        setPaso(3);
    };

    const elegirFecha = (clave) => {
        setFechaSel(clave);
        setPaso(4);
    };

    const volver = () => {
        setErrorReserva("");
        if (paso === 2) {
            setTipo(null);
            setPaso(1);
        } else if (paso === 3) {
            setMedicoSel(null);
            setServicioSel(null);
            setPaso(2);
        } else if (paso === 4) {
            setFechaSel(null);
            setPaso(3);
        }
    };

    const confirmarReserva = async () => {
        if (!turnoAConfirmar || !paciente) return;
        setReservando(true);
        setErrorReserva("");
        try {
            await reservarTurno(turnoAConfirmar.id, getEntityId(paciente));
            // Sacamos el turno reservado del listado local.
            setDisponibles((prev) => prev.filter((t) => t.id !== turnoAConfirmar.id));
            setExito(
                `Turno reservado con ${turnoAConfirmar.medicoNombre} el ${formatearFecha(turnoAConfirmar.fechaHora)} a las ${formatearHora(turnoAConfirmar.fechaHora)}.`
            );
            setTurnoAConfirmar(null);
            onReservar?.();
            reiniciar();
        } catch (e) {
            setErrorReserva(e.message || "No se pudo reservar el turno. Puede que ya haya sido tomado.");
        } finally {
            setReservando(false);
        }
    };

    // ── Render ──
    if (cargando) {
        return (
            <div className="patient-section">
                <div className="patient-state" role="status" aria-busy="true">
                    <div className="patient-state__loader" aria-hidden="true" />
                    <p>Cargando turnos disponibles...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="patient-section">
            <div className="patient-section__header">
                <div>
                    <p className="eyebrow">Agenda</p>
                    <h2>Reservar turno</h2>
                </div>
            </div>

            <ol className="wizard-steps">
                <li className={`wizard-steps__item${paso >= 1 ? " wizard-steps__item--activo" : ""}`}>1. Tipo de búsqueda</li>
                <li className={`wizard-steps__item${paso >= 3 ? " wizard-steps__item--activo" : ""}`}>2. Fecha</li>
                <li className={`wizard-steps__item${paso >= 4 ? " wizard-steps__item--activo" : ""}`}>3. Turno</li>
            </ol>

            {exito && (
                <div className="success-banner" role="alert" aria-live="assertive">
                    <strong>Turno reservado exitosamente</strong>
                    <span>{exito}</span>
                    <button className="success-banner__close" aria-label="Cerrar" onClick={() => setExito("")}>✕</button>
                </div>
            )}

            {errorCarga && <div className="patient-state patient-state--error" role="alert">{errorCarga}</div>}

            {!paciente && (
                <div className="patient-state patient-state--error" role="alert">
                    No se encontró un paciente asociado al usuario logueado.
                </div>
            )}

            {paso > 1 && (
                <div className="wizard-nav">
                    <button type="button" className="btn-ghost" onClick={volver}>← Volver</button>
                    <button type="button" className="btn-ghost" onClick={reiniciar}>Empezar de nuevo</button>
                </div>
            )}

            {paso === 1 && <PasoTipo onElegir={elegirTipo} />}

            {paso === 2 && (
                <PasoCriterio
                    tipo={tipo}
                    termino={termino}
                    onTermino={setTermino}
                    medicos={medicosFiltrados}
                    servicios={servicios}
                    onElegirMedico={elegirMedico}
                    onElegirServicio={elegirServicio}
                />
            )}

            {paso === 3 && <PasoFecha fechas={fechas} onElegir={elegirFecha} />}

            {paso === 4 && (
                <PasoTurno
                    turnos={turnosFecha}
                    plan={plan}
                    formatearHora={formatearHora}
                    onReservar={setTurnoAConfirmar}
                    deshabilitado={!paciente}
                />
            )}

            {turnoAConfirmar && (
                <Modal title="Confirmar reserva" onClose={() => { if (!reservando) setTurnoAConfirmar(null); }}>
                    <div className="modal-form">
                        <p className="modal-confirm__text">
                            ¿Confirmás la reserva del turno con <strong>{turnoAConfirmar.medicoNombre}</strong>?
                        </p>
                        <div className="modal-confirm__details">
                            <p><strong>Fecha:</strong> {formatearFecha(turnoAConfirmar.fechaHora)}</p>
                            <p><strong>Hora:</strong> {formatearHora(turnoAConfirmar.fechaHora)}</p>
                            <p><strong>Sede:</strong> {turnoAConfirmar.sedeNombre}</p>
                        </div>
                        {errorReserva && <div className="patient-state patient-state--error" role="alert">{errorReserva}</div>}
                        <div className="modal-form__actions">
                            <button type="button" className="btn-ghost" onClick={() => setTurnoAConfirmar(null)} disabled={reservando}>
                                Cancelar
                            </button>
                            <button type="button" className="primary-button" onClick={confirmarReserva} disabled={reservando}>
                                {reservando ? "Reservando..." : "Confirmar reserva"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BuscarTurno;
