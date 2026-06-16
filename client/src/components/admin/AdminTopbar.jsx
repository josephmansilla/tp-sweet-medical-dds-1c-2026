import "./AdminTopbar.css";

const AdminTopbar = ({ title, subtitle, actionLabel, onAction }) => {
    return (
        <header className="admin-topbar">
            <div>
                <p>Panel administrativo</p>
                <h1>{title}</h1>
                <span>{subtitle}</span>
            </div>

            {actionLabel && (
                <button className="admin-topbar__action" type="button" onClick={onAction}>
                    {actionLabel}
                </button>
            )}
        </header>
    );
};

export default AdminTopbar;