"""
routes/auth.py — Authentication endpoints
==========================================
POST /api/auth/register
POST /api/auth/login
POST /api/auth/google
POST /api/auth/forgot-password
PUT  /api/auth/reset-password/<token>
POST /api/auth/refresh
GET  /api/auth/me
"""

from flask import Blueprint, request, jsonify, g
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    jwt_required,
    get_jwt_identity,
)
from marshmallow import ValidationError
import firebase_admin
from firebase_admin import auth as firebase_auth
import os

from models.user import UserModel, UserRegisterSchema
from middleware.auth import login_required
from utils.email_utils import send_password_reset_email
from utils.token_utils import generate_reset_token, verify_reset_token

auth_bp = Blueprint("auth", __name__)
register_schema = UserRegisterSchema()


# ── Register ───────────────────────────────────────────────────────────────────
@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    try:
        validated = register_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 422

    # Prevent duplicate accounts
    if UserModel.find_by_email(validated["email"]):
        return jsonify({"error": "An account with this email already exists"}), 409

    user = UserModel.create(
        name=validated["name"],
        email=validated["email"],
        password=validated["password"],
        role=validated.get("role", "student"),
    )

    user_id = str(user["_id"])
    access_token  = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)

    return jsonify({
        "message":       "Account created successfully",
        "access_token":  access_token,
        "refresh_token": refresh_token,
        "user":          UserModel.safe_dict(user),
    }), 201


# ── Login ──────────────────────────────────────────────────────────────────────
@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = UserModel.find_by_email(email)
    if not user or not UserModel.verify_password(password, user.get("password", "")):
        return jsonify({"error": "Invalid email or password"}), 401

    if not user.get("is_active"):
        return jsonify({"error": "Account has been deactivated"}), 403

    user_id = str(user["_id"])
    access_token  = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)

    return jsonify({
        "message":       "Login successful",
        "access_token":  access_token,
        "refresh_token": refresh_token,
        "user":          UserModel.safe_dict(user),
    }), 200


# ── Google OAuth via Firebase ──────────────────────────────────────────────────
@auth_bp.post("/google")
def google_auth():
    """
    Frontend sends the Firebase ID token obtained after Google sign-in.
    We verify it server-side, then issue our own JWT.
    """
    data       = request.get_json(silent=True) or {}
    id_token   = data.get("id_token")

    if not id_token:
        return jsonify({"error": "Firebase ID token is required"}), 400

    try:
        decoded = firebase_auth.verify_id_token(id_token)
    except Exception as exc:
        return jsonify({"error": f"Invalid Firebase token: {exc}"}), 401

    email = decoded.get("email", "").lower()
    name  = decoded.get("name", email.split("@")[0])

    user = UserModel.find_by_email(email)
    if not user:
        # Auto-create account for new Google users
        user = UserModel.create(
            name=name,
            email=email,
            password=os.urandom(24).hex(),   # random unusable password
            role="student",
        )
        # Set avatar from Google photo
        if decoded.get("picture"):
            UserModel.update(str(user["_id"]), {"avatar_url": decoded["picture"]})

    user_id       = str(user["_id"])
    access_token  = create_access_token(identity=user_id)
    refresh_token = create_refresh_token(identity=user_id)

    return jsonify({
        "message":       "Google login successful",
        "access_token":  access_token,
        "refresh_token": refresh_token,
        "user":          UserModel.safe_dict(user),
    }), 200


# ── Refresh token ──────────────────────────────────────────────────────────────
@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    user_id      = get_jwt_identity()
    access_token = create_access_token(identity=user_id)
    return jsonify({"access_token": access_token}), 200


# ── Get current user ───────────────────────────────────────────────────────────
@auth_bp.get("/me")
@login_required
def me():
    return jsonify({"user": UserModel.safe_dict(g.current_user)}), 200


# ── Forgot password ────────────────────────────────────────────────────────────
@auth_bp.post("/forgot-password")
def forgot_password():
    email = (request.get_json(silent=True) or {}).get("email", "").strip().lower()
    if not email:
        return jsonify({"error": "Email is required"}), 400

    user = UserModel.find_by_email(email)
    # Always return 200 to prevent email enumeration
    if user:
        token = generate_reset_token(email)
        send_password_reset_email(email, token)

    return jsonify({"message": "If an account exists, a reset link has been sent"}), 200


# ── Reset password ─────────────────────────────────────────────────────────────
@auth_bp.put("/reset-password/<token>")
def reset_password(token):
    new_password = (request.get_json(silent=True) or {}).get("password", "")
    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    email = verify_reset_token(token)
    if not email:
        return jsonify({"error": "Invalid or expired reset token"}), 400

    user = UserModel.find_by_email(email)
    if not user:
        return jsonify({"error": "Account not found"}), 404

    import bcrypt
    hashed = bcrypt.hashpw(new_password.encode(), bcrypt.gensalt()).decode()
    UserModel.update(str(user["_id"]), {"password": hashed})

    return jsonify({"message": "Password updated successfully"}), 200
