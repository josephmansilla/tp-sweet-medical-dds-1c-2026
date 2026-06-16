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
    const data = await apiClient("/medicos");
    return unwrapResponse(data);
};

export const getPacientes = async () => {
    const data = await apiClient("/pacientes");
    return unwrapResponse(data);
};

export const getTurnos = async () => {
    const data = await apiClient("/turnos/buscar");
    return unwrapResponse(data);
};

export const getSedes = async () => {
    const data = await apiClient("/sedes");
    return unwrapResponse(data);
};

export const getUsuarios = async () => {
    const data = await apiClient("/usuarios");
    return unwrapResponse(data);
};

export const getObrasSociales = async () => {
    const data = await apiClient("/obras-sociales");
    return unwrapResponse(data);
};

export const getPlanes = async () => {
    const data = await apiClient("/planes");
    return unwrapResponse(data);
};

export const getServicios = async () => {
    const data = await apiClient("/servicios");
    return unwrapResponse(data);
};