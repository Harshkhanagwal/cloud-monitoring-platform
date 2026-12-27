import "./Dashboard.css";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiCalendar,
  FiCheckCircle,
  FiUserPlus,
  FiUsers,
  FiClock,
} from "react-icons/fi";
import { Link } from "react-router-dom";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import { fetchAllLeaves } from "../../redux/slices/leaveSlice";

const Dashboard = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const employees = useSelector((state) => state.employees.items);
  const leaves = useSelector((state) => state.leaves.items);
  const isLoading = useSelector((state) => state.employees.loading || state.leaves.loading);

  useEffect(() => {
    dispatch(fetchEmployees());
    dispatch(fetchAllLeaves());
  }, [dispatch]);

  const pendingCount = leaves.filter((leave) => leave.status === "Pending").length;
  const approvedCount = leaves.filter((leave) => leave.status === "Approved").length;
  const stats = [
    { title: "Employees", value: employees.length, icon: FiUsers, to: "/employees" },
    { title: "Pending requests", value: pendingCount, icon: FiClock, to: "/leaves?status=Pending" },
    { title: "Approved requests", value: approvedCount, icon: FiCheckCircle, to: "/leaves?status=Approved" },
    { title: "Leave requests", value: leaves.length, icon: FiCalendar, to: "/leaves" },
  ];
  const employeeNames = new Map(employees.map((employee) => [employee.employee_id, employee.name]));
  const recentLeaves = leaves.slice(0, 5);
  const displayName = user?.email?.split("@")[0] || "there";

  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome back, {displayName}!</h1>
          <p>Here’s the latest from your organization.</p>
        </div>
      </div>

      <div className="dashboard-stats">
        {stats.map((stat) => (
          <Link className="stat-card stat-card-link" key={stat.title} to={stat.to}>
            <div className="stat-card-header">
              <stat.icon />
              <h3>{stat.title}</h3>
            </div>
            <h2>{stat.value}</h2>
          </Link>
        ))}
      </div>

      <div className="recent-leaves">
        <div className="section-header">
          <h2>Recent Leave Requests</h2>
            <p>Latest leave applications from employees</p>
        </div>

        <div className="leave-table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Leave Type</th>
                <th>Dates</th>
                <th>Days</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentLeaves.map((leave) => (
                <tr key={leave.id}>
                  <td>{employeeNames.get(leave.employee_id) || `Employee ${leave.employee_id}`}</td>
                  <td>{leave.leave_type}</td>
                  <td>{leave.start_date} – {leave.end_date}</td>
                  <td>{leave.total_days}</td>
                  <td>
                    <span
                      className={`leave-status status-${leave.status.toLowerCase()}`}
                    >
                      {leave.status}
                    </span>
                  </td>
                </tr>
              ))}
              {!isLoading && recentLeaves.length === 0 && (
                <tr><td colSpan="5" className="dashboard-empty-cell">No leave requests yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <section className="quick-actions">
        <div className="section-heading">
          <h3>Quick Actions</h3>
          <p>Common tasks to manage your organization</p>
        </div>

        <div className="quick-actions-grid">
          {user?.role === "hr" && (
            <Link to="/employees/add" className="action-card">
              <div className="action-icon"><FiUserPlus /></div>
              <h4>Add Employee</h4>
              <p>Add a new employee to your organization.</p>
            </Link>
          )}

          <Link to="/employees" className="action-card">
            <div className="action-icon">
              <FiUsers />
            </div>
            <h4>View Employees</h4>
            <p>View and manage employee information.</p>
          </Link>

          <Link to="/leaves" className="action-card">
            <div className="action-icon">
              <FiCalendar />
            </div>
            <h4>Manage Leaves</h4>
            <p>Review and manage employee leave requests.</p>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
