export const TURNOS_PROXIMOS = [
    { id: 1, medico: "Dra. Laura Fernández", especialidad: "Cardiología", fecha: "Jueves 19 jun", hora: "10:30", sede: "Sede Palermo", estado: "confirmado" },
    { id: 2, medico: "Dr. Marcos Ibáñez", especialidad: "Clínica Médica", fecha: "Lunes 23 jun", hora: "09:00", sede: "Sede Belgrano", estado: "confirmado" },
];

export const TURNOS_HISTORIAL = [
    { id: 3, medico: "Dra. Laura Fernández", especialidad: "Cardiología", fecha: "Jue 20 mar", hora: "10:30", sede: "Sede Palermo", estado: "realizado" },
    { id: 4, medico: "Dr. Tomás Ruiz", especialidad: "Dermatología", fecha: "Mar 4 feb", hora: "15:00", sede: "Sede Centro", estado: "realizado" },
    { id: 5, medico: "Dra. Sofía Morales", especialidad: "Nutrición", fecha: "Mié 8 ene", hora: "11:00", sede: "Sede Belgrano", estado: "cancelado" },
];

export const DISPONIBILIDAD = [
    { id: 1, medico: "Dra. Laura Fernández", especialidad: "Cardiología", fecha: "Vie 20 jun", hora: "14:00", sede: "Sede Palermo" },
    { id: 2, medico: "Dr. Ariel Soto", especialidad: "Traumatología", fecha: "Vie 20 jun", hora: "16:30", sede: "Sede Centro" },
    { id: 3, medico: "Dra. Camila Torres", especialidad: "Ginecología", fecha: "Lun 23 jun", hora: "08:30", sede: "Sede Belgrano" },
    { id: 4, medico: "Dr. Tomás Ruiz", especialidad: "Dermatología", fecha: "Lun 23 jun", hora: "17:00", sede: "Sede Centro" },
    { id: 5, medico: "Dra. Sofía Morales", especialidad: "Nutrición", fecha: "Mar 24 jun", hora: "10:00", sede: "Sede Palermo" },
    { id: 6, medico: "Dr. Marcos Ibáñez", especialidad: "Clínica Médica", fecha: "Mié 25 jun", hora: "09:30", sede: "Sede Belgrano" },
];

export const MEDICOS = [
    { id: 1, nombre: "Dra. Laura Fernández", especialidad: "Cardiología", sedes: ["Palermo", "Belgrano"], rating: 4.9 },
    { id: 2, nombre: "Dr. Ariel Soto", especialidad: "Traumatología", sedes: ["Centro"], rating: 4.7 },
    { id: 3, nombre: "Dra. Camila Torres", especialidad: "Ginecología", sedes: ["Belgrano", "Palermo"], rating: 4.8 },
    { id: 4, nombre: "Dr. Tomás Ruiz", especialidad: "Dermatología", sedes: ["Centro", "Belgrano"], rating: 4.6 },
];

export const SEDES = [
    { id: 1, nombre: "Sede Palermo", direccion: "Av. Santa Fe 3421", telefono: "(011) 4822-1100", servicios: 12 },
    { id: 2, nombre: "Sede Belgrano", direccion: "Cabildo 2150", telefono: "(011) 4783-2200", servicios: 9 },
    { id: 3, nombre: "Sede Centro", direccion: "Corrientes 1240", telefono: "(011) 4372-3300", servicios: 15 },
];

export const SERVICIOS = [
    { id: 1, nombre: "Cardiología", descripcion: "Diagnóstico y tratamiento de enfermedades del corazón", medicos: 4 },
    { id: 2, nombre: "Traumatología", descripcion: "Lesiones del sistema musculoesquelético", medicos: 3 },
    { id: 3, nombre: "Ginecología", descripcion: "Salud reproductiva femenina", medicos: 5 },
    { id: 4, nombre: "Dermatología", descripcion: "Enfermedades de la piel, cabello y uñas", medicos: 3 },
    { id: 5, nombre: "Clínica Médica", descripcion: "Medicina general para adultos", medicos: 6 },
    { id: 6, nombre: "Nutrición", descripcion: "Planes alimentarios y seguimiento nutricional", medicos: 4 },
];

export const BadgeEstado = ({ estado }) => (
    <span className={`badge badge--${estado}`}>
        {estado === "confirmado" ? "Confirmado" : estado === "realizado" ? "Realizado" : "Cancelado"}
    </span>
);

export const EmptyState = ({ icon, title, subtitle }) => (
    <div className="empty-state">
        {icon}
        <p>{title}</p>
        {subtitle && <span>{subtitle}</span>}
    </div>
);
