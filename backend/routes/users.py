"""
routes/users.py — Fixed version
================================
Resume upload now works with AND without Cloudinary configured.
Falls back to saving the file locally on the server if Cloudinary
credentials are missing.
"""

import os
import uuid
from pathlib import Path
from flask import Blueprint, request, jsonify, g
from marshmallow import ValidationError

from models.user import UserModel, UserUpdateSchema, SkillSchema
from models.notification import NotificationModel
from models.opportunity import OpportunityModel
from middleware.auth import login_required

users_bp      = Blueprint("users", __name__)
update_schema = UserUpdateSchema()
skill_schema  = SkillSchema()

# Local fallback upload directory (inside backend folder)
UPLOAD_DIR = Path(__file__).parent.parent / "uploads" / "resumes"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def _upload_to_cloudinary(file, public_id: str) -> str:
    """Upload file to Cloudinary. Returns secure URL."""
    import cloudinary.uploader
    result = cloudinary.uploader.upload(
        file,
        folder="skillbridge/resumes",
        public_id=public_id,
        resource_type="raw",
        overwrite=True,
    )
    return result["secure_url"]


def _save_locally(file, user_id: str) -> str:
    """Save file to local disk. Returns a relative URL path."""
    ext      = Path(file.filename).suffix.lower() or ".pdf"
    filename = f"{user_id}_{uuid.uuid4().hex[:8]}{ext}"
    save_path = UPLOAD_DIR / filename
    file.save(str(save_path))

    # Return a server-relative URL so the frontend can download it
    base_url = os.getenv("API_BASE_URL", "http://localhost:5000")
    return f"{base_url}/uploads/resumes/{filename}"


def _cloudinary_configured() -> bool:
    return bool(
        os.getenv("CLOUDINARY_CLOUD_NAME") and
        os.getenv("CLOUDINARY_API_KEY") and
        os.getenv("CLOUDINARY_API_SECRET")
    )


# ── Static file serving for local uploads ─────────────────────────────────────
from flask import send_from_directory

@users_bp.get("/uploads/resumes/<filename>")
def serve_resume(filename):
    """Serve locally stored resume files."""
    return send_from_directory(str(UPLOAD_DIR), filename)


# ── Profile endpoints ──────────────────────────────────────────────────────────
@users_bp.get("/me")
@login_required
def get_me():
    return jsonify({"user": UserModel.safe_dict(g.current_user)}), 200


@users_bp.put("/me")
@login_required
def update_me():
    data = request.get_json(silent=True) or {}
    try:
        validated = update_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 422

    UserModel.update(g.user_id, validated)
    UserModel.recalculate_profile_completion(g.user_id)
    updated = UserModel.find_by_id(g.user_id)
    return jsonify({"message": "Profile updated", "user": UserModel.safe_dict(updated)}), 200


