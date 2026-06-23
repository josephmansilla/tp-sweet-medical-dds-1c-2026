import { useMemo, useState } from "react";
import TurnoCardMedico from "../../../components/cards/TurnoCardMedico";
import Modal from "../../../components/modals/Modal";
import { IconCalendar, IconClock } from "../../../components/icons/IconsMedico";
import { EmptyState } from "../../../components/utils/Utils";
import { esProximo } from "../../../components/utils/MedicoUtils";

const ESTADOS_POSIBLES = ["disponible", "reservado", "confirmado", "pendiente_confirmacion", "realizado", "cancelado"];

const MisTurnos = ({ turnos = [], loading, error, onActualizarTurno }) => {
    const [editando, setEditando] = useState(null);
    const [formEdit, setFormEdit] = useState({});
    const [viendoPaciente, setViendoPaciente] = useState(null);
    const [guardando, setGuardando] = useState(false);
    const [accionError, setAccionError] = useState("");

    const { proximos, historial } = useMemo(() => {
        return turnos.reduce(
            (groups, turno) => {
                if (esProximo(turno)) {
                    groups.proximos.push(turno);
                } else {
                    groups.historial.push(turno);
                }
                return groups;
            },
            { proximos: [], historial: [] },
        );
    }, [turnos]);

    const toDatetimeLocal = (value) => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
            return "";
        }
        const pad = (n) => String(n).padStart(2, "0");
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    const abrirEdicion = (turno) => {
        setAccionError("");
        setEditando(turno);
        setFormEdit({ fechaHora: toDatetimeLocal(turno.fechaHora), estado: turno.estado });
    };

    const guardarEdicion = async () => {
        setGuardando(true);
        setAccionError("");

        try {
            await onActualizarTurno(editando.id, {
                fechaHora: new Date(formEdit.fechaHora).toISOString(),
                estado: formEdit.estado.toUpperCase(),
            });
            setEditando(null);
        } catch (requestError) {
            setAccionError(requestError.message);
        } finally {
            setGuardando(false);
        }
    };

    const cambiarEstado = async (turno, nuevoEstado) => {
        setAccionError("");

        try {
            await onActualizarTurno(turno.id, { estado: nuevoEstado.toUpperCase() });
        } catch (requestError) {
            setAccionError(requestError.message);
        }
    };

    return (
        <div className="medico-section">
            <div className="medico-section__header">
                <div>
                    <p className="eyebrow">Agenda</p>
                    <h2>Mis turnos</h2>
                </div>
            </div>

            {error && <div className="patient-state patient-state--error">{error}</div>}
            {accionError && <div className="patient-state patient-state--error">{accionError}</div>}

            {loading ? (
                <div className="patient-state">
                    <div className="patient-state__loader" />
                    <p>Cargando turnos...</p>
                </div>
            ) : (
                <>
                    <div className="turnos-group">
                        <h3 className="turnos-group__title">Próximos · {proximos.length}</h3>
                        {proximos.length === 0 ? (
                            <EmptyState icon={<IconCalendar />} title="No tenés turnos próximos." />
                        ) : (
                            <div className="turnos-list">
                                {proximos.map((t) => (
                                    <TurnoCardMedico
                                        key={t.id}
                                        turno={t}
                                        acciones
                                        onVerPaciente={setViendoPaciente}
                                        onMarcarRealizado={(turno) => cambiarEstado(turno, "realizado")}
                                        onCancelar={(turno) => cambiarEstado(turno, "cancelado")}
                                        onEditar={abrirEdicion}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="turnos-group">
                        <h3 className="turnos-group__title">Historial · {historial.length}</h3>
                        {historial.length === 0 ? (
                            <EmptyState icon={<IconClock />} title="Sin historial de turnos." />
                        ) : (
                            <div className="turnos-list">
                                {historial.map((t) => (
                                    <TurnoCardMedico key={t.id} turno={t} acciones onVerPaciente={setViendoPaciente} onEditar={abrirEdicion} />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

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
                                    <option key={e} value={e}>
                                        {e.charAt(0).toUpperCase() + e.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <div className="modal-form__actions">
                            <button className="btn-ghost" onClick={() => setEditando(null)}>
                                Cancelar
                            </button>
                            <button className="primary-button" onClick={guardarEdicion} disabled={guardando}>
                                {guardando ? "Guardando..." : "Guardar cambios"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {viendoPaciente && (
                <Modal title="Historial del paciente" onClose={() => setViendoPaciente(null)}>
                    <div className="modal-placeholder">
                        <div className="modal-placeholder__avatar">{viendoPaciente.charAt(0)}</div>
                        <p className="modal-placeholder__name">{viendoPaciente}</p>
                        <span>El historial del paciente se implementará en la próxima etapa.</span>
                        <button className="primary-button" onClick={() => setViendoPaciente(null)}>
                            Cerrar
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default MisTurnos;
