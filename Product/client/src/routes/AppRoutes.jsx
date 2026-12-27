import { Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "../pages/Dashboard/DashboardLayout";

import Login from "../pages/Auth/Login";
import Dashboard from "../pages/Dashboard/Dashboard";
import Employees from "../pages/Employees/Employees";
import EmployeeDetails from "../pages/Employees/EmployeeDetails";
import LeaveManagement from "../pages/Leaves/LeaveManagement";
import Profile from "../pages/Profile/Profile";
import NotFound from "../pages/NotFound/NotFound";
import EmployeeDashboard from "../pages/Dashboard/EmployeeDashboard";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />

      {/* Application Layout */}
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<EmployeeDashboard />} />

        <Route path="/employees" element={<Employees />} />
        <Route path="/employees/:id" element={<EmployeeDetails />} />

        <Route path="/leaves" element={<LeaveManagement />} />

        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* Default Routes */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
