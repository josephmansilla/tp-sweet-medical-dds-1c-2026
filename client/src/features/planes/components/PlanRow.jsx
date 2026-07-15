import { useState } from "react";
import { agregarCobertura, modificarCobertura } from "../../../api/apiResources";
import { CoberturaForm } from "./CoberturaForm";
import "./PlanRow.css";

const NIVEL_COBERTURA_LABELS = {
    TOTAL: "Total (100%)",
    PARCIAL: "Parcial",
    NO_CUBIERTA: "No cubierta",
};

const formatPorcentaje = (cob) => {
    if (cob.nivelCobertura === "TOTAL") return "100%";
    if (cob.nivelCobertura === "NO_CUBIERTA") return "–";
    if (cob.porcentaje != null) return `${Math.round(cob.porcentaje * 100)}%`;
    if (cob.tarifaFija != null) return `$${cob.tarifaFija}`;
    return "Parcial";
};

export const PlanRow = ({ plan, servicios, onCoberturaAgregada }) => {
    const [expanded, setExpanded] = useState(false);
    const [agregando, setAgregando] = useState(false);
    const [editandoServicioId, setEditandoServicioId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleAgregarCobertura = async (payload) => {
        setSaving(true);
        setError("");
        try {
            await agregarCobertura(plan.id, payload);
            setAgregando(false);
            onCoberturaAgregada();
        } catch (e) {
            setError(e.message || "Error al agregar cobertura.");
        } finally {
            setSaving(false);
        }
    };

    const handleModificarCobertura = async (payload, servicioId) => {
        setSaving(true);
        setError("");
        try {
            await modificarCobertura(plan.id, servicioId, payload);
            setEditandoServicioId(null);
            onCoberturaAgregada();
        } catch (e) {
            setError(e.message || "Error al modificar cobertura.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={`plan-row${expanded ? " plan-row--expanded" : ""}`}>
            <div className="plan-row__header" onClick={() => setExpanded((v) => !v)}>
                <div className="plan-row__info">
                    <span className="plan-row__nombre">{plan.nombre}</span>
                    <span className="plan-row__coberturas-count">
                        {plan.coberturas.length} cobertura{plan.coberturas.length !== 1 ? "s" : ""}
                    </span>
                </div>
                <div className="plan-row__chevron">{expanded ? "▲" : "▼"}</div>
            </div>

            {expanded && (
                <div className="plan-row__body">
                    {plan.coberturas.length === 0 && (
                        <p className="plan-row__empty">Sin coberturas configuradas.</p>
                    )}
                    {plan.coberturas.length > 0 && (
                        <table className="coberturas-table">
                            <thead>
                            <tr>
                                <th>Servicio</th>
                                <th>Nivel</th>
                                <th>Cobertura</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            {plan.coberturas.map((cob, i) => {
                                const servicio = cob.servicio;
                                const servicioId = servicio?._id || servicio?.id || cob.servicioId;
                                const servicioNombre = servicio?.nombre || servicios.find((s) => s.id === servicioId)?.nombre || "–";
                                return (
                                    <tr key={i}>
                                        <td>{servicioNombre}</td>
                                        <td>
                                                <span className={`nivel-badge nivel-badge--${(cob.nivelCobertura || "").toLowerCase()}`}>
                                                    {NIVEL_COBERTURA_LABELS[cob.nivelCobertura] || cob.nivelCobertura}
                                                </span>
                                        </td>
                                        <td>{formatPorcentaje(cob)}</td>
                                        <td>
                                            <button
                                                className="btn-ghost"
                                                style={{ fontSize: 12, padding: "4px 10px" }}
                                                onClick={() => setEditandoServicioId(editandoServicioId === servicioId ? null : servicioId)}
                                            >
                                                Editar
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            </tbody>
                        </table>
                    )}

                    {plan.coberturas.map((cob, i) => {
                        const servicioId = cob.servicio?._id || cob.servicio?.id || cob.servicioId;
                        if (editandoServicioId !== servicioId) return null;
                        const initial = {
                            servicioId,
                            nivelCobertura: cob.nivelCobertura || "PARCIAL",
                            porcentaje: cob.porcentaje != null ? String(Math.round(cob.porcentaje * 100)) : "",
                            tarifaFija: cob.tarifaFija != null ? String(cob.tarifaFija) : "",
                        };
                        return (
                            <div key={`edit-${i}`} className="plan-row__edit-form">
                                <p className="plan-row__edit-title">Editar cobertura</p>
                                <CoberturaForm
                                    servicios={servicios}
                                    initial={initial}
                                    onGuardar={handleModificarCobertura}
                                    onCancelar={() => setEditandoServicioId(null)}
                                />
                            </div>
                        );
                    })}

                    {error && <p className="plan-row__error">{error}</p>}

                    {agregando ? (
                        <div className="plan-row__add-form">
                            <p className="plan-row__edit-title">Nueva cobertura</p>
                            <CoberturaForm
                                servicios={servicios}
                                onGuardar={handleAgregarCobertura}
                                onCancelar={() => { setAgregando(false); setError(""); }}
                            />
                        </div>
                    ) : (
                        <button
                            className="btn-ghost plan-row__add-btn"
                            onClick={() => { setAgregando(true); setError(""); }}
                            disabled={saving}
                        >
                            + Agregar cobertura
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};
