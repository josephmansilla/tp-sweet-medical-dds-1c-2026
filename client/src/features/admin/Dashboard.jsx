import AdminTopbar from "../../components/topbars/AdminTopbar";
import "./Dashboard.css";

const Dashboard = () => {
    const cards = [
        { label: "Turnos activos", value: "128", change: "+12%" },
        { label: "Médicos", value: "34", change: "+4" },
        { label: "Pacientes", value: "842", change: "+31" },
        { label: "Servicios", value: "18", change: "+2" },
    ];

    return (
        <>
            <AdminTopbar
                title="Dashboard"
                subtitle="Resumen general del funcionamiento de la clínica."
            />

            <section className="dashboard-grid">
                {cards.map((card) => (
                    <article className="dashboard-card" key={card.label}>
                        <span>{card.label}</span>
                        <strong>{card.value}</strong>
                        <small>{card.change} este mes</small>
                    </article>
                ))}
            </section>
        </>
    );
};

export default Dashboard;