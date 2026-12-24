import { Outlet } from "react-router-dom";
import "./DashboardLayout.css";
import Sidebar from "../../Components/Sidebar.jsx";
import Header from "../../Components/Header.jsx";

const DashboardLayout = () => {
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Sidebar />
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <Header />
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
