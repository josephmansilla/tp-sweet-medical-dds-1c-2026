import { useState } from "react";
import "./CoberturaForm.css";

const NIVEL_COBERTURA_LABELS = {
    TOTAL: "Total (100%)",
    PARCIAL: "Parcial",
    NO_CUBIERTA: "No cubierta",
};

const NIVEL_COBERTURA_OPTIONS = ["TOTAL", "PARCIAL", "NO_CUBIERTA"];

const EMPTY_COBERTURA = { servicioId: "", nivelCobertura: "PARCIAL", porcentaje: "80", tarifaFija: "" };

export const CoberturaForm = ({ servicios, onGuardar, onCancelar, initial = null }) => {
    const [form, setForm] = useState(initial ?? EMPTY_COBERTURA);

    const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

    const handleSubmit = () => {
        if (!form.servicioId) return alert("Seleccioná un servicio.");
        const payload = {
            servicio: form.servicioId,
            nivelCobertura: form.nivelCobertura,
        };
        if (form.nivelCobertura === "PARCIAL") {
            if (form.porcentaje !== "") payload.porcentaje = Number(form.porcentaje) / 100;
            if (form.tarifaFija !== "") payload.tarifaFija = Number(form.tarifaFija);
        }
        onGuardar(payload, form.servicioId);
    };

    return (
        <div className="planes-cobertura-form">
            <div className="form-row">
                <label className="form-field">
                    <span>Servicio</span>
                    <select value={form.servicioId} onChange={(e) => set("servicioId", e.target.value)}>
                        <option value="">Seleccioná un servicio...</option>
                        {servicios.map((s) => (
                            <option key={s.id} value={s.id}>{s.nombre}</option>
                        ))}
                    </select>
                </label>
                <label className="form-field">
                    <span>Nivel de cobertura</span>
                    <select value={form.nivelCobertura} onChange={(e) => set("nivelCobertura", e.target.value)}>
                        {NIVEL_COBERTURA_OPTIONS.map((n) => (
                            <option key={n} value={n}>{NIVEL_COBERTURA_LABELS[n]}</option>
                        ))}
                    </select>
                </label>
            </div>
            {form.nivelCobertura === "PARCIAL" && (
                <div className="form-row">
                    <label className="form-field">
                        <span>Porcentaje que cubre (0–100)</span>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={form.porcentaje}
                            onChange={(e) => set("porcentaje", e.target.value)}
                            placeholder="Ej: 80"
                        />
                    </label>
                    <label className="form-field">
                        <span>O tarifa fija que cubre ($)</span>
                        <input
                            type="number"
                            min="0"
                            value={form.tarifaFija}
                            onChange={(e) => set("tarifaFija", e.target.value)}
                            placeholder="Ej: 5000"
                        />
                    </label>
                </div>
            )}
            <div className="planes-cobertura-form__actions">
                <button className="btn-ghost" onClick={onCancelar}>Cancelar</button>
                <button className="primary-button" onClick={handleSubmit}>Guardar cobertura</button>
            </div>
        </div>
    );
};
