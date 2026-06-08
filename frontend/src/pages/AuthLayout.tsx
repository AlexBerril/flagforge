import type { ReactNode } from "react";

type AuthLayoutProps = {
  children: ReactNode;
};

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="retro-desktop auth-desktop">
      <section className="auth-card">
        {children}
      </section>
    </div>
  );
}