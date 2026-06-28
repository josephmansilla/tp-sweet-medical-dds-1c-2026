import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiClient } from "../../../api/apiClient";
import MedicoSidebar from "../../../components/sidebars/medico/MedicoSidebar";
import Disponibilidad from "./Disponibilidad";
import MisTurnos from "./MisTurnos";
import Servicios from "./Servicios";
import {
    getEntityId,
    normalizeTurno,
    normalizeSede,
    normalizeServicio,
    normalizeDisponibilidad,
    resolveMedico,
} from "./medicoHelpers";
import "./MedicoLayout.css";

const MedicoLayout = ({ user, onLogout }) => {
    const { page } = useParams();
    const [activePage, setActivePage] = useState(page || "turnos");
    const [turnos, setTurnos] = useState([]);
    const [sedes, setSedes] = useState([]);
    const [servicios, setServicios] = useState([]);
    const [disponibilidades, setDisponibilidades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [medicoActual, setMedicoActual] = useState(null);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [medicosRes, turnosRes, sedesRes, serviciosRes, disponibilidadesRes] = await Promise.all([
                apiClient.get("/medicos"),
                apiClient.get("/turnos/buscar?limit=500"),
                apiClient.get("/sedes"),
                apiClient.get("/servicios"),
                apiClient.get("/disponibilidades"),
            ]);

            const medicosData = Array.isArray(medicosRes?.data) ? medicosRes.data : (Array.isArray(medicosRes) ? medicosRes : []);
            const turnosData = Array.isArray(turnosRes?.data) ? turnosRes.data : (Array.isArray(turnosRes) ? turnosRes : []);
            const sedesData = Array.isArray(sedesRes?.data) ? sedesRes.data : (Array.isArray(sedesRes) ? sedesRes : []);
            const serviciosData = Array.isArray(serviciosRes?.data) ? serviciosRes.data : (Array.isArray(serviciosRes) ? serviciosRes : []);
            const disponibilidadesData = Array.isArray(disponibilidadesRes?.data) ? disponibilidadesRes.data : (Array.isArray(disponibilidadesRes) ? disponibilidadesRes : []);

            const matchedMedico = resolveMedico(medicosData, user);
            setMedicoActual(matchedMedico);

            if (!matchedMedico) {
                console.warn("No se encontró un médico asociado al usuario actual:", user);
                setTurnos([]);
                setSedes(sedesData.map(normalizeSede));
                setServicios(serviciosData.map(normalizeServicio));
                setDisponibilidades([]);
                return;
            }

            const matchedMedicoId = getEntityId(matchedMedico);

            const filteredTurnos = turnosData
                .filter((turno) => {
                    if (!turno) return false;
                    return getEntityId(turno.id_medico) === matchedMedicoId;
                })
                .map(normalizeTurno);

            const filteredDisponibilidades = disponibilidadesData
                .filter((disp) => {
                    if (!disp) return false;
                    return getEntityId(disp.medico) === matchedMedicoId;
                })
                .map(normalizeDisponibilidad);

            setTurnos(filteredTurnos);
            setSedes(sedesData.map(normalizeSede));
            setServicios(serviciosData.map(normalizeServicio));
            setDisponibilidades(filteredDisponibilidades);
        } catch (err) {
            console.error("Error cargando datos del médico:", err);
            setError("No se pudieron cargar los datos. Por favor, intente nuevamente más tarde.");
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        if (page) {
            setActivePage(page);
        }
    }, [page]);

    const handleDataChange = () => {
        loadData();
    };

    return (
        <div className="medico-layout">
            <MedicoSidebar activePage={activePage} onNavigate={setActivePage} user={user} onLogout={onLogout} />
            <main className="medico-layout__main">
                {activePage === "turnos" && (
                    <MisTurnos
                        turnos={turnos}
                        loading={loading}
                        error={error}
                        medico={medicoActual}
                        onTurnoModificado={handleDataChange}
                    />
                )}
                {activePage === "disponibilidad" && (
                    <Disponibilidad
                        disponibilidades={disponibilidades}
                        sedes={sedes}
                        loading={loading}
                        error={error}
                        medico={medicoActual}
                        onDisponibilidadModificada={handleDataChange}
                    />
                )}
                {activePage === "servicios" && (
                    <Servicios
                        servicios={servicios}
                        loading={loading}
                        error={error}
                        medico={medicoActual}
                        onServicioModificado={handleDataChange}
                    />
                )}
            </main>
        </div>
    );
};

export default MedicoLayout;