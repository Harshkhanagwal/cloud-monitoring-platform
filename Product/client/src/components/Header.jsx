import React from "react";
import { useLocation } from "react-router-dom";
import { FiBell, FiChevronDown } from "react-icons/fi";
import "./Header.css";

const Header = () => {
  const location = useLocation();

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/employees": "Employee Management",
    "/leaves": "Leave Requests",
    "/my-leaves": "My Leaves",
    "/profile": "My Profile",
  };

  const pageTitle = pageTitles[location.pathname] || "Dashboard";

  return (
    <div className="header">
      <div className="header-title">
        <h2>{pageTitle}</h2>
      </div>

      <div className="header-actions">
        <button className="header-notification">
          <FiBell />
        </button>

        <div className="header-user">
          <div className="header-avatar">R</div>

          <div className="header-user-info">
            <h4>Rahul Sharma</h4>
            <p>Employee</p>
          </div>

          <FiChevronDown className="header-dropdown-icon" />
        </div>
      </div>
    </div>
  );
};

export default Header;
