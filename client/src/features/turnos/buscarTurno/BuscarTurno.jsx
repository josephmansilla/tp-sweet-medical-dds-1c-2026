import { useMemo, useState, useEffect } from "react";
import { reservarTurno } from "../../../api/apiResources";
import { apiClient } from "../../../api/apiClient";
import { normalizeTurno, getEntityId } from "../../layout/paciente/patientHelpers";
import Modal from "../../../components/modals/Modal";
import "./BuscarTurno.css";
import {Paso1} from "./Paso1";
import {Paso2, Paso3} from "./Paso2y3";
import {Paso4} from "./Paso4";
import {calcularTurnosNecesarios} from "./CoberturaUtils";

const BuscarTurno = ({ paciente, loading, error, onReservar }) => {
    const [step, setStep] = useState(1);
    const [searchType, setSearchType] = useState("especialidad");
    const [searchValue, setSearchValue] = useState("");
    const [sede, setSede] = useState("");

    const [localTurnos, setLocalTurnos] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState("");

    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTurno, setSelectedTurno] = useState(null);
    const [serviciosDelMedico, setServiciosDelMedico] = useState([]);
    const [serviciosSeleccionados, setServiciosSeleccionados] = useState([]);

    const [turnoToConfirm, setTurnoToConfirm] = useState(null);
    const [reserving, setReserving] = useState(false);
    const [reservationError, setReservationError] = useState("");
    const [reservado, setReservado] = useState(null);

    const [availableServicios, setAvailableServicios] = useState([]);
    const [availableMedicos, setAvailableMedicos] = useState([]);
    const [availableSedes, setAvailableSedes] = useState([]);

    const planPaciente = paciente?.plan ?? null;

    useEffect(() => {
        const fetchSugerencias = async () => {
            try {
                const [resServicios, resMedicos, resSedes] = await Promise.all([
                    apiClient.get("/servicios"),
                    apiClient.get("/medicos"),
                    apiClient.get("/sedes"),
                ]);
                const toArray = (r) => Array.isArray(r?.data) ? r.data : (Array.isArray(r) ? r : []);
                setAvailableServicios([...new Set(toArray(resServicios).map((s) => s.nombre).filter(Boolean))]);
                setAvailableMedicos([...new Set(toArray(resMedicos).map((m) => `${m.nombre} ${m.apellido}`).filter((n) => n !== " "))]);
                setAvailableSedes([...new Set(toArray(resSedes).map((s) => s.nombre).filter(Boolean))]);
            } catch (err) {
                console.error("Error al cargar datos para sugerencias:", err);
            }
        };
        fetchSugerencias();
    }, []);

    const handleReset = () => {
        setStep(1);
        setSearchType("especialidad");
        setSearchValue("");
        setSede("");
        setLocalTurnos([]);
        setSelectedDate(null);
        setSelectedTurno(null);
        setServiciosDelMedico([]);
        setServiciosSeleccionados([]);
        setSearchError("");
        setReservationError("");
        setReservado(null);
        setTurnoToConfirm(null);
    };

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
                const q = searchValue.trim().toLowerCase();
                resultados = resultados.filter((t) => t.medico.toLowerCase().includes(q));
            } else if (searchType === "especialidad" && searchValue.trim()) {
                const q = searchValue.trim().toLowerCase();
                resultados = resultados.filter((t) => t.especialidad.toLowerCase().includes(q));
            }

            if (sede.trim()) {
                resultados = resultados.filter((t) => t.sede.toLowerCase().includes(sede.trim().toLowerCase()));
            }

            if (resultados.length === 0) {
                setSearchError("No se encontraron turnos disponibles con los criterios ingresados.");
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

    const handleSeleccionarTurno = (turno) => {
        setSelectedTurno(turno);
        setServiciosSeleccionados([]);
        const medico = turno.raw?.id_medico;
        setServiciosDelMedico(Array.isArray(medico?.servicios) ? medico.servicios : []);
        setStep(4);
    };

    const handleToggleServicio = (servicio) => {
        setServiciosSeleccionados((prev) => {
            const ya = prev.find((s) => String(getEntityId(s)) === String(getEntityId(servicio)));
            return ya
                ? prev.filter((s) => String(getEntityId(s)) !== String(getEntityId(servicio)))
                : [...prev, servicio];
        });
    };

    const handleConfirmReservation = async () => {
        if (!paciente || !turnoToConfirm) return;
        setReserving(true);
        setReservationError("");
        try {
            await reservarTurno(turnoToConfirm.id, getEntityId(paciente));
            await onReservar?.(turnoToConfirm);
            const turnoReservado = turnoToConfirm;
            handleReset();
            setReservado(turnoReservado);
        } catch (requestError) {
            setReservationError(requestError.message || "Ocurrió un error al reservar el turno. Por favor, intentá nuevamente.");
            setTurnoToConfirm(null);
        } finally {
            setReserving(false);
        }
    };

    const availableDates = useMemo(() => {
        const dates = new Set(localTurnos.map((t) => t.fecha));
        return Array.from(dates).sort((a, b) => {
            const [d1, m1, y1] = a.split("/");
            const [d2, m2, y2] = b.split("/");
            return new Date(`${y1}-${m1}-${d1}`) - new Date(`${y2}-${m2}-${d2}`);
        });
    }, [localTurnos]);

    const turnosForSelectedDate = useMemo(
        () => (selectedDate ? localTurnos.filter((t) => t.fecha === selectedDate) : []),
        [localTurnos, selectedDate]
    );

    // Datos para el modal de confirmación
    const totalMinutos = serviciosSeleccionados.reduce((acc, s) => acc + (s.duracionEnMinutos ?? 30), 0);
    const turnosNecesarios = calcularTurnosNecesarios(serviciosSeleccionados);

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
                    {step === 1 && (
                        <Paso1
                            searchType={searchType} setSearchType={setSearchType}
                            searchValue={searchValue} setSearchValue={setSearchValue}
                            sede={sede} setSede={setSede}
                            availableServicios={availableServicios}
                            availableMedicos={availableMedicos}
                            availableSedes={availableSedes}
                            searching={searching} loading={loading}
                            onSearch={handleSearch} onReset={handleReset}
                        />
                    )}
                    {step === 2 && (
                        <Paso2
                            availableDates={availableDates}
                            onSelectDate={(date) => { setSelectedDate(date); setStep(3); }}
                            onReset={handleReset}
                            onBack={() => setStep(1)}
                        />
                    )}
                    {step === 3 && (
                        <Paso3
                            selectedDate={selectedDate}
                            turnos={turnosForSelectedDate}
                            onSelectTurno={handleSeleccionarTurno}
                            onReset={handleReset}
                            onBack={() => { setSelectedDate(null); setStep(2); }}
                        />
                    )}
                    {step === 4 && (
                        <Paso4
                            selectedTurno={selectedTurno}
                            planPaciente={planPaciente}
                            serviciosDelMedico={serviciosDelMedico}
                            serviciosSeleccionados={serviciosSeleccionados}
                            onToggleServicio={handleToggleServicio}
                            onConfirmar={() => setTurnoToConfirm(selectedTurno)}
                            onReset={handleReset}
                            onBack={() => { setSelectedTurno(null); setServiciosSeleccionados([]); setStep(3); }}
                        />
                    )}
                </>
            )}

            {turnoToConfirm && (
                <Modal title="Confirmar Reserva" onClose={() => setTurnoToConfirm(null)}>
                    <div className="modal-form">
                        <p className="modal-confirm__text">
                            Estás por reservar un turno con <strong>{turnoToConfirm.medico}</strong>.
                        </p>
                        <div className="modal-confirm__details">
                            <p><strong>Fecha:</strong> {turnoToConfirm.fecha}</p>
                            <p><strong>Hora:</strong> {turnoToConfirm.hora}</p>
                            <p><strong>Sede:</strong> {turnoToConfirm.sede}</p>
                            <p><strong>Servicios:</strong> {serviciosSeleccionados.map((s) => s.nombre).join(", ")}</p>
                            <p><strong>Duración total:</strong> {totalMinutos} min ({turnosNecesarios} turno{turnosNecesarios > 1 ? "s" : ""})</p>
                        </div>
                        {turnosNecesarios > 1 && (
                            <p className="modal-hint" style={{ color: "#b45309" }}>
                                ⚠ Esta consulta requiere {turnosNecesarios} turnos consecutivos de 30 min cada uno.
                            </p>
                        )}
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