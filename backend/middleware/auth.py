"""
middleware/auth.py — JWT verification and role-based decorators
"""

from functools import wraps
from flask import jsonify, g
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity, get_jwt
from models.user import UserModel


def login_required(fn):
    """Verify JWT and attach current user to Flask g."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        try:
            verify_jwt_in_request()
        except Exception as exc:
            return jsonify({"error": "Unauthorised", "message": str(exc)}), 401

        user_id = get_jwt_identity()
        user = UserModel.find_by_id(user_id)
        if not user or not user.get("is_active"):
            return jsonify({"error": "Account not found or deactivated"}), 401

        g.current_user = user
        g.user_id = str(user["_id"])
        return fn(*args, **kwargs)
    return wrapper


def role_required(*roles):
    """Restrict endpoint to specific roles.  Usage: @role_required('admin')"""
    def decorator(fn):
        @wraps(fn)
        @login_required
        def wrapper(*args, **kwargs):
            if g.current_user.get("role") not in roles:
                return jsonify({"error": "Forbidden — insufficient permissions"}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def mentor_required(fn):
    """Shorthand for @role_required('mentor', 'admin')"""
    return role_required("mentor", "admin")(fn)


def admin_required(fn):
    """Shorthand for @role_required('admin')"""
    return role_required("admin")(fn)
