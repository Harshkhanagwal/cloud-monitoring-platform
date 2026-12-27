import React from "react";
import { NavLink } from "react-router-dom";
import { FiGrid, FiUsers, FiCalendar, FiUser, FiLogOut } from "react-icons/fi";
import "./Sidebar.css";

const Sidebar = () => {
  // Temporary role for UI development
  const userRole = "employee";

  const hrMenuItems = [
    { title: "Dashboard", path: "/dashboard", icon: FiGrid },
    { title: "Employees", path: "/employees", icon: FiUsers },
    { title: "Leave Requests", path: "/leaves", icon: FiCalendar },
  ];

  const employeeMenuItems = [
    { title: "Dashboard", path: "/dashboard", icon: FiGrid },
    { title: "My Leaves", path: "/my-leaves", icon: FiCalendar },
  ];

  const menuItems = userRole === "admin" ? hrMenuItems : employeeMenuItems;

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <h2>{userRole === "admin" ? "Admin Portal" : "Employee Portal"}</h2>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            to={item.path}
            key={item.path}
            className={({ isActive }) =>
              isActive ? "sidebar-link active" : "sidebar-link"
            }
          >
            <item.icon />
            <span>{item.title}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/profile" className="sidebar-link">
          <FiUser />
          <span>My Profile</span>
        </NavLink>

        <button className="sidebar-link sidebar-logout">
          <FiLogOut />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
