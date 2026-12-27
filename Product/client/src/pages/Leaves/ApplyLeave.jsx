import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { createLeave, clearLeaveError } from "../../redux/slices/leaveSlice";
import "./ApplyLeave.css";

const ApplyLeave = () => {
  const dispatch = useDispatch();
  const { submitting, error } = useSelector((state) => state.leaves);
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    leave_type: "Casual",
    start_date: today,
    end_date: today,
    reason: "",
  });
  const [success, setSuccess] = useState("");

  const updateField = (event) => {
    setSuccess("");
    dispatch(clearLeaveError());
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSuccess("");
    try {
      await dispatch(createLeave(form)).unwrap();
      setForm((current) => ({ ...current, reason: "" }));
      setSuccess("Your leave request was submitted.");
    } catch {
      // The API validation error is shown from the leave slice.
    }
  };

  return (
    <section className="apply-leave card">
      <div className="section-header">
        <h2>Apply for leave</h2>
        <p>Your request will be sent for review.</p>
      </div>

      <form className="apply-leave-form" onSubmit={handleSubmit}>
        <div className="leave-form-grid">
          <div>
            <label htmlFor="leave-type">Leave type</label>
            <select id="leave-type" name="leave_type" value={form.leave_type} onChange={updateField}>
              <option value="Casual">Casual</option>
              <option value="Sick">Sick</option>
              <option value="Earned">Earned</option>
              <option value="Unpaid">Unpaid</option>
            </select>
          </div>
          <div>
            <label htmlFor="leave-start-date">Start date</label>
            <input
              id="leave-start-date"
              name="start_date"
              type="date"
              required
              value={form.start_date}
              onChange={updateField}
            />
          </div>
          <div>
            <label htmlFor="leave-end-date">End date</label>
            <input
              id="leave-end-date"
              name="end_date"
              type="date"
              min={form.start_date}
              required
              value={form.end_date}
              onChange={updateField}
            />
          </div>
        </div>

        <div>
          <label htmlFor="leave-reason">Reason</label>
          <textarea
            id="leave-reason"
            name="reason"
            required
            minLength={1}
            placeholder="Briefly explain your request"
            value={form.reason}
            onChange={updateField}
          />
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {success && <p className="form-success" role="status">{success}</p>}
        <button className="btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Submitting…" : "Submit request"}
        </button>
      </form>
    </section>
  );
};

export default ApplyLeave
