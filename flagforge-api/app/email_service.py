import os

import resend


RESEND_API_KEY = os.getenv("RESEND_API_KEY")
EMAIL_FROM = os.getenv("EMAIL_FROM")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

resend.api_key = RESEND_API_KEY


def send_email(to: str, subject: str, html: str) -> None:
    resend.Emails.send({
        "from": EMAIL_FROM,
        "to": [to],
        "subject": subject,
        "html": html,
    })


def send_verify_email(to: str, token: str) -> None:
    link = f"{FRONTEND_URL}/verify-email?token={token}"

    send_email(
        to=to,
        subject="Verify your FutureFlag account",
        html=f"""
        <h2>Verify your email</h2>
        <p>Click the link below:</p>
        <p><a href="{link}">{link}</a></p>
        """,
    )


def send_password_reset_email(to: str, token: str) -> None:
    link = f"{FRONTEND_URL}/reset-password?token={token}"

    send_email(
        to=to,
        subject="Reset your FutureFlag password",
        html=f"""
        <h2>Password reset</h2>
        <p>Click the link below:</p>
        <p><a href="{link}">{link}</a></p>
        """,
    )