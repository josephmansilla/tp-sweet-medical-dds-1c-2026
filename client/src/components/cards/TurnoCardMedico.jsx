import { IconCheck, IconClock, IconEdit, IconMapPin, IconUser, IconX } from "../icons/IconsMedico";
import { BadgeEstado, formatFechaHora } from "../utils/MedicoUtils";
import "./TurnoCardMedico.css";

const TurnoCardMedico = ({ turno, acciones = false, onVerPaciente, onConfirmar, onMarcarRealizado, onCancelar, onEditar }) => (
    <div className={`turno-card${acciones ? " turno-card--activo" : ""}`}>
        <div className="turno-card__header">
            <div className="turno-card__avatar">{turno.paciente ? turno.paciente.charAt(0) : "–"}</div>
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
            <span>
                <IconClock style={{ width: 16, height: 16 }} /> {formatFechaHora(turno.fechaHora)}
            </span>
            <span>
                <IconUser /> {turno.duracion} min · ${turno.costo.toLocaleString("es-AR")}
            </span>
        </div>

        {acciones && (
            <div className="turno-card__actions">
                {turno.paciente && (
                    <button
                        className="btn-ghost btn-ghost--patient"
                        onClick={() => onVerPaciente?.({
                            nombre: turno.paciente,
                            id: turno.pacienteId,
                            raw: turno.pacienteRaw,
                        })}
                    >
                        <IconUser /> Ver paciente
                    </button>
                )}
                <div className="turno-card__actions-right">
                    {turno.estado === "reservado" && (
                        <button
                            className="btn-icon btn-icon--confirm"
                            title="Confirmar turno"
                            onClick={() => onConfirmar?.(turno)}
                        >
                            <IconCheck />
                        </button>
                    )}
                    {(turno.estado === "confirmado" || turno.estado === "reservado") && (
                        <>
                            <button
                                className="btn-icon btn-icon--success"
                                title="Marcar como realizado"
                                onClick={() => onMarcarRealizado?.(turno)}
                            >
                                <IconCheck />
                            </button>
                            <button
                                className="btn-icon btn-icon--danger"
                                title="Cancelar turno"
                                onClick={() => onCancelar?.(turno)}
                            >
                                <IconX />
                            </button>
                        </>
                    )}
                    <button className="btn-icon" title="Editar" onClick={() => onEditar?.(turno)}>
                        <IconEdit />
                    </button>
                </div>
            </div>
        )}
    </div>
);

export default TurnoCardMedico;