"""
routes/admin.py — Admin panel: user management, stats, reports
==============================================================
GET  /api/admin/stats
GET  /api/admin/users
PUT  /api/admin/users/<user_id>
DELETE /api/admin/users/<user_id>
GET  /api/admin/reports
PUT  /api/admin/reports/<report_id>
GET  /api/admin/opportunities
DELETE /api/admin/opportunities/<opp_id>
"""

from flask import Blueprint, request, jsonify, g
from bson import ObjectId
from datetime import datetime, timezone

from config.db import mongo
from models.user import UserModel
from models.opportunity import OpportunityModel
from middleware.auth import admin_required

admin_bp = Blueprint("admin", __name__)


def _paginate(query_fn, page, per_page):
    skip = (page - 1) * per_page
    return query_fn, skip, per_page


# ── Dashboard stats ────────────────────────────────────────────────────────────
@admin_bp.get("/stats")
@admin_required
def stats():
    total_students    = mongo.db.users.count_documents({"role": "student"})
    total_mentors     = mongo.db.users.count_documents({"role": "mentor"})
    total_opps        = mongo.db.opportunities.count_documents({"is_active": True})
    total_projects    = mongo.db.projects.count_documents({})
    total_sessions    = mongo.db.sessions.count_documents({})
    total_applications = sum(
        len(o.get("applicants", []))
        for o in mongo.db.opportunities.find({}, {"applicants": 1})
    )
    pending_reports = mongo.db.reports.count_documents({"status": "pending"})
    return jsonify({
        "students":     total_students,
        "mentors":      total_mentors,
        "opportunities": total_opps,
        "projects":     total_projects,
        "sessions":     total_sessions,
        "applications": total_applications,
        "pending_reports": pending_reports,
    }), 200


# ── User management ────────────────────────────────────────────────────────────
@admin_bp.get("/users")
@admin_required
def list_users():
    page     = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 20))
    search   = request.args.get("q", "")
    role     = request.args.get("role")

    query = {}
    if role:
        query["role"] = role
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
        ]
    skip  = (page - 1) * per_page
    total = mongo.db.users.count_documents(query)
    users = list(mongo.db.users.find(query).skip(skip).limit(per_page))
    return jsonify({
        "users": [UserModel.safe_dict(u) for u in users],
        "total": total,
        "page":  page,
        "pages": (total + per_page - 1) // per_page,
    }), 200


@admin_bp.put("/users/<user_id>")
@admin_required
def update_user(user_id):
    data    = request.get_json(silent=True) or {}
    allowed = {"role", "is_active", "name", "email"}
    update  = {k: v for k, v in data.items() if k in allowed}
    if not update:
        return jsonify({"error": "No valid fields to update"}), 400
    update["updated_at"] = datetime.now(timezone.utc)
    mongo.db.users.update_one({"_id": ObjectId(user_id)}, {"$set": update})
    return jsonify({"message": "User updated"}), 200


@admin_bp.delete("/users/<user_id>")
@admin_required
def delete_user(user_id):
    if user_id == g.user_id:
        return jsonify({"error": "Cannot delete your own account"}), 403
    mongo.db.users.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"is_active": False, "updated_at": datetime.now(timezone.utc)}}
    )
    return jsonify({"message": "User deactivated"}), 200


# ── Reports / moderation ───────────────────────────────────────────────────────
@admin_bp.get("/reports")
@admin_required
def list_reports():
    status = request.args.get("status", "pending")
    reports = list(mongo.db.reports.find({"status": status}).sort("created_at", -1))
    for r in reports:
        r["_id"] = str(r["_id"])
        if r.get("created_at"):
            r["created_at"] = r["created_at"].isoformat()
    return jsonify({"reports": reports}), 200


@admin_bp.put("/reports/<report_id>")
@admin_required
def resolve_report(report_id):
    action = (request.get_json(silent=True) or {}).get("action")
    if action not in ("resolve", "dismiss"):
        return jsonify({"error": "Action must be 'resolve' or 'dismiss'"}), 400
    new_status = "resolved" if action == "resolve" else "dismissed"
    mongo.db.reports.update_one(
        {"_id": ObjectId(report_id)},
        {"$set": {"status": new_status, "resolved_by": g.user_id,
                  "resolved_at": datetime.now(timezone.utc)}}
    )
    return jsonify({"message": f"Report {new_status}"}), 200


# ── Opportunity management ─────────────────────────────────────────────────────
@admin_bp.get("/opportunities")
@admin_required
def list_opps():
    page     = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 20))
    skip     = (page - 1) * per_page
    total    = mongo.db.opportunities.count_documents({})
    opps     = list(mongo.db.opportunities.find().sort("created_at", -1).skip(skip).limit(per_page))
    return jsonify({
        "opportunities": [OpportunityModel.safe_dict(o) for o in opps],
        "total": total,
    }), 200


@admin_bp.delete("/opportunities/<opp_id>")
@admin_required
def delete_opp(opp_id):
    mongo.db.opportunities.update_one(
        {"_id": ObjectId(opp_id)},
        {"$set": {"is_active": False}}
    )
    return jsonify({"message": "Opportunity removed"}), 200
