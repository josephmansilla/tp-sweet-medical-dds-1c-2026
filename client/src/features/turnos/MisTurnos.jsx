import { useMemo } from "react";
import TurnoCard from "../../components/cards/TurnoCard";
import { IconCalendar } from "../../components/icons/IconsPaciente";
import { EmptyState } from "../../components/utils/Utils";

const isUpcoming = (turno) => {
    const fecha = new Date(turno.fechaHora);

    if (Number.isNaN(fecha.getTime())) {
        return !["realizado", "cancelado"].includes(turno.estado);
    }

    return fecha >= new Date() && !["realizado", "cancelado"].includes(turno.estado);
};

const MisTurnos = ({ turnos = [], loading, error, paciente }) => {
    const { proximos, historial } = useMemo(() => {
        return turnos.reduce(
            (groups, turno) => {
                if (isUpcoming(turno)) {
                    groups.proximos.push(turno);
                } else {
                    groups.historial.push(turno);
                }

                return groups;
            },
            { proximos: [], historial: [] },
        );
    }, [turnos]);

    return (
        <div className="patient-section">
            <div className="patient-section__header">
                <div>
                    <p className="eyebrow">Mi agenda</p>
                    <h2>Mis turnos</h2>
                </div>
            </div>

            {error && <div className="patient-state patient-state--error">{error}</div>}

            {!paciente && !loading && !error && (
                <div className="patient-state patient-state--error">
                    No se encontro un paciente asociado al usuario logueado.
                </div>
            )}

            {loading ? (
                <div className="patient-state">
                    <div className="patient-state__loader" />
                    <p>Cargando turnos...</p>
                </div>
            ) : (
                <>
                    <div className="turnos-group">
                        <h3 className="turnos-group__title">Proximos</h3>
                        {proximos.length === 0 ? (
                            <EmptyState
                                icon={<IconCalendar />}
                                title="No tenes turnos proximos."
                                subtitle='Reserva uno desde "Reservar turno".'
                            />
                        ) : (
                            <div className="turnos-list">
                                {proximos.map((t) => <TurnoCard key={t.id} turno={t} proximos />)}
                            </div>
                        )}
                    </div>

                    <div className="turnos-group">
                        <h3 className="turnos-group__title">Historial</h3>
                        {historial.length === 0 ? (
                            <EmptyState
                                icon={<IconCalendar />}
                                title="No hay turnos en el historial."
                            />
                        ) : (
                            <div className="turnos-list">
                                {historial.map((t) => <TurnoCard key={t.id} turno={t} />)}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default MisTurnos;
