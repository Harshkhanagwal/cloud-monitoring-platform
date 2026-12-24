import React from "react";
import "./Dashboard.css";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";

import {
  employeeLeaveBalances,
  employeeLeaveStats,
  employeeRecentActivities,
} from "../../data/EmployeeDashboardData";

const EmployeeDashboard = () => {
  return (
    <div className="dashboard">
      {/* Welcome section */}
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome back, Rahul!</h1>
          <p>Here's an overview of your leave and activity.</p>
        </div>
      </div>

      <div className="employee-leave-balances">
        {employeeLeaveBalances.map((leave) => (
          <div className="employee-leave-card" key={leave.id}>
            <div className="employee-leave-header">
              <div className="employee-leave-icon">
                <leave.icon />
              </div>
              <h3>{leave.title}</h3>
            </div>

            <h2>{leave.remaining}</h2>
            <p>Days remaining</p>

            <div className="employee-leave-footer">
              <span>{leave.used} used</span>
              <span>{leave.total} total</span>
            </div>
          </div>
        ))}
      </div>

      <div className="employee-leave-stats">
        {employeeLeaveStats.map((stat) => (
          <div className="employee-stat-card" key={stat.id}>
            <div className="employee-stat-header">
              <div className="employee-stat-icon">
                <stat.icon />
              </div>
              <h3>{stat.title}</h3>
            </div>

            <h2>{stat.value}</h2>
          </div>
        ))}
      </div>

      <div className="employee-recent-activities">
        <div className="section-header">
          <h2>Recent Leave Activity</h2>
        </div>

        <div className="employee-activity-list">
          {employeeRecentActivities.map((activity) => (
            <div className="employee-activity-item" key={activity.id}>
              <div className="employee-activity-details">
                <h3>{activity.action}</h3>
                <p>{activity.description}</p>
              </div>

              <div className="employee-activity-meta">
                <span>{activity.date}</span>
                <span
                  className={`leave-status status-${activity.status.toLowerCase()}`}
                >
                  {activity.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="employee-quick-actions">
        <Link to="/leaves" className="employee-apply-leave">
          <div>
            <h3>Need some time off?</h3>
            <p>Submit a new leave request.</p>
          </div>

          <span>
            <FiPlus />
            Apply for Leave
          </span>
        </Link>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
