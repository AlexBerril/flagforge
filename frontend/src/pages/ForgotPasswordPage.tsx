import { FormEvent, useState } from "react";
import { Link } from "react-router";

import { forgotPassword } from "../api/authApi";
import { AuthLayout } from "./AuthLayout";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      await forgotPassword(email);
      setIsSent(true);
    } catch (error) {
      console.error(error);
      setError("Failed to send reset email");
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1 className="auth-title">Reset password</h1>

        {isSent ? (
          <>
            <p>If account exists, reset email has been sent.</p>
            <div className="auth-link-row">
              <Link to="/login">Back to login</Link>
            </div>
          </>
        ) : (
          <>
            <label className="auth-label">Email</label>
            <input
              className="retro-input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            {error && <p className="retro-error">{error}</p>}

            <button className="retro-button" type="submit">
              Send reset link
            </button>

            <div className="auth-link-row">
              <Link to="/login">Back to login</Link>
            </div>
          </>
        )}
      </form>
    </AuthLayout>
  );
}