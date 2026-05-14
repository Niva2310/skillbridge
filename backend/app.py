"""
SkillBridge Backend — Flask Application Entry Point
====================================================
Main app factory and server bootstrap.
"""

from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO
from dotenv import load_dotenv
import os

from config.db import init_db
from config.cloudinary_config import init_cloudinary
from routes.auth import auth_bp
from routes.users import users_bp
from routes.mentors import mentors_bp
from routes.projects import projects_bp
from routes.opportunities import opportunities_bp
from routes.ai_routes import ai_bp
from routes.admin import admin_bp
from middleware.error_handler import register_error_handlers

# Load environment variables
load_dotenv()

# Initialise Socket.IO (shared instance, imported by routes that need it)
socketio = SocketIO(cors_allowed_origins="*")


def create_app(config_name: str = "development") -> Flask:
    """Application factory — creates and configures the Flask app."""
    app = Flask(__name__)

    # ── Core config ────────────────────────────────────────────────────────────
    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "change-me-in-production")
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "jwt-secret-change-me")
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = int(os.getenv("JWT_EXPIRES_HOURS", 24)) * 3600
    app.config["MONGO_URI"] = os.getenv(
        "MONGODB_URI", "mongodb://localhost:27017/skillbridge"
    )
    app.config["CLOUDINARY_URL"] = os.getenv("CLOUDINARY_URL", "")
    app.config["MAX_CONTENT_LENGTH"] = 16 * 1024 * 1024  # 16 MB upload limit

    # ── Extensions ─────────────────────────────────────────────────────────────
    CORS(app, resources={r"/api/*": {"origins": os.getenv("CLIENT_URL", "*")}})
    JWTManager(app)
    socketio.init_app(app)

    # ── External services ──────────────────────────────────────────────────────
    init_db(app)
    init_cloudinary()

    # ── Blueprints ─────────────────────────────────────────────────────────────
    app.register_blueprint(auth_bp,          url_prefix="/api/auth")
    app.register_blueprint(users_bp,         url_prefix="/api/users")
    app.register_blueprint(mentors_bp,       url_prefix="/api/mentors")
    app.register_blueprint(projects_bp,      url_prefix="/api/projects")
    app.register_blueprint(opportunities_bp, url_prefix="/api/opportunities")
    app.register_blueprint(ai_bp,            url_prefix="/api/ai")
    app.register_blueprint(admin_bp,         url_prefix="/api/admin")

    # ── Error handlers ─────────────────────────────────────────────────────────
    register_error_handlers(app)

    # ── Health-check ───────────────────────────────────────────────────────────
    @app.get("/api/health")
    def health():
        return {"status": "ok", "service": "SkillBridge API"}, 200

    return app


# ── Dev server ────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    app = create_app()
    socketio.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 5000)),
        debug=os.getenv("FLASK_ENV") == "development",
    )
