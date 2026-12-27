import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

import ApplyLeave from "./ApplyLeave";
import { cancelLeave, fetchAllLeaves, fetchMyLeaves, reviewLeave } from "../../redux/slices/leaveSlice";
import "./LeaveManagement.css";

const LeaveManagement = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, loading, actionId, error } = useSelector((state) => state.leaves);
  const isStaff = ["hr", "admin"].includes(user?.role);
  const [reviewNotes, setReviewNotes] = useState({});
  const [searchParams] = useSearchParams();
  const statusFilter = isStaff ? searchParams.get("status") : null;
  const visibleItems = statusFilter
    ? items.filter((leave) => leave.status === statusFilter)
    : items;

  useEffect(() => {
    dispatch(isStaff ? fetchAllLeaves() : fetchMyLeaves());
  }, [dispatch, isStaff]);

  const handleReview = (leave, decision) => {
    dispatch(reviewLeave({
      requestId: leave.id,
      decision,
      reviewNote: reviewNotes[leave.id] || "",
    }));
  };

  const handleCancel = (leave) => {
    const message = leave.status === "Approved"
      ? "Cancel this approved leave?"
      : "Cancel this leave request?";
    if (!window.confirm(message)) return;
    dispatch(cancelLeave(leave.id));
  };

  const formatDate = (value) =>
    new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const getStatusClass = (status) => `status-${status.toLowerCase()}`;

  return (
    <div className="leave-management">
      <div className="leave-page-heading">
        <div>
          <h1>{isStaff ? statusFilter ? `${statusFilter} leave requests` : "Leave requests" : "My leave"}</h1>
          <p>{isStaff ? "Review employee requests and track decisions." : "Apply for leave and follow each request."}</p>
        </div>
      </div>

      <ApplyLeave />

      <section className="leave-history card">
        <div className="section-header">
          <h2>{statusFilter || (isStaff ? "All requests" : "Request history")}</h2>
          <p>{statusFilter ? `Showing ${statusFilter.toLowerCase()} requests.` : isStaff ? "Requests from all employees, newest first." : "Your requests, newest first."}</p>
        </div>

        {error && <p className="form-error leave-error" role="alert">{error}</p>}
        {loading ? (
          <p className="page-message">Loading leave requests…</p>
        ) : visibleItems.length === 0 ? (
          <div className="leave-empty-state">
            <h3>{statusFilter ? `No ${statusFilter.toLowerCase()} requests` : "No leave requests yet"}</h3>
            <p>{statusFilter ? "There are no requests in this status." : "Submitted requests will appear here."}</p>
          </div>
        ) : (
          <div className="leave-table-wrap">
            <table className="leave-management-table">
              <thead>
                <tr>
                  {isStaff && <th>Employee ID</th>}
                  <th>Leave</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Review note</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((leave) => {
                  const isOwnRequest = leave.employee_id === user?.employee_id;
                  const canReview = isStaff && leave.status === "Pending";
                  const canCancel =
                    ["Pending", "Approved"].includes(leave.status) &&
                    (isStaff || isOwnRequest);
                  const isWorking = actionId === leave.id;

                  return (
                    <tr key={leave.id}>
                      {isStaff && <td>{leave.employee_id}</td>}
                      <td>{leave.leave_type}</td>
                      <td>{formatDate(leave.start_date)} – {formatDate(leave.end_date)}</td>
                      <td>{leave.total_days}</td>
                      <td className="leave-reason-cell">{leave.reason}</td>
                      <td>
                        <span className={`leave-status ${getStatusClass(leave.status)}`}>
                          {leave.status}
                        </span>
                      </td>
                      <td>{leave.review_note || "—"}</td>
                      <td>
                        {canReview && (
                          <div className="leave-review-actions">
                            <input
                              aria-label={`Review note for employee ${leave.employee_id}`}
                              placeholder="Optional note"
                              value={reviewNotes[leave.id] || ""}
                              onChange={(event) => setReviewNotes((current) => ({
                                ...current,
                                [leave.id]: event.target.value,
                              }))}
                            />
                            <div className="leave-action-buttons">
                              <button
                                className="btn-primary"
                                type="button"
                                disabled={isWorking}
                                onClick={() => handleReview(leave, "approve")}
                              >
                                Approve
                              </button>
                              <button
                                className="btn-secondary"
                                type="button"
                                disabled={isWorking}
                                onClick={() => handleReview(leave, "reject")}
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        )}
                        {canCancel && (
                          <button
                            className="btn-secondary"
                            type="button"
                            disabled={isWorking}
                            onClick={() => handleCancel(leave)}
                          >
                            {leave.status === "Approved" ? "Cancel approved leave" : "Cancel request"}
                          </button>
                        )}
                        {!canReview && !canCancel && <span className="text-muted">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default LeaveManagement
