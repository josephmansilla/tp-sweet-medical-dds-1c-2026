import { apiClient } from "./apiClient";

export const login = async (username, password) => {
    return apiClient.post("/auth/login", { username, password });
};
