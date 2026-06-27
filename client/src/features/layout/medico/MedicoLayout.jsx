import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    actualizarDisponibilidad,
    actualizarTurno,
    agregarServicioAMedico,
    crearDisponibilidad,
    eliminarDisponibilidad,
    getDisponibilidades,
    getMedicos,
    getSedes,
    getServicios,
    getTurnos,
    aceptarCambioFecha,
    proponerCambioFecha,
    rechazarCambioFecha,
} from "../../../api/apiResources";
import MedicoSidebar from "../../../components/sidebars/medico/MedicoSidebar";
import Disponibilidad from "./Disponibilidad";
import MisTurnos from "./MisTurnos";
import Servicios from "./Servicios";
import "./MedicoLayout.css";

const DIA_SEMANA_UI_A_BACKEND = {
    Lunes: "LUNES",
    Martes: "MARTES",
    Miércoles: "MIERCOLES",
    Jueves: "JUEVES",
    Viernes: "VIERNES",
    Sábado: "SABADO",
    Domingo: "DOMINGO",
};

const DIA_SEMANA_BACKEND_A_UI = Object.fromEntries(
    Object.entries(DIA_SEMANA_UI_A_BACKEND).map(([ui, backend]) => [backend, ui])
);

const toBackendTime = (value) => {
    if (!value) return value;
    return /^\d{2}:\d{2}$/.test(value) ? `${value}:00` : value;
};

const getEntityId = (entity) => entity?._id || entity?.id || entity;

const getNombreCompleto = (entity, fallback = "Sin nombre") => {
    if (!entity || typeof entity !== "object") {
        return fallback;
    }

    return [entity.nombre, entity.apellido].filter(Boolean).join(" ") || entity.name || fallback;
};

const formatSede = (sede) => {
    if (!sede || typeof sede !== "object") {
        return "Sede sin asignar";
    }

    return sede.nombre || "Sede sin asignar";
};

const normalizeTurno = (turno) => ({
    id: getEntityId(turno),
    paciente: turno.paciente ? getNombreCompleto(turno.paciente, null) : null,
    sede: formatSede(turno.sede),
    fechaHora: turno.fechaHora,
    duracion: turno.duracion,
    costo: turno.costo || 0,
    estado: String(turno.estado || "").toLowerCase(),
    medicoId: getEntityId(turno.id_medico),
});

const normalizeSede = (sede) => ({
    id: getEntityId(sede),
    nombre: sede.nombre || "Sede sin nombre",
});

const normalizeServicio = (servicio) => ({
    id: getEntityId(servicio),
    nombre: servicio.nombre || "Servicio sin nombre",
    tipoServicio: servicio.tipoServicio || "",
    duracionEnMinutos: servicio.duracionEnMinutos ?? null,
    costoConsulta: servicio.costoConsulta ?? null,
});

const normalizeDisponibilidad = (disponibilidad) => ({
    id: getEntityId(disponibilidad),
    diaSemana: DIA_SEMANA_BACKEND_A_UI[disponibilidad.diaSemana] || disponibilidad.diaSemana,
    horaDesde: disponibilidad.horaDesde,
    horaHasta: disponibilidad.horaHasta,
    sedeId: getEntityId(disponibilidad.sede),
});

const resolveMedico = (medicos, user) => {
    const userId = user?.medicoId || user?.id || user?._id;
    const username = user?.username?.toLowerCase();
    const displayName = user?.displayName?.toLowerCase();

    return (
        medicos.find((medico) => {
            const medicoId = getEntityId(medico);
            const usuario = medico.usuario;
            const usuarioId = getEntityId(usuario);
            const nombreCompleto = getNombreCompleto(medico, "").toLowerCase();

            return (
                medicoId === userId ||
                usuarioId === userId ||
                usuario?.username?.toLowerCase() === username ||
                nombreCompleto === displayName
            );
        }) || null
    );
};

