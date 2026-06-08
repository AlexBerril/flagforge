import { FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { resetPassword } from "../api/authApi";
import { AuthLayout } from "./AuthLayout";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();

  const [password, setPassword] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    const token = searchParams.get("token");

    if (!token) {
      setError("Token not found");
      return;
    }

    try {
      await resetPassword(token, password);
      setIsSuccess(true);
    } catch (error) {
      console.error(error);
      setError("Invalid or expired token");
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1 className="auth-title">New password</h1>

        {isSuccess ? (
          <>
            <p>Password has been changed.</p>
            <div className="auth-link-row">
              <Link to="/login">Go to login</Link>
            </div>
          </>
        ) : (
          <>
            <label className="auth-label">New password</label>
            <input
              className="retro-input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            {error && <p className="retro-error">{error}</p>}

            <button className="retro-button" type="submit">
              Change password
            </button>
          </>
        )}
      </form>
    </AuthLayout>
  );
}