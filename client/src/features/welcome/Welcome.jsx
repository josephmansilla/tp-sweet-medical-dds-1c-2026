import { useNavigate } from "react-router-dom";
import "./Welcome.css";

const Welcome = () => {
    const navigate = useNavigate();

    return (
        <main className="welcome-page">
            <section className="welcome-card">
                <img
                    src="/logo192.png"
                    alt="Logo Sweet Medical"
                    className="welcome-card__logo"
                />
                <p className="welcome-card__eyebrow">Sweet Medical</p>
                <h1>Gestioná tu centro médico de forma simple.</h1>
                <p className="welcome-card__description">
                    Administrá servicios, médicos, pacientes y turnos desde un único panel.
                </p>

                <div className="welcome-card__actions">
                    <button
                        type="button"
                        className="primary-button"
                        onClick={() => navigate("/login")}
                    >
                        Iniciar sesión
                    </button>
                    <button
                        type="button"
                        className="secondary-button"
                        onClick={() => navigate("/registro")}
                    >
                        Crear cuenta
                    </button>
                </div>
            </section>
        </main>
    );
};

export default Welcome;