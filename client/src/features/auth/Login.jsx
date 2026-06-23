import { useState } from "react";
import { login } from "../../api/apiAuth";
import "./Login.css";

const Login = ({ onLogin }) => {
    const [form, setForm] = useState({
        username: "",
        password: "",
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((currentForm) => ({ ...currentForm, [name]: value }));
        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const username = form.username.trim();
        const password = form.password.trim();

        if (!username || !password) {
            setError("Ingresá usuario y contraseña.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const data = await login(username, password);
            // data debe tener { token, user }
            onLogin(data);
        } catch (err) {
            setError(err.message || "Usuario o contraseña incorrectos.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="login-page">
            <section className="login-page__hero">
                <div className="login-page__logo">SM</div>
                <p className="login-page__eyebrow">Sweet Medical</p>
                <h1>Gestioná tu centro médico de forma simple.</h1>
                <p className="login-page__description">
                    Administrá servicios, médicos, pacientes y turnos desde un único panel.
                </p>
                <div className="login-page__hint">
                    <strong>Acceso administrador</strong>
                    <span>Credenciales: admin / admin</span>
                </div>
            </section>

            <section className="login-page__panel">
                <form className="login-card" onSubmit={handleSubmit}>
                    <div>
                        <p className="login-page__eyebrow">Bienvenido</p>
                        <h2>Iniciar sesión</h2>
                        <span>Ingresá tus credenciales para continuar.</span>
                    </div>

                    <label className="form-field">
                        <span>Usuario</span>
                        <input
                            type="text"
                            name="username"
                            placeholder="Usuario"
                            value={form.username}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <label className="form-field">
                        <span>Contraseña</span>
                        <input
                            type="password"
                            name="password"
                            placeholder="Contraseña"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    {error && <div className="form-error">{error}</div>}

                    <button className="primary-button" type="submit" disabled={loading}>
                        {loading ? "Entrando..." : "Entrar"}
                    </button>
                </form>
            </section>
        </main>
    );
};

export default Login;