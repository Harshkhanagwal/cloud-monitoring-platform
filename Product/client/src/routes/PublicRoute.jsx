import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = ({ children }) => {
  const { token, user, status } = useSelector((state) => state.auth);

  if (token && (status === "checking" || status === "loading" || !user)) {
    return <div className="page-message">Checking your session…</div>;
  }

  if (token && user) return <Navigate to="/dashboard" replace />;
  return children;
};

export default PublicRoute
