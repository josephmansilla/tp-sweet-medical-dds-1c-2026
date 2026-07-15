import { createContext, useContext } from "react";

const PatientContext = createContext(null);

export const usePatientContext = () => {
    const context = useContext(PatientContext);
    if (!context) {
        throw new Error("usePatientContext debe ser usado dentro de un PatientProvider");
    }
    return context;
};

export default PatientContext;
