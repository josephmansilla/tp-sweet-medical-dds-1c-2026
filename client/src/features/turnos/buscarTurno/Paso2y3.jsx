import { IconClock, IconMapPin } from "../../../components/icons/IconsPaciente";

export function Paso2({ availableDates, onSelectDate, onReset, onBack }) {
    return (
        <div className="wizard-step-container">
            <div className="wizard-step-header">
                <div className="wizard-step-title">Paso 2: Seleccioná una fecha disponible</div>
                <button className="btn-ghost" onClick={onBack}>← Volver atrás</button>
            </div>

            <div className="dates-grid" role="list" aria-label="Fechas disponibles">
                {availableDates.map((date) => (
                    <button
                        key={date}
                        className="date-card"
                        role="listitem"
                        aria-label={`Seleccionar fecha ${date}`}
                        onClick={() => onSelectDate(date)}
                    >
                        <IconClock aria-hidden="true" />
                        <span>{date}</span>
                    </button>
                ))}
            </div>

            <div className="wizard-step-footer">
                <button className="btn-ghost btn-ghost--danger" onClick={onReset}>Cancelar búsqueda</button>
            </div>
        </div>
    );
}

export function Paso3({ selectedDate, turnos, onSelectTurno, onReset, onBack }) {
    return (
        <div className="wizard-step-container">
            <div className="wizard-step-header">
                <div className="wizard-step-title">Paso 3: Elegí el horario para el {selectedDate}</div>
                <button className="btn-ghost" onClick={onBack}>← Volver a fechas</button>
            </div>

            <div className="disponibilidad-grid" role="list" aria-label="Horarios disponibles">
                {turnos.map((t) => (
                    <div key={t.id} className="disponibilidad-card" role="listitem">
                        <div className="disponibilidad-card__top">
                            <div className="turno-card__avatar" aria-hidden="true">
                                {t.medico.split(" ").pop().charAt(0)}
                            </div>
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
                            onClick={() => onSelectTurno(t)}
                            aria-label={`Seleccionar turno con ${t.medico} a las ${t.hora} en ${t.sede}`}
                        >
                            Seleccionar
                        </button>
                    </div>
                ))}
            </div>

            <div className="wizard-step-footer">
                <button className="btn-ghost btn-ghost--danger" onClick={onReset}>Cancelar búsqueda</button>
            </div>
        </div>
    );
}