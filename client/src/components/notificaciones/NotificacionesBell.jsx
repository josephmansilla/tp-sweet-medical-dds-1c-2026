import { useCallback, useEffect, useRef, useState } from "react";
import {
    getNotificacionesNoLeidas,
    getNotificacionesLeidas,
    marcarNotificacionLeida,
} from "../../api/apiResources";
import "./NotificacionesBell.css";

const POLL_MS = 30000;

const IconBell = () => (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
);

const getId = (notificacion) => notificacion?._id ?? notificacion?.id;

const formatearFecha = (valor) => {
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return "";
    return fecha.toLocaleString("es-AR", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const NotificacionesBell = ({ user }) => {
    const usuarioId = user?.id;
    const [abierto, setAbierto] = useState(false);
    const [tab, setTab] = useState("no-leidas");
    const [noLeidas, setNoLeidas] = useState([]);
    const [leidas, setLeidas] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const contenedorRef = useRef(null);

    const cargarNoLeidas = useCallback(async () => {
        if (!usuarioId) return;
        try {
            const data = await getNotificacionesNoLeidas(usuarioId);
            setNoLeidas(data);
        } catch (e) {
            // El conteo se reintenta en el proximo poll, no mostramos error ruidoso.
        }
    }, [usuarioId]);

    const cargarTodo = useCallback(async () => {
        if (!usuarioId) return;
        setCargando(true);
        setError("");
        try {
            const [sinLeer, yaLeidas] = await Promise.all([
                getNotificacionesNoLeidas(usuarioId),
                getNotificacionesLeidas(usuarioId),
            ]);
            setNoLeidas(sinLeer);
            setLeidas(yaLeidas);
        } catch (e) {
            setError("No se pudieron cargar las notificaciones.");
        } finally {
            setCargando(false);
        }
    }, [usuarioId]);

    // Conteo inicial + polling para mantener el badge actualizado.
    useEffect(() => {
        cargarNoLeidas();
        const intervalo = setInterval(cargarNoLeidas, POLL_MS);
        return () => clearInterval(intervalo);
    }, [cargarNoLeidas]);

    // Al abrir el panel traemos ambas listas.
    useEffect(() => {
        if (abierto) cargarTodo();
    }, [abierto, cargarTodo]);

    // Cerrar al hacer click fuera del panel.
    useEffect(() => {
        if (!abierto) return;
        const handleClick = (e) => {
            if (contenedorRef.current && !contenedorRef.current.contains(e.target)) {
                setAbierto(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [abierto]);

    const handleMarcarLeida = async (notificacion) => {
        const id = getId(notificacion);
        if (!id) return;
        try {
            await marcarNotificacionLeida(id);
            await cargarTodo();
        } catch (e) {
            setError("No se pudo marcar la notificación como leída.");
        }
    };

    if (!usuarioId) return null;

    const cantidadNoLeidas = noLeidas.length;
    const lista = tab === "no-leidas" ? noLeidas : leidas;

    return (
        <div className="notif-bell" ref={contenedorRef}>
            <button
                type="button"
                className="notif-bell__boton"
                onClick={() => setAbierto((v) => !v)}
                aria-label="Notificaciones"
                aria-expanded={abierto}
            >
                <IconBell />
                {cantidadNoLeidas > 0 && (
                    <span className="notif-bell__badge">{cantidadNoLeidas > 9 ? "9+" : cantidadNoLeidas}</span>
                )}
            </button>

            {abierto && (
                <div className="notif-bell__panel" role="dialog" aria-label="Panel de notificaciones">
                    <div className="notif-bell__header">
                        <h3>Notificaciones</h3>
                        <div className="notif-bell__tabs">
                            <button
                                className={`notif-bell__tab${tab === "no-leidas" ? " notif-bell__tab--activa" : ""}`}
                                onClick={() => setTab("no-leidas")}
                            >
                                No leídas {cantidadNoLeidas > 0 && `(${cantidadNoLeidas})`}
                            </button>
                            <button
                                className={`notif-bell__tab${tab === "leidas" ? " notif-bell__tab--activa" : ""}`}
                                onClick={() => setTab("leidas")}
                            >
                                Leídas
                            </button>
                        </div>
                    </div>

                    <div className="notif-bell__lista">
                        {cargando ? (
                            <div className="notif-bell__estado">
                                <div className="notif-bell__loader" />
                                <span>Cargando...</span>
                            </div>
                        ) : error ? (
                            <div className="notif-bell__estado notif-bell__estado--error">{error}</div>
                        ) : lista.length === 0 ? (
                            <div className="notif-bell__estado">
                                {tab === "no-leidas" ? "No tenés notificaciones sin leer." : "No hay notificaciones leídas."}
                            </div>
                        ) : (
                            lista.map((n) => (
                                <div
                                    key={getId(n)}
                                    className={`notif-bell__item${n.leida ? " notif-bell__item--leida" : ""}`}
                                >
                                    <p className="notif-bell__mensaje">{n.mensaje}</p>
                                    <div className="notif-bell__pie">
                                        <span className="notif-bell__fecha">{formatearFecha(n.horaEntrega ?? n.createdAt)}</span>
                                        {!n.leida && (
                                            <button
                                                className="notif-bell__marcar"
                                                onClick={() => handleMarcarLeida(n)}
                                            >
                                                Marcar como leída
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificacionesBell;
