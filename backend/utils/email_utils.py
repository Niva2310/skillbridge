"""
utils/email_utils.py — Nodemailer-style transactional email via Python
"""

import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText


def _build_smtp():
    host = os.getenv("EMAIL_HOST", "smtp.gmail.com")
    port = int(os.getenv("EMAIL_PORT", 587))
    user = os.getenv("EMAIL_USER")
    pw   = os.getenv("EMAIL_PASS")
    server = smtplib.SMTP(host, port)
    server.starttls()
    server.login(user, pw)
    return server, user


def _send(to: str, subject: str, html: str):
    """Send an HTML email. Silently fails if SMTP is unconfigured."""
    user_env = os.getenv("EMAIL_USER")
    if not user_env:
        print(f"[Email] SMTP not configured — would send to {to}: {subject}")
        return
    try:
        server, from_addr = _build_smtp()
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"]    = os.getenv("EMAIL_FROM", f"SkillBridge <{from_addr}>")
        msg["To"]      = to
        msg.attach(MIMEText(html, "html"))
        server.sendmail(from_addr, to, msg.as_string())
        server.quit()
    except Exception as exc:
        print(f"[Email] Failed to send to {to}: {exc}")


def send_password_reset_email(to: str, token: str):
    client_url = os.getenv("CLIENT_URL", "http://localhost:5173")
    reset_url  = f"{client_url}/reset-password/{token}"
    html = f"""
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;">
      <h2 style="color:#6382ff;">SkillBridge — Reset your password</h2>
      <p>Click the button below to reset your password. This link expires in 1 hour.</p>
      <a href="{reset_url}"
         style="display:inline-block;padding:12px 28px;background:#6382ff;
                color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
        Reset Password
      </a>
      <p style="color:#888;font-size:12px;margin-top:24px;">
        If you did not request this, ignore this email.
      </p>
    </div>
    """
    _send(to, "SkillBridge — Password Reset", html)


def send_welcome_email(to: str, name: str):
    html = f"""
    <div style="font-family:sans-serif;max-width:520px;margin:auto;padding:32px;">
      <h2 style="color:#6382ff;">Welcome to SkillBridge, {name}! 🚀</h2>
      <p>Your account is ready. Start by completing your profile and exploring
         your AI-powered career roadmap.</p>
      <a href="{os.getenv('CLIENT_URL','http://localhost:5173')}/dashboard"
         style="display:inline-block;padding:12px 28px;background:#6382ff;
                color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
        Go to Dashboard
      </a>
    </div>
    """
    _send(to, "Welcome to SkillBridge!", html)
