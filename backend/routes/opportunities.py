"""
routes/opportunities.py — Internships, hackathons, job listings
"""

from flask import Blueprint, request, jsonify, g
from marshmallow import ValidationError

from models.opportunity import OpportunityModel, OpportunityCreateSchema
from models.notification import NotificationModel
from middleware.auth import login_required, admin_required

opportunities_bp = Blueprint("opportunities", __name__)
create_schema    = OpportunityCreateSchema()


@opportunities_bp.get("")
def list_opportunities():
    filters = {
        "type":      request.args.get("type"),
        "domain":    request.args.get("domain"),
        "work_mode": request.args.get("work_mode"),
        "skill":     request.args.get("skill"),
        "search":    request.args.get("q"),
    }
    page     = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 12))
    docs, total = OpportunityModel.list_all(filters, page, per_page)
    return jsonify({
        "opportunities": [OpportunityModel.safe_dict(d) for d in docs],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page,
    }), 200


@opportunities_bp.get("/<opp_id>")
def get_opportunity(opp_id):
    opp = OpportunityModel.find_by_id(opp_id)
    if not opp:
        return jsonify({"error": "Opportunity not found"}), 404
    return jsonify({"opportunity": OpportunityModel.safe_dict(opp)}), 200


@opportunities_bp.post("")
@login_required
@admin_required
def create_opportunity():
    data = request.get_json(silent=True) or {}
    try:
        validated = create_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 422
    opp = OpportunityModel.create(g.user_id, validated)
    return jsonify({"message": "Opportunity created", "opportunity": OpportunityModel.safe_dict(opp)}), 201


@opportunities_bp.post("/<opp_id>/apply")
@login_required
def apply(opp_id):
    success = OpportunityModel.apply(opp_id, g.user_id)
    if not success:
        return jsonify({"error": "Already applied or opportunity not found"}), 409
    NotificationModel.create(
        user_id=g.user_id,
        ntype="system",
        title="Application submitted!",
        message="Your application has been recorded. Good luck!",
    )
    return jsonify({"message": "Application submitted successfully"}), 200


@opportunities_bp.post("/<opp_id>/save")
@login_required
def save_opportunity(opp_id):
    from models.user import UserModel
    added = UserModel.toggle_bookmark(g.user_id, opp_id)
    return jsonify({"bookmarked": added}), 200
