"""
routes/mentors.py — Mentor listing, profile, sessions, requests
===============================================================
GET  /api/mentors
GET  /api/mentors/<mentor_id>
POST /api/mentors/register         (become a mentor)
PUT  /api/mentors/<mentor_id>
POST /api/mentors/<mentor_id>/request   (student requests mentorship)
POST /api/mentors/sessions              (book a session)
GET  /api/mentors/sessions/mine         (mentor: list own sessions)
PUT  /api/mentors/sessions/<sid>/status (accept | reject | complete)
POST /api/mentors/<mentor_id>/review    (student rates mentor)
"""

from flask import Blueprint, request, jsonify, g
from marshmallow import ValidationError
from bson import ObjectId
from datetime import datetime, timezone

from models.mentor import MentorModel, MentorCreateSchema
from models.notification import NotificationModel
from models.user import UserModel
from config.db import mongo
from middleware.auth import login_required, mentor_required

mentors_bp    = Blueprint("mentors", __name__)
create_schema = MentorCreateSchema()


# ── List mentors ───────────────────────────────────────────────────────────────
@mentors_bp.get("")
def list_mentors():
    filters = {
        "expertise":   request.args.get("expertise"),
        "min_rating":  request.args.get("min_rating"),
    }
    page     = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 12))
    docs, total = MentorModel.list_all(filters, page, per_page)

    # Attach basic user info
    result = []
    for m in docs:
        m_dict = MentorModel.safe_dict(m)
        user = UserModel.find_by_id(m["user_id"])
        if user:
            m_dict["name"]       = user.get("name")
            m_dict["avatar_url"] = user.get("avatar_url")
        result.append(m_dict)

    return jsonify({
        "mentors": result,
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page,
    }), 200


# ── Get single mentor ──────────────────────────────────────────────────────────
@mentors_bp.get("/<mentor_id>")
def get_mentor(mentor_id):
    mentor = MentorModel.find_by_id(mentor_id)
    if not mentor:
        return jsonify({"error": "Mentor not found"}), 404
    m_dict = MentorModel.safe_dict(mentor)
    user = UserModel.find_by_id(mentor["user_id"])
    if user:
        m_dict["name"]       = user.get("name")
        m_dict["avatar_url"] = user.get("avatar_url")
        m_dict["college"]    = user.get("college")
        m_dict["linkedin"]   = user.get("linkedin")
    return jsonify({"mentor": m_dict}), 200


# ── Register as mentor ─────────────────────────────────────────────────────────
@mentors_bp.post("/register")
@login_required
def register_mentor():
    # User must be a student who wants to become a mentor
    data = request.get_json(silent=True) or {}
    try:
        validated = create_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 422

    if MentorModel.find_by_user(g.user_id):
        return jsonify({"error": "Already registered as a mentor"}), 409

    mentor = MentorModel.create(g.user_id, validated)
    UserModel.update(g.user_id, {"role": "mentor"})
    return jsonify({"message": "Mentor profile created", "mentor": MentorModel.safe_dict(mentor)}), 201


# ── Request mentorship ─────────────────────────────────────────────────────────
@mentors_bp.post("/<mentor_id>/request")
@login_required
def request_mentorship(mentor_id):
    mentor = MentorModel.find_by_id(mentor_id)
    if not mentor:
        return jsonify({"error": "Mentor not found"}), 404

    message = (request.get_json(silent=True) or {}).get("message", "")

    # Store request in mentor_requests collection
    mongo.db.mentor_requests.insert_one({
        "mentor_id":  mentor_id,
        "student_id": g.user_id,
        "message":    message,
        "status":     "pending",
        "created_at": datetime.now(timezone.utc),
    })

    # Notify the mentor
    NotificationModel.create(
        user_id=mentor["user_id"],
        ntype="mentor_request",
        title="New mentorship request",
        message=f"{g.current_user['name']} wants to connect with you",
        link=f"/mentors/requests",
    )
    return jsonify({"message": "Mentorship request sent"}), 201


