import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import DashboardLayout from "../pages/Dashboard/DashboardLayout";

import Login from "../pages/Auth/Login";
import ActivateAccount from "../pages/Auth/ActivateAccount";
import Dashboard from "../pages/Dashboard/Dashboard";
import Employees from "../pages/Employees/Employees";
import EmployeeDetails from "../pages/Employees/EmployeeDetails";
import EmployeeForm from "../pages/Employees/EmployeeForm";
import LeaveManagement from "../pages/Leaves/LeaveManagement";
import Profile from "../pages/Profile/Profile";
import NotFound from "../pages/NotFound/NotFound";
import EmployeeDashboard from "../pages/Dashboard/EmployeeDashboard";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

const DashboardHome = () => {
  const user = useSelector((state) => state.auth.user);
  return user?.role === "employee" ? <EmployeeDashboard /> : <Dashboard />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/activate" element={<ActivateAccount />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardHome />} />
          <Route path="/my-leaves" element={<LeaveManagement />} />
          <Route path="/profile" element={<Profile />} />

          <Route element={<ProtectedRoute allowedRoles={["hr", "admin"]} />}>
            <Route path="/employees" element={<Employees />} />
            <Route path="/employees/:id" element={<EmployeeDetails />} />
            <Route path="/employees/:id/edit" element={<EmployeeForm />} />
            <Route path="/leaves" element={<LeaveManagement />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["hr"]} />}>
            <Route path="/employees/add" element={<EmployeeForm />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
