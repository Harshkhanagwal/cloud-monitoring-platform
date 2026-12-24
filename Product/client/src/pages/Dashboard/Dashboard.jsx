import React from "react";
import "./Dashboard.css";
import { dashboardStats } from "../../data/DashboardData";
import { recentLeaveRequests } from "../../data/leavesData";
import { recentActivities } from "../../data/activityData";
import {
  FiCalendar,
  FiCheckCircle,
  FiUser,
  FiUserPlus,
  FiUsers,
} from "react-icons/fi";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const activityIcons = {
    leave: FiCalendar,
    approved: FiCheckCircle,
    profile: FiUser,
    employee: FiUserPlus,
  };

  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome back, Admin!</h1>
          <p>Here's what's happening in your organization today.</p>
        </div>
      </div>

      <div className="dashboard-stats">
        {dashboardStats.map((stat) => {
          return (
            <div className="stat-card">
              <div className="stat-card-header">
                <stat.icon />
                <h3>{stat.title}</h3>
              </div>

              <h2>{stat.value}</h2>
            </div>
          );
        })}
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
              {recentLeaveRequests.map((leave) => (
                <tr key={leave.id}>
                  <td>{leave.employee}</td>
                  <td>{leave.leaveType}</td>
                  <td>{leave.dates}</td>
                  <td>{leave.days}</td>
                  <td>
                    <span
                      className={`leave-status status-${leave.status.toLowerCase()}`}
                    >
                      {leave.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="recent-activities">
        <div className="section-header">
          <h2>Recent Activities</h2>
          <p>Latest updates from your organization</p>
        </div>

        <div className="activity-list">
          {recentActivities.map((activity) => (
            <div className="activity-item" key={activity.id}>
              <div className="activity-icon">
                {React.createElement(activityIcons[activity.type])}
              </div>
              <div className="activity-details">
                <p>
                  <strong>{activity.employee}</strong> {activity.action}
                </p>
                <span>{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="quick-actions">
        <div className="section-heading">
          <h3>Quick Actions</h3>
          <p>Common tasks to manage your organization</p>
        </div>

        <div className="quick-actions-grid">
          <Link to="/employees/add" className="action-card">
            <div className="action-icon">
              <FiUserPlus />
            </div>
            <h4>Add Employee</h4>
            <p>Add a new employee to your organization.</p>
          </Link>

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
