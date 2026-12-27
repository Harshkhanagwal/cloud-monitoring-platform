import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  clearEmployeeError,
  createEmployee,
  fetchEmployee,
  updateEmployee,
} from "../../redux/slices/employeeSlice";
import "./Employees.css";

const emptyEmployee = () => ({
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  joining_date: new Date().toISOString().slice(0, 10),
  employment_type: "Full-Time",
  salary: "",
  status: "Active",
});

const toFormValues = (employee) => ({
  ...employee,
  phone: employee.phone || "",
  department: employee.department || "",
  designation: employee.designation || "",
  salary: String(employee.salary),
});

const EmployeeForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selected, loading, saving, error } = useSelector((state) => state.employees);
  const routeKey = isEditing ? id : "new";
  const [formOverride, setFormOverride] = useState(null);
  const selectedEmployee = selected?.employee_id === Number(id) ? selected : null;
  const form = formOverride?.routeKey === routeKey
    ? formOverride.values
    : selectedEmployee && isEditing
      ? toFormValues(selectedEmployee)
      : emptyEmployee();

  useEffect(() => {
    if (isEditing) dispatch(fetchEmployee(id));
  }, [dispatch, id, isEditing]);

  const handleChange = (event) => {
    dispatch(clearEmployeeError());
    setFormOverride({
      routeKey,
      values: { ...form, [event.target.name]: event.target.value },
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const employee = { ...form, salary: Number(form.salary) };
    try {
      const result = isEditing
        ? await dispatch(updateEmployee({ employeeId: Number(id), employee })).unwrap()
        : await dispatch(createEmployee(employee)).unwrap();
      navigate(`/employees/${result.employee_id}`);
    } catch {
      // The API validation error is displayed from the employee slice.
    }
  };

  if (isEditing && loading && selected?.employee_id !== Number(id)) {
    return <p className="page-message">Loading employee…</p>;
  }

  return (
    <div className="employee-page">
      <div className="employee-page-heading">
        <div>
          <h1>{isEditing ? "Edit employee" : "Add employee"}</h1>
          <p>{isEditing ? "Update this employee's information." : "Create an employee profile and invite them to activate their account."}</p>
        </div>
        <Link className="btn-secondary" to={isEditing ? `/employees/${id}` : "/employees"}>Cancel</Link>
      </div>

      <form className="employee-form card" onSubmit={handleSubmit}>
        <div className="employee-form-grid">
          <div><label htmlFor="employee-name">Name</label><input id="employee-name" name="name" minLength={2} maxLength={100} required value={form.name} onChange={handleChange} /></div>
          <div><label htmlFor="employee-email">Email</label><input id="employee-email" name="email" type="email" required value={form.email} onChange={handleChange} /></div>
          <div><label htmlFor="employee-phone">Phone</label><input id="employee-phone" name="phone" value={form.phone} onChange={handleChange} /></div>
          <div><label htmlFor="employee-department">Department</label><input id="employee-department" name="department" value={form.department} onChange={handleChange} /></div>
          <div><label htmlFor="employee-designation">Designation</label><input id="employee-designation" name="designation" value={form.designation} onChange={handleChange} /></div>
          <div><label htmlFor="employee-joining-date">Joining date</label><input id="employee-joining-date" name="joining_date" type="date" required value={form.joining_date} onChange={handleChange} /></div>
          <div>
            <label htmlFor="employee-type">Employment type</label>
            <select id="employee-type" name="employment_type" value={form.employment_type} onChange={handleChange}>
              <option>Full-Time</option><option>Part-Time</option><option>Intern</option>
            </select>
          </div>
          <div><label htmlFor="employee-salary">Salary</label><input id="employee-salary" name="salary" type="number" min="1" required value={form.salary} onChange={handleChange} /></div>
          <div>
            <label htmlFor="employee-status">Status</label>
            <select id="employee-status" name="status" value={form.status} onChange={handleChange}>
              <option>Active</option><option>Inactive</option>
            </select>
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="employee-form-actions">
          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : isEditing ? "Save changes" : "Create employee"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm
