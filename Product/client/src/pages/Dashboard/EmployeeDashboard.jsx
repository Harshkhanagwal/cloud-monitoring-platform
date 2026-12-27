import "./Dashboard.css";
import { Link } from "react-router-dom";
import { FiPlus, FiClock, FiCheckCircle, FiCalendar, FiXCircle } from "react-icons/fi";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyLeaves } from "../../redux/slices/leaveSlice";

const EmployeeDashboard = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { items: leaves, loading, error } = useSelector((state) => state.leaves);

  useEffect(() => {
    dispatch(fetchMyLeaves());
  }, [dispatch]);

  const displayName = user?.email?.split("@")[0] || "there";
  const stats = [
    { title: "Total requests", value: leaves.length, icon: FiCalendar },
    { title: "Pending", value: leaves.filter((leave) => leave.status === "Pending").length, icon: FiClock },
    { title: "Approved", value: leaves.filter((leave) => leave.status === "Approved").length, icon: FiCheckCircle },
    { title: "Rejected", value: leaves.filter((leave) => leave.status === "Rejected").length, icon: FiXCircle },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <div>
          <h1>Welcome back, {displayName}!</h1>
          <p>Here’s an overview of your leave requests.</p>
        </div>
      </div>

      <div className="employee-leave-stats">
        {stats.map((stat) => (
          <div className="employee-stat-card" key={stat.title}>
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
          <h2>My leave requests</h2>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? <p className="page-message">Loading leave requests…</p> : (
          <div className="employee-activity-list">
            {leaves.slice(0, 5).map((leave) => (
              <div className="employee-activity-item" key={leave.id}>
                <div className="employee-activity-details">
                  <h3>{leave.leave_type} leave · {leave.total_days} day{leave.total_days === 1 ? "" : "s"}</h3>
                  <p>{leave.start_date} – {leave.end_date}</p>
                  {leave.review_note && <p>Review note: {leave.review_note}</p>}
                </div>
                <div className="employee-activity-meta">
                  <span className={`leave-status status-${leave.status.toLowerCase()}`}>{leave.status}</span>
                </div>
              </div>
            ))}
            {!loading && leaves.length === 0 && <p className="page-message">You have not submitted a leave request yet.</p>}
          </div>
        )}
      </div>

      <div className="employee-quick-actions">
        <Link to="/my-leaves" className="employee-apply-leave">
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