@users_bp.post("/avatar")
@login_required
def upload_avatar():
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]

    # Validate content type
    allowed_types = {"image/jpeg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed_types:
        return jsonify({"error": "Only JPEG, PNG, WEBP or GIF images are allowed"}), 400

    if _cloudinary_configured():
        try:
            import cloudinary.uploader
            result = cloudinary.uploader.upload(
                file,
                folder="skillbridge/avatars",
                public_id=f"avatar_{g.user_id}",
                overwrite=True,
                transformation=[{"width": 300, "height": 300, "crop": "fill"}],
            )
            url = result["secure_url"]
        except Exception as exc:
            return jsonify({"error": f"Cloudinary upload failed: {exc}"}), 500
    else:
        # Local fallback for avatars
        ext      = Path(file.filename).suffix.lower() or ".jpg"
        filename = f"avatar_{g.user_id}{ext}"
        avatar_dir = Path(__file__).parent.parent / "uploads" / "avatars"
        avatar_dir.mkdir(parents=True, exist_ok=True)
        file.save(str(avatar_dir / filename))
        base_url = os.getenv("API_BASE_URL", "http://localhost:5000")
        url = f"{base_url}/uploads/avatars/{filename}"

    UserModel.update(g.user_id, {"avatar_url": url})
    UserModel.recalculate_profile_completion(g.user_id)
    return jsonify({"message": "Avatar uploaded", "avatar_url": url}), 200


@users_bp.post("/resume")
@login_required
def upload_resume():
    """
    Upload resume — works with Cloudinary (production) or local disk (development).
    Accepts: PDF, DOC, DOCX
    Max size: 5 MB (enforced by Flask MAX_CONTENT_LENGTH)
    """
    if "file" not in request.files:
        return jsonify({"error": "No file provided. Make sure the field name is 'file'"}), 400

    file = request.files["file"]

    if not file.filename:
        return jsonify({"error": "No file selected"}), 400

    # Validate file type
    allowed_extensions = {".pdf", ".doc", ".docx"}
    allowed_mimes = {
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    ext  = Path(file.filename).suffix.lower()
    mime = file.content_type or ""

    if ext not in allowed_extensions and mime not in allowed_mimes:
        return jsonify({
            "error": f"Invalid file type '{ext}'. Only PDF, DOC, and DOCX are allowed."
        }), 400

    # ── Try Cloudinary first, fall back to local storage ──────────────────
    source = "cloudinary"
    try:
        if _cloudinary_configured():
            url = _upload_to_cloudinary(file, f"resume_{g.user_id}")
        else:
            url    = _save_locally(file, g.user_id)
            source = "local"
    except Exception as exc:
        # If Cloudinary fails for any reason, fall back to local
        try:
            file.seek(0)          # reset stream after failed read
            url    = _save_locally(file, g.user_id)
            source = "local"
        except Exception as exc2:
            return jsonify({
                "error": "Upload failed",
                "details": str(exc2),
            }), 500

    # ── Save URL to user profile ───────────────────────────────────────────
    UserModel.update(g.user_id, {"resume_url": url})
    UserModel.recalculate_profile_completion(g.user_id)

    return jsonify({
        "message":    "Resume uploaded successfully",
        "resume_url": url,
        "source":     source,            # "cloudinary" or "local"
        "note":       None if source == "cloudinary" else
                      "Cloudinary not configured — resume saved on local server disk.",
    }), 200


# ── Skills ─────────────────────────────────────────────────────────────────────
@users_bp.post("/skills")
@login_required
def add_skill():
    data = request.get_json(silent=True) or {}
    try:
        validated = skill_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 422

    current_skills = [s["name"].lower() for s in g.current_user.get("skills", [])]
    if validated["name"].lower() in current_skills:
        return jsonify({"error": f"Skill '{validated['name']}' is already in your profile"}), 409

    UserModel.add_skill(g.user_id, validated)
    UserModel.recalculate_profile_completion(g.user_id)
    updated = UserModel.find_by_id(g.user_id)
    return jsonify({
        "message": f"Skill '{validated['name']}' added",
        "user":    UserModel.safe_dict(updated),
    }), 201


@users_bp.delete("/skills/<skill_name>")
@login_required
def remove_skill(skill_name):
    UserModel.remove_skill(g.user_id, skill_name)
    UserModel.recalculate_profile_completion(g.user_id)
    return jsonify({"message": f"Skill '{skill_name}' removed"}), 200


# ── Bookmarks ──────────────────────────────────────────────────────────────────
@users_bp.post("/bookmarks/<opp_id>")
@login_required
def toggle_bookmark(opp_id):
    # Validate that opp_id looks like a MongoDB ObjectId before touching DB
    if not opp_id or len(opp_id) != 24:
        return jsonify({"error": "Invalid opportunity ID"}), 400
    try:
        added = UserModel.toggle_bookmark(g.user_id, opp_id)
    except Exception:
        return jsonify({"error": "Invalid opportunity ID format"}), 400
    return jsonify({"message": "saved" if added else "removed", "bookmarked": added}), 200


@users_bp.get("/bookmarks")
@login_required
def get_bookmarks():
    user         = UserModel.find_by_id(g.user_id)
    bookmark_ids = user.get("bookmarks", [])
    opps = []
    for oid in bookmark_ids:
        try:
            opp = OpportunityModel.find_by_id(oid)
            if opp:
                opps.append(OpportunityModel.safe_dict(opp))
        except Exception:
            continue   # skip malformed IDs silently
    return jsonify({"bookmarks": opps}), 200


# ── Notifications ──────────────────────────────────────────────────────────────
@users_bp.get("/notifications")
@login_required
def get_notifications():
    unread_only  = request.args.get("unread") == "true"
    notifs       = NotificationModel.get_for_user(g.user_id, unread_only)
    unread_count = NotificationModel.unread_count(g.user_id)
    return jsonify({"notifications": notifs, "unread_count": unread_count}), 200


@users_bp.put("/notifications/read")
@login_required
def mark_notifications_read():
    notif_id = (request.get_json(silent=True) or {}).get("notif_id")
    NotificationModel.mark_read(g.user_id, notif_id)
    return jsonify({"message": "Marked as read"}), 200


# ── Public profile ─────────────────────────────────────────────────────────────
@users_bp.get("/<user_id>")
@login_required
def public_profile(user_id):
    # Validate ObjectId length before DB query
    if not user_id or len(user_id) != 24:
        return jsonify({"error": "Invalid user ID"}), 400
    user = UserModel.find_by_id(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    safe = UserModel.safe_dict(user)
    if g.current_user.get("role") != "admin":
        safe.pop("email", None)
    return jsonify({"user": safe}), 200
