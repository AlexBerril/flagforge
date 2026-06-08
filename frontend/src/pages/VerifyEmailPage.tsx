import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";

import { verifyEmail } from "../api/authApi";
import { AuthLayout } from "./AuthLayout";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();

  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function verify() {
      const token = searchParams.get("token");

      if (!token) {
        setError("Token not found");
        setIsLoading(false);
        return;
      }

      try {
        await verifyEmail(token);

        setIsSuccess(true);
      } catch (error) {
        console.error(error);
        setError("Invalid or expired token");
      } finally {
        setIsLoading(false);
      }
    }

    verify();
  }, [searchParams]);

  return (
    <AuthLayout>
      <div className="auth-form">
        <h1 className="auth-title">Email verification</h1>

        {isLoading && <p>VERIFYING...</p>}

        {!isLoading && isSuccess && (
          <>
            <p>Email successfully verified.</p>

            <div className="auth-link-row">
              <Link to="/login">Go to login</Link>
            </div>
          </>
        )}

        {!isLoading && error && (
          <p className="retro-error">{error}</p>
        )}
      </div>
    </AuthLayout>
  );
}