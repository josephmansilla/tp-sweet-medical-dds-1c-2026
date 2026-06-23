import { IconSede } from "../../../components/icons/IconsMedico";
import { EmptyState } from "../../../components/utils/Utils";

const Sedes = ({ sedes = [], loading, error }) => {
    return (
        <div className="medico-section">
            <div className="medico-section__header">
                <div>
                    <p className="eyebrow">Ubicaciones</p>
                    <h2>Mis sedes</h2>
                </div>
            </div>

            {error && (
                <div className="patient-state patient-state--error">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="patient-state">
                    <div className="patient-state__loader" />
                    <p>Cargando sedes...</p>
                </div>
            ) : sedes.length === 0 ? (
                <EmptyState
                    icon={<IconSede />}
                    title="No tenés sedes asignadas."
                    subtitle="Las sedes asociadas a tus disponibilidades aparecerán aquí."
                />
            ) : (
                <div className="sedes-grid">
                    {sedes.map((sede) => (
                        <div key={sede.id} className="franja-card">
                            <div className="franja-card__sede">
                                <IconSede />
                                <span>{sede.nombre}</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Sedes;