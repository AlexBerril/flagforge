import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { registerUser } from "../api/authApi";
import { AuthLayout } from "./AuthLayout";

export function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim()) {
      setError("Email обязателен.");
      return;
    }

    if (!password.trim()) {
      setError("Пароль обязателен.");
      return;
    }

    try {
      setError("");
      setIsLoading(true);

      await registerUser({
        email,
        password,
      });

      navigate("/login");
    } catch (error) {
      console.error(error);
      setError("Не удалось создать аккаунт. Возможно, email уже занят.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1 className="auth-title">Регистрация</h1>

        <div className="retro-field">
          <label>Email</label>

          <input
            type="email"
            value={email}
            autoComplete="username"
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <div className="retro-field">
          <label>Password</label>

          <input
            type="password"
            value={password}
            autoComplete="new-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error && <p className="retro-error">{error}</p>}

        <div className="auth-actions">
          <button type="submit" className="retro-button" disabled={isLoading}>
            {isLoading ? "WAIT..." : "CREATE"}
          </button>
        </div>

        <div className="auth-link-row">
          <span>Уже есть аккаунт? </span>
          <Link to="/login">Войти</Link>
        </div>
      </form>
    </AuthLayout>
  );
}