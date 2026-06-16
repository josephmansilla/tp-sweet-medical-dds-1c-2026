import { useState } from "react";
import "./ServiciosForm.css";

const ServiciosForm = ({ initialValue, onCancel, onSubmit, saving }) => {
    const [form, setForm] = useState({
        nombre: initialValue?.nombre || "",
        descripcion: initialValue?.descripcion || "",
        activo: initialValue?.activo ?? true,
    });

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit(form);
    };

    return (
        <form className="servicios-form" onSubmit={handleSubmit}>
            <div className="servicios-form__header">
                <div>
                    <p>{initialValue ? "Editar" : "Nuevo"}</p>
                    <h2>{initialValue ? "Editar servicio" : "Nuevo servicio"}</h2>
                </div>

                <button type="button" onClick={onCancel}>
                    ×
                </button>
            </div>

            <label className="servicios-form__field">
                <span>Nombre</span>
                <input
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    placeholder="Cardiología"
                    required
                />
            </label>

            <label className="servicios-form__field">
                <span>Descripción</span>
                <textarea
                    name="descripcion"
                    value={form.descripcion}
                    onChange={handleChange}
                    placeholder="Descripción breve del servicio"
                    rows="5"
                />
            </label>

            <label className="servicios-form__checkbox">
                <input
                    type="checkbox"
                    name="activo"
                    checked={form.activo}
                    onChange={handleChange}
                />
                <span>Servicio activo</span>
            </label>

            <div className="servicios-form__actions">
                <button type="button" className="secondary-button" onClick={onCancel}>
                    Cancelar
                </button>

                <button type="submit" className="primary-button" disabled={saving}>
                    {saving ? "Guardando..." : "Guardar"}
                </button>
            </div>
        </form>
    );
};

export default ServiciosForm;