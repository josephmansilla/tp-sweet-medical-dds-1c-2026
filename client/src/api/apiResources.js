import { apiClient } from "./apiClient";

const unwrapResponse = (data) => {
    if (Array.isArray(data)) {
        return data;
    }

    if (Array.isArray(data?.data)) {
        return data.data;
    }

    if (Array.isArray(data?.items)) {
        return data.items;
    }

    if (Array.isArray(data?.results)) {
        return data.results;
    }

    return [];
};

export const getMedicos = async () => {
    const data = await apiClient.get("/medicos");
    return unwrapResponse(data);
};

export const getPacientes = async () => {
    const data = await apiClient.get("/pacientes");
    return unwrapResponse(data);
};

export const getTurnos = async () => {
    const data = await apiClient.get("/turnos/buscar");
    return unwrapResponse(data);
};

export const getTurnosDisponibles = async () => {
    const data = await apiClient.get("/turnos/disponibles");
    return unwrapResponse(data);
};

export const getSedes = async () => {
    const data = await apiClient.get("/sedes");
    return unwrapResponse(data);
};

export const getUsuarios = async () => {
    const data = await apiClient.get("/usuarios");
    return unwrapResponse(data);
};

export const getObrasSociales = async () => {
    const data = await apiClient.get("/obras-sociales");
    return unwrapResponse(data);
};

export const getPlanes = async () => {
    const data = await apiClient.get("/planes");
    return unwrapResponse(data);
};

export const getServicios = async () => {
    const data = await apiClient.get("/servicios");
    return unwrapResponse(data);
};

export const createServicio = async (servicio) => {
    return apiClient.post("/servicios", servicio);
};

export const updateServicio = async (servicioId, servicio) => {
    return apiClient.patch(`/servicios/${servicioId}`, servicio);
};

export const reservarTurno = async (turnoId, pacienteId) => {
    return apiClient.patch(`/turnos/${turnoId}`, {
        id_paciente: pacienteId,
        estado: "RESERVADO",
    });
};
