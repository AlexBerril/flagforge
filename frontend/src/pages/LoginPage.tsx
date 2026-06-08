import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";

import { loginUser } from "../api/authApi";
import { AuthLayout } from "./AuthLayout";

export function LoginPage() {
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

      const data = await loginUser({
        email,
        password,
      });

      localStorage.setItem("access_token", data.access_token);
      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      setError("Не удалось войти. Проверь email и пароль.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <AuthLayout>
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1 className="auth-title">Вход</h1>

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
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {error && <p className="retro-error">{error}</p>}

        <div className="auth-actions">
          <button type="submit" className="retro-button" disabled={isLoading}>
            {isLoading ? "WAIT..." : "OK"}
          </button>
        </div>

        <div className="auth-link-row">
          <span>Нет аккаунта? </span>
          <Link to="/register">Зарегистрироваться</Link>
        </div>
        <div className="auth-link-row">
            <Link to="/forgot-password">Забыли пароль?</Link>
        </div>
      </form>
    </AuthLayout>
  );
}