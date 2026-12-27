import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { FiBell, FiChevronDown } from "react-icons/fi";
import "./Header.css";

const Header = () => {
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);

  const pageTitles = {
    "/dashboard": "Dashboard",
    "/employees": "Employee Management",
    "/leaves": "Leave Requests",
    "/my-leaves": "My Leaves",
    "/profile": "My Profile",
  };

  const pageTitle = pageTitles[location.pathname] || "Dashboard";
  const displayName = user?.email?.split("@")[0] || "User";
  const initials = displayName.slice(0, 1).toUpperCase();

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
          <div className="header-avatar">{initials}</div>

          <div className="header-user-info">
            <h4>{displayName}</h4>
            <p>{user?.role || "Employee"}</p>
          </div>

          <FiChevronDown className="header-dropdown-icon" />
        </div>
      </div>
    </div>
  );
};

export default Header;
