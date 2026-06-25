import { useState } from "react";
import Modal from "../../../components/modals/Modal";
import { IconPlus, IconSede } from "../../../components/icons/IconsMedico";
import { EmptyState } from "../../../components/utils/Utils";

const Sedes = ({ sedes = [], sedesDisponibles = [], loading, error, onAgregarSede }) => {
    const [modalAbierto, setModalAbierto] = useState(false);
    const [sedeSeleccionada, setSedeSeleccionada] = useState("");
    const [guardando, setGuardando] = useState(false);
    const [accionError, setAccionError] = useState("");

    const abrirModal = () => {
        setAccionError("");
        setSedeSeleccionada(sedesDisponibles[0]?.id || "");
        setModalAbierto(true);
    };

    const agregar = async () => {
        if (!sedeSeleccionada) {
            setAccionError("Seleccioná una sede para agregar.");
            return;
        }

        setGuardando(true);
        setAccionError("");

        try {
            await onAgregarSede(sedeSeleccionada);
            setModalAbierto(false);
        } catch (requestError) {
            setAccionError(requestError.message);
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="medico-section">
            <div className="medico-section__header">
                <div>
                    <p className="eyebrow">Ubicaciones</p>
                    <h2>Mis sedes</h2>
                </div>
                <button
                    className="primary-button"
                    onClick={abrirModal}
                    disabled={sedesDisponibles.length === 0}
                    title={sedesDisponibles.length === 0 ? "No hay sedes disponibles para agregar" : undefined}
                >
                    <IconPlus /> Agregar sede
                </button>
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
                    subtitle="Agregá una sede para empezar a trabajar en ella."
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

            {modalAbierto && (
                <Modal title="Agregar sede" onClose={() => setModalAbierto(false)}>
                    <div className="modal-form">
                        {accionError && <div className="patient-state patient-state--error">{accionError}</div>}
                        <label className="form-field">
                            <span>Sede</span>
                            <select
                                value={sedeSeleccionada}
                                onChange={(e) => setSedeSeleccionada(e.target.value)}
                            >
                                {sedesDisponibles.map((s) => (
                                    <option key={s.id} value={s.id}>{s.nombre}</option>
                                ))}
                            </select>
                        </label>
                        <div className="modal-form__actions">
                            <button className="btn-ghost" onClick={() => setModalAbierto(false)}>Cancelar</button>
                            <button className="primary-button" onClick={agregar} disabled={guardando}>
                                {guardando ? "Guardando..." : "Agregar"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default Sedes;