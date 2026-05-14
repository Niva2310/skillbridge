"""
utils/token_utils.py — Signed time-limited tokens for password reset
"""

import os
import hashlib
import hmac
import time
import base64

SECRET = os.getenv("SECRET_KEY", "change-me-in-production")
TOKEN_TTL = 3600  # 1 hour


def generate_reset_token(email: str) -> str:
    """Generate a signed, time-limited token for the given email."""
    expires = int(time.time()) + TOKEN_TTL
    payload = f"{email}:{expires}"
    sig = hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    raw = f"{payload}:{sig}"
    return base64.urlsafe_b64encode(raw.encode()).decode()


def verify_reset_token(token: str) -> str | None:
    """
    Verify token.  Returns email on success, None on failure/expiry.
    """
    try:
        raw     = base64.urlsafe_b64decode(token.encode()).decode()
        parts   = raw.rsplit(":", 2)
        if len(parts) != 3:
            return None
        email, expires_str, sig = parts
        expires = int(expires_str)
        if time.time() > expires:
            return None                       # expired
        payload  = f"{email}:{expires_str}"
        expected = hmac.new(SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None                       # tampered
        return email
    except Exception:
        return None
