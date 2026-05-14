"""
routes/projects.py — Project collaboration endpoints
"""

from flask import Blueprint, request, jsonify, g
from marshmallow import ValidationError

from models.project import ProjectModel, ProjectCreateSchema
from models.notification import NotificationModel
from models.user import UserModel
from middleware.auth import login_required

projects_bp   = Blueprint("projects", __name__)
create_schema = ProjectCreateSchema()


@projects_bp.get("")
def list_projects():
    filters = {
        "status":    request.args.get("status"),
        "domain":    request.args.get("domain"),
        "tech":      request.args.get("tech"),
        "open_only": request.args.get("open_only") == "true",
    }
    page     = int(request.args.get("page", 1))
    per_page = int(request.args.get("per_page", 10))
    docs, total = ProjectModel.list_all(filters, page, per_page)
    return jsonify({
        "projects": [ProjectModel.safe_dict(d) for d in docs],
        "total": total,
        "page": page,
        "pages": (total + per_page - 1) // per_page,
    }), 200


@projects_bp.get("/<project_id>")
def get_project(project_id):
    proj = ProjectModel.find_by_id(project_id)
    if not proj:
        return jsonify({"error": "Project not found"}), 404
    return jsonify({"project": ProjectModel.safe_dict(proj)}), 200


@projects_bp.post("")
@login_required
def create_project():
    data = request.get_json(silent=True) or {}
    try:
        validated = create_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed", "details": err.messages}), 422
    proj = ProjectModel.create(g.user_id, validated)
    return jsonify({"message": "Project created", "project": ProjectModel.safe_dict(proj)}), 201


@projects_bp.post("/<project_id>/join")
@login_required
def request_join(project_id):
    result = ProjectModel.request_join(project_id, g.user_id)
    messages = {
        "requested":      ("Join request sent to project owner", 201),
        "already_member": ("You are already a member", 409),
        "already_pending": ("Request already pending", 409),
        "full":           ("Project team is full", 409),
        "not_found":      ("Project not found", 404),
    }
    msg, code = messages.get(result, ("Unknown error", 500))

    if result == "requested":
        proj = ProjectModel.find_by_id(project_id)
        NotificationModel.create(
            user_id=proj["owner_id"],
            ntype="project_join_request",
            title="New collaboration request",
            message=f"{g.current_user['name']} wants to join '{proj['title']}'",
            link=f"/projects/{project_id}",
        )
    return jsonify({"message": msg}), code


@projects_bp.put("/<project_id>/members/<user_id>")
@login_required
def handle_member(project_id, user_id):
    proj = ProjectModel.find_by_id(project_id)
    if not proj:
        return jsonify({"error": "Project not found"}), 404
    if proj["owner_id"] != g.user_id:
        return jsonify({"error": "Only the project owner can manage members"}), 403

    action = (request.get_json(silent=True) or {}).get("action")
    if action == "approve":
        ProjectModel.approve_member(project_id, user_id)
        NotificationModel.create(
            user_id=user_id,
            ntype="project_join_approved",
            title="Join request approved!",
            message=f"You are now a member of '{proj['title']}'",
            link=f"/projects/{project_id}",
        )
        return jsonify({"message": "Member approved"}), 200
    elif action == "reject":
        ProjectModel.reject_member(project_id, user_id)
        NotificationModel.create(
            user_id=user_id,
            ntype="project_join_rejected",
            title="Join request declined",
            message=f"Your request to join '{proj['title']}' was declined",
        )
        return jsonify({"message": "Member rejected"}), 200
    return jsonify({"error": "Action must be 'approve' or 'reject'"}), 400


@projects_bp.put("/<project_id>")
@login_required
def update_project(project_id):
    proj = ProjectModel.find_by_id(project_id)
    if not proj:
        return jsonify({"error": "Project not found"}), 404
    if proj["owner_id"] != g.user_id and g.current_user.get("role") != "admin":
        return jsonify({"error": "Forbidden"}), 403
    data = request.get_json(silent=True) or {}
    allowed = {"title", "description", "tech_stack", "status", "progress", "github_url"}
    update_data = {k: v for k, v in data.items() if k in allowed}
    ProjectModel.update(project_id, update_data)
    return jsonify({"message": "Project updated"}), 200
