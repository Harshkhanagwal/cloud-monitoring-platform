
import { Outlet } from "react-router-dom";
import "./DashboardLayout.css";

const DashboardLayout = () => {
  return (
    <div className="dashboard-layout">

      <aside className="dashboard-sidebar">
        {/* Sidebar will go here */}
      </aside>

      <div className="dashboard-main">

        <header className="dashboard-header">
          {/* Header will go here */}
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>

      </div>

    </div>
  );
};

export default DashboardLayout;
