# backend/tests/test_auth.py
# ─────────────────────────────
# Unit tests for authentication routes.
# Run:  pytest tests/ -v

import pytest
import json
from app import create_app
from config.db import mongo


@pytest.fixture(scope="module")
def app():
    """Create a test Flask application."""
    application = create_app("testing")
    application.config.update({
        "TESTING": True,
        "MONGO_URI": "mongodb://localhost:27017/skillbridge_test",
        "JWT_SECRET_KEY": "test-secret",
    })
    yield application


@pytest.fixture(scope="module")
def client(app):
    return app.test_client()


@pytest.fixture(scope="module")
def auth_headers(client):
    """Register + login a test user and return JWT headers."""
    # Register
    client.post("/api/auth/register", json={
        "name": "Test User",
        "email": "test@example.com",
        "password": "password123",
        "role": "student",
    })
    # Login
    res = client.post("/api/auth/login", json={
        "email": "test@example.com",
        "password": "password123",
    })
    token = json.loads(res.data)["access_token"]
    return {"Authorization": f"Bearer {token}"}


# ── Auth tests ────────────────────────────────────────────────────────────────

class TestRegister:
    def test_register_success(self, client):
        res = client.post("/api/auth/register", json={
            "name": "New User",
            "email": "newuser@example.com",
            "password": "password123",
            "role": "student",
        })
        data = json.loads(res.data)
        assert res.status_code == 201
        assert "access_token" in data
        assert data["user"]["email"] == "newuser@example.com"

    def test_register_duplicate_email(self, client):
        payload = {"name": "Dup", "email": "dup@example.com", "password": "pass123", "role": "student"}
        client.post("/api/auth/register", json=payload)
        res = client.post("/api/auth/register", json=payload)
        assert res.status_code == 409

    def test_register_missing_fields(self, client):
        res = client.post("/api/auth/register", json={"email": "nopw@example.com"})
        assert res.status_code == 422

    def test_register_short_password(self, client):
        res = client.post("/api/auth/register", json={
            "name": "Shorty", "email": "shorty@example.com",
            "password": "123", "role": "student",
        })
        assert res.status_code == 422


class TestLogin:
    def test_login_success(self, client):
        client.post("/api/auth/register", json={
            "name": "Login Test", "email": "logintest@example.com",
            "password": "mypassword", "role": "student",
        })
        res = client.post("/api/auth/login", json={
            "email": "logintest@example.com", "password": "mypassword",
        })
        data = json.loads(res.data)
        assert res.status_code == 200
        assert "access_token" in data

    def test_login_wrong_password(self, client):
        res = client.post("/api/auth/login", json={
            "email": "logintest@example.com", "password": "wrongpassword",
        })
        assert res.status_code == 401

    def test_login_unknown_email(self, client):
        res = client.post("/api/auth/login", json={
            "email": "nobody@example.com", "password": "password123",
        })
        assert res.status_code == 401

    def test_login_missing_email(self, client):
        res = client.post("/api/auth/login", json={"password": "password123"})
        assert res.status_code == 400


class TestMe:
    def test_get_me_authenticated(self, client, auth_headers):
        res = client.get("/api/auth/me", headers=auth_headers)
        data = json.loads(res.data)
        assert res.status_code == 200
        assert "user" in data
        assert "password" not in data["user"]

    def test_get_me_unauthenticated(self, client):
        res = client.get("/api/auth/me")
        assert res.status_code == 401

    def test_get_me_invalid_token(self, client):
        res = client.get("/api/auth/me", headers={"Authorization": "Bearer bad.token.here"})
        assert res.status_code == 401


class TestForgotPassword:
    def test_forgot_password_known_email(self, client):
        # Should always return 200 to prevent email enumeration
        res = client.post("/api/auth/forgot-password", json={"email": "test@example.com"})
        assert res.status_code == 200

    def test_forgot_password_unknown_email(self, client):
        res = client.post("/api/auth/forgot-password", json={"email": "ghost@example.com"})
        assert res.status_code == 200  # still 200 — don't expose user existence

    def test_forgot_password_missing_email(self, client):
        res = client.post("/api/auth/forgot-password", json={})
        assert res.status_code == 400


# ── Health check ──────────────────────────────────────────────────────────────

class TestHealth:
    def test_health_endpoint(self, client):
        res = client.get("/api/health")
        data = json.loads(res.data)
        assert res.status_code == 200
        assert data["status"] == "ok"
