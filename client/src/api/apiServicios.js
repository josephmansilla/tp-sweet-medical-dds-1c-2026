import { apiClient } from "./apiClient";

export const getServicios = async () => {
    const data = await apiClient("/servicios");
    return Array.isArray(data) ? data : data?.data || data?.items || [];
};

export const createServicio = async (servicio) => {
    return apiClient("/servicios", {
        method: "POST",
        body: JSON.stringify(servicio),
    });
};

export const updateServicio = async (servicioId, servicio) => {
    return apiClient(`/servicios/${servicioId}`, {
        method: "PATCH",
        body: JSON.stringify(servicio),
    });
};