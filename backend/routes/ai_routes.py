"""
routes/ai_routes.py — AI skill recommendations, roadmap, chatbot
=================================================================
GET  /api/ai/recommendations
GET  /api/ai/roadmap?career=full_stack
GET  /api/ai/career-paths
POST /api/ai/chat
POST /api/ai/resume-score  (mock scorer)
"""

from flask import Blueprint, request, jsonify, g
from middleware.auth import login_required
from utils.ai_engine import (
    get_ai_recommendations,
    generate_roadmap,
    analyse_skill_gap,
    ai_chat_response,
    CAREER_PATHS,
)

ai_bp = Blueprint("ai", __name__)


@ai_bp.get("/recommendations")
@login_required
def recommendations():
    user = g.current_user
    data = get_ai_recommendations(user)
    return jsonify(data), 200


@ai_bp.get("/roadmap")
@login_required
def roadmap():
    career = request.args.get("career", "full_stack")
    skills = g.current_user.get("skills", [])
    phases = generate_roadmap(skills, career)
    gap    = analyse_skill_gap(skills, career)
    return jsonify({
        "career_path": career,
        "label":       CAREER_PATHS.get(career, {}).get("label", career),
        "readiness":   gap.get("readiness", 0),
        "phases":      phases,
    }), 200


@ai_bp.get("/career-paths")
def career_paths():
    paths = [{"key": k, "label": v["label"]} for k, v in CAREER_PATHS.items()]
    return jsonify({"paths": paths}), 200


@ai_bp.get("/gap-analysis")
@login_required
def gap_analysis():
    career = request.args.get("career", "full_stack")
    skills = g.current_user.get("skills", [])
    result = analyse_skill_gap(skills, career)
    return jsonify(result), 200


@ai_bp.post("/chat")
@login_required
def chat():
    data    = request.get_json(silent=True) or {}
    message = data.get("message", "").strip()
    if not message:
        return jsonify({"error": "Message is required"}), 400
    if len(message) > 500:
        return jsonify({"error": "Message too long (max 500 chars)"}), 400

    reply = ai_chat_response(message, g.current_user)
    return jsonify({"reply": reply}), 200


@ai_bp.post("/resume-score")
@login_required
def resume_score():
    """
    Mock resume analyser.  In production, parse the PDF and call an LLM.
    """
    user   = g.current_user
    skills = user.get("skills", [])
    score  = min(100, 40 + len(skills) * 5 + (20 if user.get("resume_url") else 0))
    tips = []
    if not user.get("github"):
        tips.append("Add your GitHub profile link to strengthen your resume.")
    if not user.get("linkedin"):
        tips.append("Add your LinkedIn URL — most recruiters check it.")
    if len(skills) < 5:
        tips.append("Add more verified skills to improve your score.")
    if not user.get("bio"):
        tips.append("Write a professional summary (2–3 sentences) in your bio.")
    if not tips:
        tips.append("Great resume! Keep projects updated and quantify achievements.")
    return jsonify({"score": score, "tips": tips}), 200
