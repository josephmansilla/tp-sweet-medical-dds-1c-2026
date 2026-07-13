import { useState } from "react";
import { IconShield, IconCheck } from "../../../../components/icons/IconsPaciente";
import "./PlanCard.css";

export const PlanCard = ({ plan, obraSocialNombre, esActual, onContratar }) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className={`dir-plan-card${esActual ? " dir-plan-card--actual" : ""}`}>
            <div className="dir-plan-card__top">
                <div className="dir-plan-card__avatar">
                    <IconShield />
                </div>
                <div className="dir-plan-card__body">
                    <p className="dir-card__name">{plan.nombre}</p>
                    {obraSocialNombre && (
                        <p className="dir-card__sub">{obraSocialNombre}</p>
                    )}
                    <p className="dir-card__meta">
                        {plan.coberturas?.length || 0} cobertura{plan.coberturas?.length !== 1 ? "s" : ""}
                    </p>
                </div>
                <div className="dir-plan-card__actions">
                    {esActual ? (
                        <span className="dir-plan-card__badge-actual">
                            <IconCheck /> Plan actual
                        </span>
                    ) : (
                        <button
                            className="primary-button dir-plan-card__btn-contratar"
                            onClick={() => onContratar(plan)}
                        >
                            Contratar
                        </button>
                    )}
                    {plan.coberturas?.length > 0 && (
                        <button
                            className="btn-ghost dir-plan-card__btn-ver"
                            onClick={() => setExpanded((v) => !v)}
                        >
                            {expanded ? "Ocultar" : "Ver coberturas"}
                        </button>
                    )}
                </div>
            </div>

            {expanded && plan.coberturas?.length > 0 && (
                <div className="dir-plan-card__coberturas">
                    <table className="dir-cob-table">
                        <thead>
                        <tr>
                            <th>Servicio</th>
                            <th>Nivel</th>
                            <th>Cobertura</th>
                        </tr>
                        </thead>
                        <tbody>
                        {plan.coberturas.map((c, i) => (
                            <tr key={i}>
                                <td>{c.servicio?.nombre || "–"}</td>
                                <td>
                                        <span className={`dir-nivel-badge dir-nivel-badge--${(c.nivelCobertura || "").toLowerCase()}`}>
                                            {c.nivelCobertura === "TOTAL"
                                                ? "Total"
                                                : c.nivelCobertura === "NO_CUBIERTA"
                                                    ? "No cubierta"
                                                    : "Parcial"}
                                        </span>
                                </td>
                                <td>
                                    {c.nivelCobertura === "TOTAL"
                                        ? "100%"
                                        : c.nivelCobertura === "NO_CUBIERTA"
                                            ? "–"
                                            : c.porcentaje != null
                                                ? `${Math.round(c.porcentaje * 100)}%`
                                                : c.tarifaFija != null
                                                    ? `$${c.tarifaFija}`
                                                    : "Parcial"}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};
