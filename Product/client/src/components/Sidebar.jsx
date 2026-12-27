import { useDispatch, useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import { FiGrid, FiUsers, FiCalendar, FiUser, FiLogOut } from "react-icons/fi";
import { logoutUser } from "../redux/slices/authSlice";
import "./Sidebar.css";

const Sidebar = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const userRole = user?.role || "employee";
  const isStaff = ["hr", "admin"].includes(userRole);

  const hrMenuItems = [
    { title: "Dashboard", path: "/dashboard", icon: FiGrid },
    { title: "Employees", path: "/employees", icon: FiUsers },
    { title: "Leave Requests", path: "/leaves", icon: FiCalendar },
  ];

  const employeeMenuItems = [
    { title: "Dashboard", path: "/dashboard", icon: FiGrid },
    { title: "My Leaves", path: "/my-leaves", icon: FiCalendar },
  ];

  const menuItems = isStaff ? hrMenuItems : employeeMenuItems;
  const portalTitle = userRole === "admin" ? "Admin Portal" : isStaff ? "HR Portal" : "Employee Portal";

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <h2>{portalTitle}</h2>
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

        <button
          className="sidebar-link sidebar-logout"
          type="button"
          onClick={() => dispatch(logoutUser())}
        >
          <FiLogOut />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
