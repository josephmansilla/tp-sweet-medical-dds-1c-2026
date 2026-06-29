import { useEffect, useMemo, useState } from "react";
import { IconClock, IconMapPin, IconSearch } from "../../components/icons/IconsPaciente";
import { EmptyState } from "../../components/utils/Utils";
import { reservarTurno } from "../../api/apiResources";
import { apiClient } from "../../api/apiClient";
import { normalizeTurno, getEntityId } from "../layout/paciente/patientHelpers";
import "./BuscarTurno.css";

const BuscarTurno = ({ turnos = [], paciente, loading, error, onReservar }) => {
    const [query, setQuery] = useState("");
    const [especialidad, setEspecialidad] = useState("");
    const [sede, setSede] = useState("");
    const [medico, setMedico] = useState("");
    const [fechaDesde, setFechaDesde] = useState("");
    const [fechaHasta, setFechaHasta] = useState("");

    const [localTurnos, setLocalTurnos] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [reservado, setReservado] = useState(null);
    const [reservingId, setReservingId] = useState(null);
    const [reservationError, setReservationError] = useState("");

    useEffect(() => {
        setLocalTurnos(turnos);
    }, [turnos]);

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        setSearching(true);
        setSearchError("");
        try {
            const medicoTrim = medico.trim();
            // El backend solo acepta un ObjectId en el filtro `medico`.
            // Si se escribió un nombre, lo filtramos del lado del cliente.
            const medicoEsId = /^[0-9a-fA-F]{24}$/.test(medicoTrim);

            const params = {};
            if (especialidad.trim()) params.especialidad = especialidad.trim();
            if (sede.trim()) params.sede = sede.trim();
            if (medicoTrim && medicoEsId) params.medico = medicoTrim;
            if (fechaDesde) params.fecha_desde = fechaDesde;
            if (fechaHasta) params.fecha_hasta = fechaHasta;

            const res = await apiClient.get("/turnos/disponibles", { params });
            const data = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
            let resultados = data.map(normalizeTurno);

            if (medicoTrim && !medicoEsId) {
                const termino = medicoTrim.toLowerCase();
                resultados = resultados.filter((t) => t.medico.toLowerCase().includes(termino));
            }

            setLocalTurnos(resultados);
        } catch (err) {
            console.error("Error buscando turnos:", err);
            setSearchError(err.message || "Error al realizar la búsqueda avanzada.");
        } finally {
            setSearching(false);
        }
    };

    const handleReset = () => {
        setQuery("");
        setEspecialidad("");
        setSede("");
        setMedico("");
        setFechaDesde("");
        setFechaHasta("");
        setLocalTurnos(turnos);
        setSearchError("");
    };

    const filtered = useMemo(() => {
        const normalizedQuery = query.toLowerCase();
        return localTurnos.filter(
            (t) =>
                t.medico.toLowerCase().includes(normalizedQuery) ||
                t.especialidad.toLowerCase().includes(normalizedQuery) ||
                t.sede.toLowerCase().includes(normalizedQuery),
        );
    }, [query, localTurnos]);

    const handleReservar = async (turno) => {
        if (!paciente) return;
        setReservationError("");
        setReservingId(turno.id);

        try {
            const pacienteId = getEntityId(paciente);
            await reservarTurno(turno.id, pacienteId);
            await onReservar?.(turno);
            setReservado(turno);
        } catch (requestError) {
            setReservationError(requestError.message || "Error al reservar el turno.");
        } finally {
            setReservingId(null);
        }
    };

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
                    <strong>Turno reservado exitosamente</strong>
                    <span>Tu turno con {reservado.medico} el {reservado.fecha} a las {reservado.hora} en {reservado.sede} fue confirmado.</span>
                    <button className="success-banner__close" onClick={() => setReservado(null)}>✕</button>
                </div>
            )}

            {(error || searchError || reservationError) && (
                <div className="patient-state patient-state--error">{error || searchError || reservationError}</div>
            )}

            {!paciente && !loading && !error && (
                <div className="patient-state patient-state--error">
                    No se encontró un paciente asociado al usuario logueado.
                </div>
            )}

            <form className="advanced-filters" onSubmit={handleSearch}>
                <div className="advanced-filters__grid">
                    <label className="form-field">
                        <span>Especialidad / Práctica</span>
                        <input
                            type="text"
                            placeholder="Ej. Cardiología, Consulta..."
                            value={especialidad}
                            onChange={(e) => setEspecialidad(e.target.value)}
                        />
                    </label>
                    <label className="form-field">
                        <span>Sede</span>
                        <input
                            type="text"
                            placeholder="Ej. Centro, Belgrano..."
                            value={sede}
                            onChange={(e) => setSede(e.target.value)}
                        />
                    </label>
                    <label className="form-field">
                        <span>Médico (ID o Nombre)</span>
                        <input
                            type="text"
                            placeholder="Buscar médico..."
                            value={medico}
                            onChange={(e) => setMedico(e.target.value)}
                        />
                    </label>
                    <label className="form-field">
                        <span>Fecha desde</span>
                        <input
                            type="date"
                            value={fechaDesde}
                            onChange={(e) => setFechaDesde(e.target.value)}
                        />
                    </label>
                    <label className="form-field">
                        <span>Fecha hasta</span>
                        <input
                            type="date"
                            value={fechaHasta}
                            onChange={(e) => setFechaHasta(e.target.value)}
                        />
                    </label>
                </div>
                <div className="advanced-filters__actions">
                    <button type="button" className="btn-ghost" onClick={handleReset} disabled={searching || loading}>
                        Limpiar filtros
                    </button>
                    <button type="submit" className="primary-button" disabled={searching || loading}>
                        {searching ? "Buscando..." : "Buscar turnos"}
                    </button>
                </div>
            </form>

            <div className="search-bar">
                <IconSearch />
                <input
                    type="text"
                    placeholder="Filtrar resultados por médico, especialidad o sede..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            {loading || searching ? (
                <div className="patient-state">
                    <div className="patient-state__loader" />
                    <p>{searching ? "Buscando turnos disponibles..." : "Cargando turnos..."}</p>
                </div>
            ) : (
                <div className="disponibilidad-grid">
                    {filtered.length === 0 ? (
                        <EmptyState
                            icon={<IconSearch />}
                            title={query ? `Sin resultados para "${query}".` : "No hay turnos disponibles con los filtros seleccionados."}
                            subtitle="Probá modificando las fechas, especialidad o sede en el buscador."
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
                                    <span><IconClock /> {t.fecha} - {t.hora}</span>
                                    <span><IconMapPin /> {t.sede}</span>
                                </div>
                                <button
                                    className="primary-button"
                                    disabled={!paciente || reservingId === t.id}
                                    onClick={() => handleReservar(t)}
                                >
                                    {reservingId === t.id ? "Reservando..." : "Reservar"}
                                </button>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

export default BuscarTurno;