# ── Book a session ─────────────────────────────────────────────────────────────
@mentors_bp.post("/sessions")
@login_required
def book_session():
    data = request.get_json(silent=True) or {}
    mentor_id    = data.get("mentor_id")
    scheduled_at = data.get("scheduled_at")
    topic        = data.get("topic", "")

    if not mentor_id or not scheduled_at:
        return jsonify({"error": "mentor_id and scheduled_at are required"}), 400

    mentor = MentorModel.find_by_id(mentor_id)
    if not mentor:
        return jsonify({"error": "Mentor not found"}), 404

    session_doc = {
        "mentor_id":    mentor_id,
        "student_id":   g.user_id,
        "topic":        topic,
        "scheduled_at": datetime.fromisoformat(scheduled_at),
        "duration_min": int(data.get("duration_min", 45)),
        "status":       "pending",   # pending | confirmed | completed | cancelled
        "notes":        "",
        "rating":       None,
        "created_at":   datetime.now(timezone.utc),
    }
    result = mongo.db.sessions.insert_one(session_doc)

    # Notify mentor
    NotificationModel.create(
        user_id=mentor["user_id"],
        ntype="session_booked",
        title="Session booking request",
        message=f"{g.current_user['name']} booked a {topic} session",
        link="/mentor/dashboard",
    )
    return jsonify({"message": "Session booked", "session_id": str(result.inserted_id)}), 201


# ── Get mentor's own sessions ──────────────────────────────────────────────────
@mentors_bp.get("/sessions/mine")
@login_required
def my_sessions():
    role     = g.current_user.get("role")
    field    = "mentor_id" if role == "mentor" else "student_id"
    sessions = list(mongo.db.sessions.find({field: g.user_id}).sort("scheduled_at", 1))
    for s in sessions:
        s["_id"] = str(s["_id"])
        if s.get("scheduled_at"):
            s["scheduled_at"] = s["scheduled_at"].isoformat()
    return jsonify({"sessions": sessions}), 200


# ── Update session status ──────────────────────────────────────────────────────
@mentors_bp.put("/sessions/<session_id>/status")
@login_required
def update_session_status(session_id):
    status = (request.get_json(silent=True) or {}).get("status")
    allowed = ["confirmed", "completed", "cancelled"]
    if status not in allowed:
        return jsonify({"error": f"Status must be one of: {allowed}"}), 400

    session = mongo.db.sessions.find_one({"_id": ObjectId(session_id)})
    if not session:
        return jsonify({"error": "Session not found"}), 404

    mongo.db.sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": {"status": status, "updated_at": datetime.now(timezone.utc)}}
    )
    # Notify student when confirmed/cancelled
    if status in ("confirmed", "cancelled"):
        msg = "confirmed" if status == "confirmed" else "cancelled"
        NotificationModel.create(
            user_id=session["student_id"],
            ntype="session_booked",
            title=f"Session {msg}",
            message=f"Your session has been {msg} by the mentor",
        )
    return jsonify({"message": f"Session marked as {status}"}), 200


# ── Rate / review mentor ───────────────────────────────────────────────────────
@mentors_bp.post("/<mentor_id>/review")
@login_required
def review_mentor(mentor_id):
    data   = request.get_json(silent=True) or {}
    rating = float(data.get("rating", 0))
    if not (1 <= rating <= 5):
        return jsonify({"error": "Rating must be between 1 and 5"}), 400

    review_doc = {
        "mentor_id":  mentor_id,
        "student_id": g.user_id,
        "rating":     rating,
        "comment":    data.get("comment", ""),
        "created_at": datetime.now(timezone.utc),
    }
    mongo.db.reviews.insert_one(review_doc)

    # Recalculate average rating
    pipeline = [
        {"$match": {"mentor_id": mentor_id}},
        {"$group": {"_id": None, "avg": {"$avg": "$rating"}, "count": {"$sum": 1}}},
    ]
    agg = list(mongo.db.reviews.aggregate(pipeline))
    if agg:
        MentorModel.update_rating(mentor_id, agg[0]["avg"], agg[0]["count"])

    return jsonify({"message": "Review submitted"}), 201