const MedicoLayout = ({ user, onLogout }) => {
    const { page: currentPage } = useParams();
    const navigate = useNavigate();
    const onNavigate = (page) => navigate(`/medico/${page}`);

    const [data, setData] = useState({
        medico: null,
        sedes: [],
        servicios: [],
        turnos: [],
        disponibilidades: [],
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [medicos, sedes, servicios, turnos] = await Promise.all([
                getMedicos(),
                getSedes(),
                getServicios(),
                getTurnos(),
            ]);
            const medico = resolveMedico(medicos, user);
            const medicoId = getEntityId(medico);
            const disponibilidades = medicoId ? await getDisponibilidades(medicoId) : [];

            setData({
                medico,
                sedes: sedes.map(normalizeSede),
                servicios: servicios.map(normalizeServicio),
                turnos: turnos.map(normalizeTurno),
                disponibilidades: disponibilidades.map(normalizeDisponibilidad),
            });
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]);

    const medicoId = getEntityId(data.medico);

    const turnosMedico = useMemo(() => {
        if (!medicoId) return [];
        return data.turnos.filter((turno) => turno.medicoId === medicoId);
    }, [data.turnos, medicoId]);

    const serviciosMedico = useMemo(() => {
        const serviciosAsignados = Array.isArray(data.medico?.servicios) ? data.medico.servicios : [];
        return serviciosAsignados.map(normalizeServicio);
    }, [data.medico]);

    const serviciosDisponibles = useMemo(() => {
        const idsAsignados = new Set(serviciosMedico.map((servicio) => servicio.id));
        return data.servicios.filter((servicio) => !idsAsignados.has(servicio.id));
    }, [data.servicios, serviciosMedico]);

    const handleActualizarTurno = async (turnoId, cambios) => {
        await actualizarTurno(turnoId, cambios);
        await loadData();
    };

    const handleCrearDisponibilidad = async (form) => {
        if (!medicoId) {
            throw new Error("No se encontró un médico asociado al usuario logueado.");
        }
        await crearDisponibilidad(medicoId, {
            diaSemana: DIA_SEMANA_UI_A_BACKEND[form.diaSemana] || form.diaSemana,
            horaDesde: toBackendTime(form.horaDesde),
            horaHasta: toBackendTime(form.horaHasta),
            sede: form.sede,
        });
        await loadData();
    };

    const handleEditarDisponibilidad = async (disponibilidadId, form) => {
        if (!medicoId) {
            throw new Error("No se encontró un médico asociado al usuario logueado.");
        }
        await actualizarDisponibilidad(medicoId, disponibilidadId, {
            diaSemana: DIA_SEMANA_UI_A_BACKEND[form.diaSemana] || form.diaSemana,
            horaDesde: toBackendTime(form.horaDesde),
            horaHasta: toBackendTime(form.horaHasta),
            sede: form.sede,
        });
        await loadData();
    };

    const handleEliminarDisponibilidad = async (item) => {
        if (!medicoId) {
            throw new Error("No se encontró un médico asociado al usuario logueado.");
        }
        await eliminarDisponibilidad(medicoId, item.id, {
            id: item.id,
            diaSemana: DIA_SEMANA_UI_A_BACKEND[item.diaSemana] || item.diaSemana,
            horaDesde: toBackendTime(item.horaDesde),
            horaHasta: toBackendTime(item.horaHasta),
            sede: item.sedeId,
        });
        await loadData();
    };

    const handleAgregarServicio = async (servicioId) => {
        if (!medicoId) {
            throw new Error("No se encontró un médico asociado al usuario logueado.");
        }
        await agregarServicioAMedico(medicoId, servicioId);
        await loadData();
    };

    const handleProponerCambio = async (turno, fechaHora) => {
        await proponerCambioFecha(turno.id, fechaHora, getEntityId(data.medico), null);
        await loadData();
    };

    const handleAceptarCambio = async (turno) => {
        await aceptarCambioFecha(turno.id, getEntityId(data.medico), null);
        await loadData();
    };

    const handleRechazarCambio = async (turno) => {
        await rechazarCambioFecha(turno.id, getEntityId(data.medico), null);
        await loadData();
    };

    const renderPage = () => {
        if (currentPage === "disponibilidad") {
            return (
                <Disponibilidad
                    disponibilidades={data.disponibilidades}
                    sedes={data.sedes}
                    loading={loading}
                    error={error}
                    onCrear={handleCrearDisponibilidad}
                    onEditar={handleEditarDisponibilidad}
                    onEliminar={handleEliminarDisponibilidad}
                />
            );
        }

        if (currentPage === "servicios") {
            return (
                <Servicios
                    servicios={serviciosMedico}
                    serviciosDisponibles={serviciosDisponibles}
                    loading={loading}
                    error={error}
                    onAgregarServicio={handleAgregarServicio}
                />
            );
        }

        return (
            <MisTurnos
                turnos={turnosMedico}
                loading={loading}
                error={error}
                onActualizarTurno={handleActualizarTurno}
                onProponerCambio={handleProponerCambio}
                onAceptarCambio={handleAceptarCambio}
                onRechazarCambio={handleRechazarCambio}
            />
        );
    };

    return (
        <div className="medico-layout">
            <MedicoSidebar currentPage={currentPage} onNavigate={onNavigate} user={user} onLogout={onLogout} />
            <main className="medico-layout__main">{renderPage()}</main>
        </div>
    );
};

export default MedicoLayout;