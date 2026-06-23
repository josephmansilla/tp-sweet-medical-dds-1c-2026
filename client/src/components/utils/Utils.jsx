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
