import { IconShield } from "../../../../components/icons/IconsPaciente";
import "./ConfirmModal.css";

export const ConfirmModal = ({ plan, obraSocialNombre, onConfirmar, onCancelar, saving }) => (
    <div className="dir-modal-overlay" onClick={onCancelar}>
        <div className="dir-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dir-modal__icon">
                <IconShield />
            </div>
            <h3 className="dir-modal__title">Contratar plan</h3>
            <p className="dir-modal__body">
                ¿Confirmás la contratación de <strong>{plan.nombre}</strong>
                {obraSocialNombre ? <> de <strong>{obraSocialNombre}</strong></> : ""}?
            </p>
            {plan.coberturas?.length > 0 && (
                <ul className="dir-modal__coberturas">
                    {plan.coberturas.slice(0, 4).map((c, i) => (
                        <li key={i}>
                            <span className="dir-modal__servicio-nombre">
                                {c.servicio?.nombre || "Servicio"}
                            </span>
                            <span className={`dir-modal__nivel nivel--${(c.nivelCobertura || "").toLowerCase()}`}>
                                {c.nivelCobertura === "TOTAL"
                                    ? "100%"
                                    : c.nivelCobertura === "NO_CUBIERTA"
                                        ? "No cubierta"
                                        : c.porcentaje != null
                                            ? `${Math.round(c.porcentaje * 100)}%`
                                            : c.tarifaFija != null
                                                ? `$${c.tarifaFija}`
                                                : "Parcial"}
                            </span>
                        </li>
                    ))}
                    {plan.coberturas.length > 4 && (
                        <li className="dir-modal__more">
                            +{plan.coberturas.length - 4} coberturas más
                        </li>
                    )}
                </ul>
            )}
            <div className="dir-modal__actions">
                <button className="btn-ghost" onClick={onCancelar} disabled={saving}>
                    Cancelar
                </button>
                <button className="primary-button" onClick={onConfirmar} disabled={saving}>
                    {saving ? "Contratando..." : "Confirmar"}
                </button>
            </div>
        </div>
    </div>
);
