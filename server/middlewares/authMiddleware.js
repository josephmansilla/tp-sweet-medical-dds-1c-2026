import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "sweet_medical_secret_key_123";

export const verifyToken = (req, res, next) => {
    // Para rutas publicas, saltar. En la configuración del router lo aplicaremos solo a las rutas privadas.
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: "No se proporcionó token de autenticación" });
    }

    const token = authHeader.split(" ")[1]; // Formato: Bearer <token>
    if (!token) {
        return res.status(401).json({ error: "Formato de token inválido" });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({ error: "Token inválido o expirado" });
    }
};

export const requireRole = (roles = []) => {
    return (req, res, next) => {
        if (!req.user || !req.user.rol) {
            return res.status(403).json({ error: "No se encontraron roles de usuario" });
        }

        // Admin bypass si aplica
        if (req.user.rol === 'admin') {
            return next();
        }

        if (roles.length && !roles.includes(req.user.rol)) {
            return res.status(403).json({ error: "No tienes permisos suficientes para esta acción" });
        }

        next();
    };
};
