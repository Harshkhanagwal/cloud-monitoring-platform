import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { fetchEmployees } from "../../redux/slices/employeeSlice";
import "./Employees.css";

const Employees = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.employees);
  const role = useSelector((state) => state.auth.user?.role);

  useEffect(() => {
    dispatch(fetchEmployees());
  }, [dispatch]);

  return (
    <div className="employee-page">
      <div className="employee-page-heading">
        <div>
          <h1>Employees</h1>
          <p>View and manage employee records.</p>
        </div>
        {role === "hr" && (
          <Link className="btn-primary" to="/employees/add">Add employee</Link>
        )}
      </div>

      <section className="employee-list-card card">
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? (
          <p className="page-message">Loading employees…</p>
        ) : items.length === 0 ? (
          <div className="employee-empty-state">
            <h2>No employees yet</h2>
            <p>Employee records will appear here after they are created.</p>
          </div>
        ) : (
          <div className="employee-table-wrap">
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {items.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.employee_id}</td>
                    <td className="font-medium">{employee.name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.department || "—"}</td>
                    <td>{employee.designation || "—"}</td>
                    <td>
                      <span className={`badge ${employee.status === "Active" ? "badge-success" : "badge-warning"}`}>
                        {employee.status}
                      </span>
                    </td>
                    <td><Link to={`/employees/${employee.employee_id}`}>View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Employees
