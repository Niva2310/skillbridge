# backend/tests/test_token_utils.py
# ────────────────────────────────────
# Tests for password-reset token generation & verification.

import pytest
import time
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from utils.token_utils import generate_reset_token, verify_reset_token


class TestTokenUtils:
    def test_generate_returns_string(self):
        token = generate_reset_token("user@example.com")
        assert isinstance(token, str)
        assert len(token) > 10

    def test_verify_valid_token(self):
        token = generate_reset_token("user@example.com")
        email = verify_reset_token(token)
        assert email == "user@example.com"

    def test_verify_different_emails(self):
        emails = ["alice@test.com", "bob@test.com", "carol@example.org"]
        for e in emails:
            token = generate_reset_token(e)
            assert verify_reset_token(token) == e

    def test_tampered_token_returns_none(self):
        token = generate_reset_token("user@example.com")
        # Flip a character in the middle
        mid = len(token) // 2
        tampered = token[:mid] + ("A" if token[mid] != "A" else "B") + token[mid+1:]
        assert verify_reset_token(tampered) is None

    def test_empty_string_returns_none(self):
        assert verify_reset_token("") is None

    def test_random_string_returns_none(self):
        assert verify_reset_token("not.a.valid.token") is None

    def test_token_uniqueness(self):
        """Two calls with same email should produce different tokens (due to timestamp)."""
        t1 = generate_reset_token("same@example.com")
        time.sleep(1)                         # ensure different timestamp
        t2 = generate_reset_token("same@example.com")
        assert t1 != t2

    def test_expired_token_returns_none(self, monkeypatch):
        """Simulate an already-expired token by patching time."""
        import utils.token_utils as tu
        # Generate with a past expiry
        original_time = time.time
        monkeypatch.setattr("utils.token_utils.TOKEN_TTL", -1)  # expire immediately
        token = generate_reset_token("expire@example.com")
        monkeypatch.setattr("utils.token_utils.TOKEN_TTL", 3600)  # restore
        result = verify_reset_token(token)
        assert result is None
