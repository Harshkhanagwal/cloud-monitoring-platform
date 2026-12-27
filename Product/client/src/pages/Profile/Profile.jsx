import { useSelector } from "react-redux";
import "./Profile.css";

const Profile = () => {
  const user = useSelector((state) => state.auth.user);

  return (
    <div className="profile-page">
      <div className="employee-page-heading">
        <div>
          <h1>My profile</h1>
          <p>Your account details.</p>
        </div>
      </div>
      <section className="profile-card card">
        <div className="profile-avatar">{user?.email?.slice(0, 1).toUpperCase()}</div>
        <div className="profile-details">
          <div><span>Email</span><strong>{user?.email}</strong></div>
          <div><span>Employee ID</span><strong>{user?.employee_id}</strong></div>
          <div><span>Role</span><strong>{user?.role}</strong></div>
          <div><span>Account status</span><strong>{user?.is_active ? "Active" : "Inactive"}</strong></div>
        </div>
      </section>
    </div>
  );
};

export default Profile
