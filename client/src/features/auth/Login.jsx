import { useState } from "react";
import "./Login.css";

const roles = [
    { value: "admin", label: "Administrador" },
    { value: "recepcionista", label: "Recepcionista" },
    { value: "medico", label: "Médico" },
    { value: "paciente", label: "Paciente" },
];

const Login = ({ onLogin }) => {
    const [form, setForm] = useState({
        username: "",
        password: "",
        role: "admin",
    });

    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((currentForm) => ({
            ...currentForm,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const username = form.username.trim();
        const password = form.password.trim();

        if (!username || !password) {
            setError("Ingresá usuario y contraseña.");
            return;
        }

        if (username !== password) {
            setError("El usuario y la contraseña deben ser iguales.");
            return;
        }

        onLogin({
            username,
            role: form.role,
            displayName: username.charAt(0).toUpperCase() + username.slice(1),
        });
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
                    <strong>Acceso simple</strong>
                    <span>Usá el mismo valor para usuario y contraseña. Ejemplo: admin / admin.</span>
                </div>
            </section>

            <section className="login-page__panel">
                <form className="login-card" onSubmit={handleSubmit}>
                    <div>
                        <p className="login-page__eyebrow">Bienvenido</p>
                        <h2>Iniciar sesión</h2>
                        <span>Seleccioná un rol para continuar.</span>
                    </div>

                    <label className="form-field">
                        <span>Usuario</span>
                        <input
                            type="text"
                            name="username"
                            placeholder="admin"
                            value={form.username}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="form-field">
                        <span>Contraseña</span>
                        <input
                            type="password"
                            name="password"
                            placeholder="admin"
                            value={form.password}
                            onChange={handleChange}
                        />
                    </label>

                    <label className="form-field">
                        <span>Rol</span>
                        <select name="role" value={form.role} onChange={handleChange}>
                            {roles.map((role) => (
                                <option key={role.value} value={role.value}>
                                    {role.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    {error && <div className="form-error">{error}</div>}

                    <button className="primary-button" type="submit">
                        Entrar
                    </button>
                </form>
            </section>
        </main>
    );
};

export default Login;