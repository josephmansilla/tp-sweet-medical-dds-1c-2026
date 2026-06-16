import AdminSidebar from "../../components/admin/AdminSidebar";
import Dashboard from "../admin/Dashboard";
import Servicios from "../servicios/Servicios";
import "./AdminLayout.css";

const AdminLayout = ({ user, onLogout, currentPage, onNavigate }) => {
    const renderPage = () => {
        if (currentPage === "servicios") {
            return <Servicios />;
        }

        if (currentPage === "dashboard") {
            return <Dashboard />;
        }

        return (
            <section className="admin-layout__placeholder">
                <strong>Sección en construcción</strong>
                <p>Esta pantalla se implementará en la próxima etapa.</p>
            </section>
        );
    };

    return (
        <div className="admin-layout">
            <AdminSidebar
                currentPage={currentPage}
                onNavigate={onNavigate}
                user={user}
                onLogout={onLogout}
            />

            <main className="admin-layout__main">{renderPage()}</main>
        </div>
    );
};

export default AdminLayout;