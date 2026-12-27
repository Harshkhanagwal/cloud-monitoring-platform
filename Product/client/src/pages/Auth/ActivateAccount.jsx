import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { activateAccount } from "../../redux/slices/authSlice";
import "./Login.css";

const ActivateAccount = () => {
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const { activationStatus, activationError } = useSelector((state) => state.auth);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    try {
      await dispatch(activateAccount({ token, password })).unwrap();
      navigate("/login", { replace: true, state: { activated: true } });
    } catch {
      // The API error is rendered from the auth slice.
    }
  };

  if (!token) {
    return (
      <main className="auth-page">
        <section className="auth-card card">
          <h1>Activation link is missing</h1>
          <p className="card-description">Open the full activation link from HR.</p>
          <Link className="btn-secondary auth-back-link" to="/login">Go to sign in</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <section className="auth-card card">
        <p className="auth-eyebrow">Account setup</p>
        <h1>Activate your account</h1>
        <p className="card-description">Choose a password to finish setting up your account.</p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="new-password">Password</label>
            <input
              id="new-password"
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="confirm-password">Confirm password</label>
            <input
              id="confirm-password"
              type="password"
              minLength={8}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
          {(formError || activationError) && (
            <p className="form-error" role="alert">{formError || activationError}</p>
          )}
          <button
            className="btn-primary w-full"
            type="submit"
            disabled={activationStatus === "loading"}
          >
            {activationStatus === "loading" ? "Activating…" : "Activate account"}
          </button>
        </form>
      </section>
    </main>
  );
};

export default ActivateAccount;
