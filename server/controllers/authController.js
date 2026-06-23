import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { UsuarioService } from "../services/serviceUsuarios.js";

const JWT_SECRET = process.env.JWT_SECRET || "sweet_medical_secret_key_123";

export class AuthController {
    static async login(req, res) {
        try {
            const { username, password } = req.body;

            if (!username || !password) {
                return res.status(400).json({ error: "Usuario y contraseña son requeridos" });
            }

            const usuarioService = new UsuarioService();
            const result = await usuarioService.obtenerTodos();
            
            // `obtenerTodos` retorna un array
            const users = Array.isArray(result) ? result : [result];
            const user = users.find(u => u.username === username);

            if (!user) {
                return res.status(401).json({ error: "Credenciales inválidas" });
            }

            const validPassword = await bcrypt.compare(password, user.password);
            if (!validPassword) {
                return res.status(401).json({ error: "Credenciales inválidas" });
            }

            // Generar JWT
            const token = jwt.sign(
                { id: user.id || user._id, username: user.username, rol: user.rol },
                JWT_SECRET,
                { expiresIn: "8h" }
            );

            // Evitar enviar el password al cliente
            const userResponse = {
                id: user.id || user._id,
                username: user.username,
                displayName: user.username.charAt(0).toUpperCase() + user.username.slice(1),
                rol: user.rol,
                role: user.rol // compatibilidad con el frontend anterior
            };

            res.status(200).json({ token, user: userResponse });
        } catch (error) {
            console.error("Login Error:", error);
            res.status(500).json({ error: "Error interno del servidor" });
        }
    }
}
