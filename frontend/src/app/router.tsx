import { createBrowserRouter } from "react-router";

import { LandingPage } from "../pages/LandingPage";
import { LoginPage } from "../pages/LoginPage";
import { RegisterPage } from "../pages/RegisterPage";
import { DashboardPage } from "../pages/DashboardPage";
import { VerifyEmailPage } from "../pages/VerifyEmailPage";
import { ForgotPasswordPage } from "../pages/ForgotPasswordPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <LandingPage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/dashboard",
    element: <DashboardPage />,
  },
{
  path: "/verify-email",
  element: <VerifyEmailPage />,
},
{
  path: "/forgot-password",
  element: <ForgotPasswordPage />,
},
{
  path: "/reset-password",
  element: <ResetPasswordPage />,
},
]);