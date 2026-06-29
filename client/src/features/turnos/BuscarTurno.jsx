import { useMemo, useState, useEffect } from "react";
import { IconClock, IconMapPin, IconSearch } from "../../components/icons/IconsPaciente";
import { EmptyState } from "../../components/utils/Utils";
import { reservarTurno } from "../../api/apiResources";
import { apiClient } from "../../api/apiClient";
import { normalizeTurno, getEntityId } from "../layout/paciente/patientHelpers";
import Modal from "../../components/modals/Modal";
import "./BuscarTurno.css";

const BuscarTurno = ({ paciente, loading, error, onReservar }) => {
    const [step, setStep] = useState(1);
    const [searchType, setSearchType] = useState("especialidad");
    const [searchValue, setSearchValue] = useState("");
    const [sede, setSede] = useState("");

    const [localTurnos, setLocalTurnos] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [selectedDate, setSelectedDate] = useState(null);

    const [turnoToConfirm, setTurnoToConfirm] = useState(null);
    const [reserving, setReserving] = useState(false);
    const [reservationError, setReservationError] = useState("");
    const [reservado, setReservado] = useState(null);

    const [availableServicios, setAvailableServicios] = useState([]);
    const [availableMedicos, setAvailableMedicos] = useState([]);
    const [availableSedes, setAvailableSedes] = useState([]);

    useEffect(() => {
        const fetchSugerencias = async () => {
            try {
                const [resServicios, resMedicos, resSedes] = await Promise.all([
                    apiClient.get("/servicios"),
                    apiClient.get("/medicos"),
                    apiClient.get("/sedes")
                ]);

                const dataServicios = Array.isArray(resServicios?.data) ? resServicios.data : (Array.isArray(resServicios) ? resServicios : []);
                const dataMedicos = Array.isArray(resMedicos?.data) ? resMedicos.data : (Array.isArray(resMedicos) ? resMedicos : []);
                const dataSedes = Array.isArray(resSedes?.data) ? resSedes.data : (Array.isArray(resSedes) ? resSedes : []);

                const serviciosUnicos = [...new Set(dataServicios.map(s => s.nombre).filter(Boolean))];
                setAvailableServicios(serviciosUnicos);

                const medicosNombres = [...new Set(dataMedicos.map(m => `${m.nombre} ${m.apellido}`).filter(n => n !== " "))];
                setAvailableMedicos(medicosNombres);

                const sedesUnicas = [...new Set(dataSedes.map(s => s.nombre).filter(Boolean))];
                setAvailableSedes(sedesUnicas);
            } catch (err) {
                console.error("Error al cargar datos para sugerencias:", err);
            }
        };
        fetchSugerencias();
    }, []);

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        setSearching(true);
        setSearchError("");
        setReservationError("");
        setReservado(null);

        try {
            const res = await apiClient.get("/turnos/disponibles");
            const data = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
            let resultados = data.map(normalizeTurno);

            if (searchType === "medico" && searchValue.trim()) {
                const medicoQuery = searchValue.trim().toLowerCase();
                resultados = resultados.filter((t) => t.medico.toLowerCase().includes(medicoQuery));
            } 

            else if (searchType === "especialidad" && searchValue.trim()) {
                const especialidadQuery = searchValue.trim().toLowerCase();
                resultados = resultados.filter((t) => t.especialidad.toLowerCase() === especialidadQuery);
            }

            if (sede.trim()) {
                const sedeQuery = sede.trim().toLowerCase();
                resultados = resultados.filter((t) => t.sede.toLowerCase().includes(sedeQuery));
            }

            if (resultados.length === 0) {
                setSearchError("No se encontraron turnos disponibles con los criterios ingresados.");
                setSearching(false);
                return;
            }

            setLocalTurnos(resultados);
            setStep(2);
        } catch (err) {
            console.error("Error buscando turnos:", err);
            setSearchError(err.message || "Error al realizar la búsqueda. Por favor intentá nuevamente.");
        } finally {
            setSearching(false);
        }
    };

    const handleReset = () => {
        setStep(1);
        setSearchType("especialidad");
        setSearchValue("");
        setSede("");
        setLocalTurnos([]);
        setSelectedDate(null);
        setSearchError("");
        setReservationError("");
        setReservado(null);
        setTurnoToConfirm(null);
    };

    const availableDates = useMemo(() => {
        const dates = new Set(localTurnos.map(t => t.fecha));
        return Array.from(dates).sort((a, b) => {
            const [d1, m1, y1] = a.split('/');
            const [d2, m2, y2] = b.split('/');
            return new Date(`${y1}-${m1}-${d1}`) - new Date(`${y2}-${m2}-${d2}`);
        });
    }, [localTurnos]);

    const turnosForSelectedDate = useMemo(() => {
        if (!selectedDate) return [];
        return localTurnos.filter(t => t.fecha === selectedDate);
    }, [localTurnos, selectedDate]);

    const handleConfirmReservation = async () => {
        if (!paciente || !turnoToConfirm) return;
        setReserving(true);
        setReservationError("");

        try {
            const pacienteId = getEntityId(paciente);
            await reservarTurno(turnoToConfirm.id, pacienteId);
            await onReservar?.(turnoToConfirm);

            const turnoReservado = turnoToConfirm;
            handleReset(); // Reiniciar el wizard
            setReservado(turnoReservado); // Mostrar success
        } catch (requestError) {
            setReservationError(requestError.message || "Ocurrió un error al reservar el turno. Por favor, intentá nuevamente.");
            setTurnoToConfirm(null);
        } finally {
            setReserving(false);
        }
    };

    const renderStep1 = () => (
        <form className="advanced-filters" onSubmit={handleSearch} role="search" aria-label="Búsqueda avanzada de turnos">
            <div className="wizard-step-title" id="step1-title">Paso 1: ¿Cómo preferís buscar tu turno?</div>
            <div className="wizard-search-type" role="radiogroup" aria-labelledby="step1-title">
                <label className={`radio-card ${searchType === 'especialidad' ? 'active' : ''}`}>
                    <input
                        type="radio"
                        name="searchType"
                        value="especialidad"
                        checked={searchType === 'especialidad'}
                        onChange={() => { setSearchType('especialidad'); setSearchValue(''); }}
                    />
                    <span>Buscar por Especialidad o Práctica</span>
                </label>
                <label className={`radio-card ${searchType === 'medico' ? 'active' : ''}`}>
                    <input
                        type="radio"
                        name="searchType"
                        value="medico"
                        checked={searchType === 'medico'}
                        onChange={() => { setSearchType('medico'); setSearchValue(''); }}
                    />
                    <span>Buscar por Médico</span>
                </label>
            </div>

            <div className="advanced-filters__grid">
                <label className="form-field">
                    <span>{searchType === 'especialidad' ? 'Seleccionar Especialidad / Servicio' : 'Nombre del Médico'}</span>
                    
                    {searchType === 'especialidad' ? (
                        <select 
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            aria-label="Seleccionar servicio o especialidad"
                            className="form-select"
                            required
                        >
                            <option value="">-- Seleccione un servicio --</option>
                            {availableServicios.map((s, idx) => (
                                <option key={idx} value={s}>{s}</option>
                            ))}
                        </select>
                    ) : (
                        <>
                            <input
                                type="text"
                                placeholder="Ej. Juan Pérez"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                aria-label="Ingresar nombre del médico"
                                list="medicos-list"
                                required
                            />
                            <datalist id="medicos-list">
                                {availableMedicos.map((m, idx) => (
                                    <option key={idx} value={m} />
                                ))}
                            </datalist>
                        </>
                    )}
                </label>
                <label className="form-field">
                    <span>Sede (Opcional)</span>
                    <select 
                        value={sede}
                        onChange={(e) => setSede(e.target.value)}
                        aria-label="Filtrar por sede"
                        className="form-select"
                    >
                        <option value="">Todas las sedes</option>
                        {availableSedes.map((s, idx) => (
                            <option key={idx} value={s}>{s}</option>
                        ))}
                    </select>
                </label>
            </div>

            <div className="advanced-filters__actions">
                <button type="button" className="btn-ghost" onClick={handleReset} disabled={searching || loading}>
                    Limpiar
                </button>
                <button type="submit" className="primary-button" disabled={searching || loading}>
                    {searching ? "Buscando..." : "Siguiente"}
                </button>
            </div>
        </form>
    );

    const renderStep2 = () => (
        <div className="wizard-step-container">
            <div className="wizard-step-header">
                <div className="wizard-step-title">Paso 2: Seleccioná una fecha disponible</div>
                <button className="btn-ghost" onClick={() => setStep(1)}>← Volver atrás</button>
            </div>
            <div className="dates-grid" role="list" aria-label="Fechas disponibles">
                {availableDates.map(date => (
                    <button
                        key={date}
                        className="date-card"
                        role="listitem"
                        aria-label={`Seleccionar fecha ${date}`}
                        onClick={() => {
                            setSelectedDate(date);
                            setStep(3);
                        }}
                    >
                        <IconClock aria-hidden="true" />
                        <span>{date}</span>
                    </button>
                ))}
            </div>
            <div className="wizard-step-footer">
                <button className="btn-ghost btn-ghost--danger" onClick={handleReset}>Cancelar búsqueda</button>
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="wizard-step-container">
            <div className="wizard-step-header">
                <div className="wizard-step-title">Paso 3: Elegí el horario para el {selectedDate}</div>
                <button className="btn-ghost" onClick={() => { setSelectedDate(null); setStep(2); }}>← Volver a fechas</button>
            </div>
            <div className="disponibilidad-grid" role="list" aria-label="Horarios disponibles">
                {turnosForSelectedDate.map((t) => (
                    <div key={t.id} className="disponibilidad-card" role="listitem">
                        <div className="disponibilidad-card__top">
                            <div className="turno-card__avatar" aria-hidden="true">{t.medico.split(" ").pop().charAt(0)}</div>
                            <div>
                                <p className="turno-card__medico">{t.medico}</p>
                                <p className="turno-card__especialidad">{t.especialidad}</p>
                            </div>
                        </div>
                        <div className="turno-card__meta">
                            <span><IconClock aria-hidden="true" /> {t.hora}</span>
                            <span><IconMapPin aria-hidden="true" /> {t.sede}</span>
                        </div>
                        <button
                            className="primary-button"
                            onClick={() => setTurnoToConfirm(t)}
                            aria-label={`Reservar turno con ${t.medico} a las ${t.hora} en ${t.sede}`}
                        >
                            Reservar
                        </button>
                    </div>
                ))}
            </div>
            <div className="wizard-step-footer">
                <button className="btn-ghost btn-ghost--danger" onClick={handleReset}>Cancelar búsqueda</button>
            </div>
        </div>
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
                <div className="success-banner" role="alert" aria-live="assertive">
                    <strong>Turno reservado exitosamente</strong>
                    <span>Tu turno con {reservado.medico} el {reservado.fecha} a las {reservado.hora} en {reservado.sede} fue confirmado.</span>
                    <button className="success-banner__close" aria-label="Cerrar notificación" onClick={() => setReservado(null)}>✕</button>
                </div>
            )}

            {(error || searchError || reservationError) && (
                <div className="patient-state patient-state--error" role="alert" aria-live="assertive">
                    {error || searchError || reservationError}
                </div>
            )}

            {!paciente && !loading && !error && (
                <div className="patient-state patient-state--error" role="alert" aria-live="assertive">
                    No se encontró un paciente asociado al usuario logueado.
                </div>
            )}

            {loading || searching ? (
                <div className="patient-state" role="status" aria-live="polite" aria-busy="true">
                    <div className="patient-state__loader" aria-hidden="true" />
                    <p>{searching ? "Buscando turnos disponibles..." : "Cargando turnos..."}</p>
                </div>
            ) : (
                <>
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                </>
            )}

            {turnoToConfirm && (
                <Modal title="Confirmar Reserva" onClose={() => setTurnoToConfirm(null)}>
                    <div className="modal-form">
                        <p className="modal-confirm__text">
                            Estás por reservar un turno para <strong>{turnoToConfirm.especialidad}</strong>.
                        </p>
                        <div className="modal-confirm__details">
                            <p><strong>Médico:</strong> {turnoToConfirm.medico}</p>
                            <p><strong>Fecha:</strong> {turnoToConfirm.fecha}</p>
                            <p><strong>Hora:</strong> {turnoToConfirm.hora}</p>
                            <p><strong>Sede:</strong> {turnoToConfirm.sede}</p>
                        </div>
                        <p className="modal-hint">Asegurate de revisar los datos antes de confirmar.</p>
                        <div className="modal-form__actions">
                            <button className="btn-ghost" onClick={() => setTurnoToConfirm(null)}>Cancelar</button>
                            <button className="primary-button" onClick={handleConfirmReservation} disabled={reserving}>
                                {reserving ? "Reservando..." : "Confirmar Reserva"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default BuscarTurno;
