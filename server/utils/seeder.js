import bcrypt from "bcrypt";
import mongoose from "mongoose";

export const seedAdminUser = async () => {
    try {
        const Usuario = mongoose.model('Usuario');
        if (!Usuario) {
            console.error("El modelo Usuario no está registrado.");
            return;
        }

        const adminExists = await Usuario.findOne({ username: 'administrador' });

        if (!adminExists) {
            const hashedPassword = await bcrypt.hash('administrador', 10);
            const newAdmin = new Usuario({
                username: 'administrador',
                password: hashedPassword,
                rol: 'admin'
            });
            await newAdmin.save();
            console.log("✅ Usuario administrador (admin/admin) creado correctamente.");
        } else {
            console.log("✅ Usuario administrador ya existe.");
        }
    } catch (error) {
        console.error("❌ Error al inicializar el usuario administrador:", error);
    }
};
