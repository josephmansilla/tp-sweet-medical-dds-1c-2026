import { useMemo, useState } from "react";
import { IconClock, IconMapPin, IconSearch } from "../../components/icons/IconsPaciente";
import { EmptyState } from "../../components/utils/Utils";
import "./BuscarTurno.css";

const BuscarTurno = ({ turnos = [], paciente, loading, error, onReservar }) => {
    const [query, setQuery] = useState("");
    const [reservado, setReservado] = useState(null);
    const [reservingId, setReservingId] = useState(null);
    const [reservationError, setReservationError] = useState("");

    const filtered = useMemo(() => {
        const normalizedQuery = query.toLowerCase();

        return turnos.filter(
            (t) =>
                t.medico.toLowerCase().includes(normalizedQuery) ||
                t.especialidad.toLowerCase().includes(normalizedQuery) ||
                t.sede.toLowerCase().includes(normalizedQuery),
        );
    }, [query, turnos]);

    const handleReservar = async (turno) => {
        setReservationError("");
        setReservingId(turno.id);

        try {
            await onReservar(turno);
            setReservado(turno);
        } catch (requestError) {
            setReservationError(requestError.message);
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
                    <strong>Turno reservado</strong>
                    <span>Tu turno con {reservado.medico} el {reservado.fecha} a las {reservado.hora} fue confirmado.</span>
                    <button onClick={() => setReservado(null)}>x</button>
                </div>
            )}

            {(error || reservationError) && (
                <div className="patient-state patient-state--error">{error || reservationError}</div>
            )}

            {!paciente && !loading && !error && (
                <div className="patient-state patient-state--error">
                    No se encontro un paciente asociado al usuario logueado.
                </div>
            )}

            <div className="search-bar">
                <IconSearch />
                <input
                    type="text"
                    placeholder="Buscar por medico, especialidad o sede..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="patient-state">
                    <div className="patient-state__loader" />
                    <p>Cargando turnos...</p>
                </div>
            ) : (
                <div className="disponibilidad-grid">
                    {filtered.length === 0 ? (
                        <EmptyState
                            icon={<IconSearch />}
                            title={query ? `Sin resultados para "${query}".` : "No hay turnos disponibles."}
                            subtitle="Proba con otra especialidad, medico o sede."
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
