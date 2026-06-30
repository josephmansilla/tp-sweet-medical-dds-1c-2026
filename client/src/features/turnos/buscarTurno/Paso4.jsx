import { IconClock, IconMapPin } from "../../../components/icons/IconsPaciente";
import { BadgeCobertura } from "./BadgeCobertura";
import { getEntityId } from "../../layout/paciente/patientHelpers";
import {
    getCoberturaParaServicio,
    calcularCostoConCobertura,
    calcularTurnosNecesarios,
} from "./CoberturaUtils";

export function Paso4({
                                   selectedTurno,
                                   planPaciente,
                                   serviciosDelMedico,
                                   serviciosSeleccionados,
                                   onToggleServicio,
                                   onConfirmar,
                                   onReset,
                                   onBack,
                               }) {
    const resumen = serviciosSeleccionados.map((s) => {
        const cobertura = getCoberturaParaServicio(planPaciente, getEntityId(s));
        const { costoFinal, nivel, ahorro } = calcularCostoConCobertura(s, cobertura);
        return { servicio: s, cobertura, costoFinal, nivel, ahorro };
    });

    const totalCosto    = resumen.reduce((acc, r) => acc + r.costoFinal, 0);
    const totalAhorro   = resumen.reduce((acc, r) => acc + r.ahorro, 0);
    const totalMinutos  = serviciosSeleccionados.reduce((acc, s) => acc + (s.duracionEnMinutos ?? 30), 0);
    const turnosNecesarios = calcularTurnosNecesarios(serviciosSeleccionados);

    return (
        <div className="wizard-step-container">
            <div className="wizard-step-header">
                <div className="wizard-step-title">Paso 4: Elegí los servicios para tu turno</div>
                <button className="btn-ghost" onClick={onBack}>← Volver a horarios</button>
            </div>

            {/* Info del turno seleccionado */}
            <div className="turno-seleccionado-banner">
                <div className="turno-seleccionado-info">
                    <span><strong>Médico:</strong> {selectedTurno?.medico}</span>
                    <span><IconClock aria-hidden="true" /> {selectedTurno?.hora} · {selectedTurno?.fecha}</span>
                    <span><IconMapPin aria-hidden="true" /> {selectedTurno?.sede}</span>
                </div>
                {!planPaciente ? (
                    <p className="plan-aviso plan-aviso--sin-plan">
                        ⚠ No tenés un plan de cobertura activo. Los servicios se cobrarán a precio completo.
                    </p>
                ) : (
                    <p className="plan-aviso plan-aviso--con-plan">
                        ✓ Plan activo: <strong>{planPaciente.nombre}</strong>
                    </p>
                )}
            </div>

            {/* Lista de servicios */}
            {serviciosDelMedico.length === 0 ? (
                <p className="servicios-vacio">Este médico no tiene servicios registrados.</p>
            ) : (
                <div className="servicios-grid" role="group" aria-label="Servicios disponibles">
                    {serviciosDelMedico.map((servicio) => {
                        const sId = getEntityId(servicio);
                        const seleccionado = serviciosSeleccionados.some(
                            (s) => String(getEntityId(s)) === String(sId)
                        );
                        const cobertura = getCoberturaParaServicio(planPaciente, sId);
                        const { costoFinal, nivel } = calcularCostoConCobertura(servicio, cobertura);

                        return (
                            <button
                                key={sId}
                                className={`servicio-card ${seleccionado ? "servicio-card--selected" : ""}`}
                                onClick={() => onToggleServicio(servicio)}
                                aria-pressed={seleccionado}
                                aria-label={`${seleccionado ? "Deseleccionar" : "Seleccionar"} ${servicio.nombre}`}
                            >
                                <div className="servicio-card__check">{seleccionado ? "✓" : "+"}</div>
                                <div className="servicio-card__body">
                                    <p className="servicio-card__nombre">{servicio.nombre}</p>
                                    <p className="servicio-card__desc">{servicio.descripcion}</p>
                                    <div className="servicio-card__meta">
                                        <span className="servicio-card__duracion">
                                            <IconClock aria-hidden="true" /> {servicio.duracionEnMinutos} min
                                        </span>
                                        <span className="servicio-card__costo">
                                            {planPaciente ? (
                                                nivel === "TOTAL" ? (
                                                    <span className="costo-gratis">Gratis</span>
                                                ) : (
                                                    <>
                                                        <span className="costo-original">${(servicio.costoConsulta ?? 0).toLocaleString("es-AR")}</span>
                                                        <span className="costo-final"> ${costoFinal.toLocaleString("es-AR")}</span>
                                                    </>
                                                )
                                            ) : (
                                                <span className="costo-final">${(servicio.costoConsulta ?? 0).toLocaleString("es-AR")}</span>
                                            )}
                                        </span>
                                    </div>
                                    <BadgeCobertura nivel={cobertura ? nivel : "NO_CUBIERTA"} />
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Resumen */}
            {serviciosSeleccionados.length > 0 && (
                <ResumenReserva
                    resumen={resumen}
                    totalMinutos={totalMinutos}
                    totalCosto={totalCosto}
                    totalAhorro={totalAhorro}
                    turnosNecesarios={turnosNecesarios}
                    onConfirmar={onConfirmar}
                />
            )}

            <div className="wizard-step-footer">
                <button className="btn-ghost btn-ghost--danger" onClick={onReset}>Cancelar búsqueda</button>
            </div>
        </div>
    );
}

function ResumenReserva({ resumen, totalMinutos, totalCosto, totalAhorro, turnosNecesarios, onConfirmar }) {
    return (
        <div className="resumen-reserva">
            <p className="resumen-reserva__titulo">Resumen de la reserva</p>

            <div className="resumen-reserva__servicios">
                {resumen.map(({ servicio, costoFinal, nivel, ahorro }) => (
                    <div key={getEntityId(servicio)} className="resumen-item">
                        <span className="resumen-item__nombre">{servicio.nombre}</span>
                        <span className="resumen-item__duracion">{servicio.duracionEnMinutos} min</span>
                        <BadgeCobertura nivel={nivel} />
                        <span className="resumen-item__costo">
                            {nivel === "TOTAL"
                                ? <span className="costo-gratis">$0</span>
                                : `$${costoFinal.toLocaleString("es-AR")}`}
                            {ahorro > 0 && (
                                <span className="resumen-item__ahorro"> (ahorrás ${ahorro.toLocaleString("es-AR")})</span>
                            )}
                        </span>
                    </div>
                ))}
            </div>

            <div className="resumen-reserva__footer">
                <div className="resumen-totales">
                    <div className="resumen-total-fila">
                        <span>Tiempo total:</span>
                        <strong>{totalMinutos} min</strong>
                    </div>
                    <div className="resumen-total-fila resumen-total-turnos">
                        <span>Turnos necesarios:</span>
                        <strong className={turnosNecesarios > 1 ? "turnos-multiples" : ""}>
                            {turnosNecesarios} turno{turnosNecesarios > 1 ? "s" : ""}
                            {turnosNecesarios > 1 && (
                                <span className="turnos-aviso"> ⚠ Se ocuparán {turnosNecesarios} espacios consecutivos</span>
                            )}
                        </strong>
                    </div>
                    <div className="resumen-total-fila resumen-total-costo">
                        <span>Total a pagar:</span>
                        <strong>${totalCosto.toLocaleString("es-AR")}</strong>
                    </div>
                    {totalAhorro > 0 && (
                        <div className="resumen-total-fila resumen-ahorro-total">
                            <span>Ahorro total por cobertura:</span>
                            <strong className="costo-gratis">-${totalAhorro.toLocaleString("es-AR")}</strong>
                        </div>
                    )}
                </div>

                <button className="primary-button" onClick={onConfirmar}>
                    Confirmar reserva
                </button>
            </div>
        </div>
    );
}