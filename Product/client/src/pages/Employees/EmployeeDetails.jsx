import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { deleteEmployee, fetchEmployee } from "../../redux/slices/employeeSlice";
import "./Employees.css";

const EmployeeDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selected, loading, error } = useSelector((state) => state.employees);
  const role = useSelector((state) => state.auth.user?.role);

  useEffect(() => {
    dispatch(fetchEmployee(id));
  }, [dispatch, id]);

  const handleDelete = async () => {
    if (!window.confirm("Delete this employee record?")) return;
    try {
      await dispatch(deleteEmployee(Number(id))).unwrap();
      navigate("/employees");
    } catch {
      // The API error is displayed from the employee slice.
    }
  };

  if (loading) return <p className="page-message">Loading employee…</p>;
  if (error || !selected) return <p className="form-error" role="alert">{error || "Employee not found"}</p>;

  return (
    <div className="employee-page">
      <div className="employee-page-heading">
        <div>
          <p className="text-muted">Employee {selected.employee_id}</p>
          <h1>{selected.name}</h1>
        </div>
        <div className="employee-detail-actions">
          <Link className="btn-secondary" to="/employees">Back to employees</Link>
          <Link className="btn-primary" to={`/employees/${selected.employee_id}/edit`}>Edit</Link>
          {role === "admin" && (
            <button className="btn-danger" type="button" onClick={handleDelete}>Delete</button>
          )}
        </div>
      </div>

      <section className="employee-detail-grid">
        <article className="card employee-detail-field"><span>Email</span><strong>{selected.email}</strong></article>
        <article className="card employee-detail-field"><span>Phone</span><strong>{selected.phone || "—"}</strong></article>
        <article className="card employee-detail-field"><span>Department</span><strong>{selected.department || "—"}</strong></article>
        <article className="card employee-detail-field"><span>Designation</span><strong>{selected.designation || "—"}</strong></article>
        <article className="card employee-detail-field"><span>Joining date</span><strong>{selected.joining_date}</strong></article>
        <article className="card employee-detail-field"><span>Employment type</span><strong>{selected.employment_type}</strong></article>
        <article className="card employee-detail-field"><span>Salary</span><strong>{selected.salary}</strong></article>
        <article className="card employee-detail-field"><span>Status</span><strong>{selected.status}</strong></article>
      </section>
    </div>
  );
};

export default EmployeeDetails
