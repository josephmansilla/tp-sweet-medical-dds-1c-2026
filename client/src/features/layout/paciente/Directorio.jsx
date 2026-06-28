import { useState } from "react";
import {
    IconActivity,
    IconBuilding,
    IconChevronRight,
    IconSearch,
    IconStethoscope,
    IconUser,
} from "../../../components/icons/IconsPaciente";
import PatientState from "./PatientState";
import { mSafe } from "./patientHelpers";
import "./Directorio.css";

const DIR_TABS = [
    { key: "medicos", label: "Medicos", icon: <IconUser /> },
    { key: "sedes", label: "Sedes", icon: <IconBuilding /> },
    { key: "servicios", label: "Servicios", icon: <IconActivity /> },
];

const Directorio = ({ medicos, sedes, servicios, loading, error }) => {
    const [tab, setTab] = useState("medicos");
    const [query, setQuery] = useState("");

    const medicosFiltrados = medicos.filter(
        (m) =>
            m.nombre.toLowerCase().includes(query.toLowerCase()) ||
            m.especialidad.toLowerCase().includes(query.toLowerCase()),
    );
    const sedesFiltradas = sedes.filter(
        (s) =>
            mSafe(s.nombre).includes(query.toLowerCase()) ||
            mSafe(s.direccion).includes(query.toLowerCase()),
    );
    const serviciosFiltrados = servicios.filter(
        (s) =>
            s.nombre.toLowerCase().includes(query.toLowerCase()) ||
            s.descripcion.toLowerCase().includes(query.toLowerCase()),
    );

    return (
        <div className="patient-section">
            <div className="patient-section__header">
                <div>
                    <p className="eyebrow">Explorar</p>
                    <h2>Medicos y sedes</h2>
                </div>
            </div>

            <div className="search-bar">
                <IconSearch />
                <input
                    type="text"
                    placeholder={`Buscar ${tab}...`}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                    }}
                />
            </div>

            <div className="dir-tabs">
                {DIR_TABS.map((t) => (
                    <button
                        key={t.key}
                        className={`dir-tab${tab === t.key ? " dir-tab--active" : ""}`}
                        onClick={() => {
                            setTab(t.key);
                            setQuery("");
                        }}
                    >
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            <PatientState error={error} loading={loading} />

            {!loading && tab === "medicos" && (
                <div className="dir-grid">
                    {medicosFiltrados.map((m) => (
                        <div key={m.id} className="dir-card">
                            <div className="dir-card__avatar">{m.nombre.split(" ").pop().charAt(0)}</div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{m.nombre}</p>
                                <p className="dir-card__sub">{m.especialidad}</p>
                                <p className="dir-card__meta">{m.sedes.map((s) => `Sede ${s}`).join(" - ")}</p>
                            </div>
                            <div className="dir-card__rating">{m.rating !== "-" ? `* ${m.rating}` : ""}</div>
                            <button className="dir-card__cta">
                                <IconChevronRight />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {!loading && tab === "sedes" && (
                <div className="dir-grid">
                    {sedesFiltradas.map((s) => (
                        <div key={s.id} className="dir-card">
                            <div className="dir-card__avatar dir-card__avatar--building">
                                <IconBuilding />
                            </div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{s.nombre}</p>
                                <p className="dir-card__sub">{s.direccion}</p>
                                <p className="dir-card__meta">{s.servicios} servicios - {s.telefono}</p>
                            </div>
                            <button className="dir-card__cta">
                                <IconChevronRight />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {!loading && tab === "servicios" && (
                <div className="dir-grid">
                    {serviciosFiltrados.map((s) => (
                        <div key={s.id} className="dir-card">
                            <div className="dir-card__avatar dir-card__avatar--service">
                                <IconStethoscope />
                            </div>
                            <div className="dir-card__body">
                                <p className="dir-card__name">{s.nombre}</p>
                                <p className="dir-card__sub">{s.descripcion}</p>
                                <p className="dir-card__meta">{s.medicos} medicos disponibles</p>
                            </div>
                            <button className="dir-card__cta">
                                <IconChevronRight />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Directorio;
