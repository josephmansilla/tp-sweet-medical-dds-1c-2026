const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3000/sweetmedical/v1";

export const apiClient = async (path, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {}),
        },
        ...options,
    });

    const contentType = response.headers.get("content-type");
    const hasJsonResponse = contentType && contentType.includes("application/json");
    const data = hasJsonResponse ? await response.json() : null;

    if (!response.ok) {
        throw new Error(data?.error || data?.message || "No se pudo conectar con el servidor");
    }

    return data;
};