const STORAGE_KEY = "sweetMedicalUser";

export const getStoredUser = () => {
    const storedUser = localStorage.getItem(STORAGE_KEY);

    if (!storedUser) {
        return null;
    }

    return JSON.parse(storedUser);
};

export const saveUser = (user) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
};

export const removeUser = () => {
    localStorage.removeItem(STORAGE_KEY);
};