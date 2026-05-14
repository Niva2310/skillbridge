# backend/tests/test_ai_engine.py
# ─────────────────────────────────
# Unit tests for the AI skill recommendation engine (no DB / network needed).

import pytest
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from utils.ai_engine import (
    analyse_skill_gap,
    generate_roadmap,
    get_ai_recommendations,
    ai_chat_response,
    CAREER_PATHS,
)


# ── Sample user data ──────────────────────────────────────────────────────────

STRONG_USER_SKILLS = [
    {"name": "React",      "level": "advanced"},
    {"name": "Node.js",    "level": "intermediate"},
    {"name": "MongoDB",    "level": "intermediate"},
    {"name": "JavaScript", "level": "advanced"},
    {"name": "TypeScript", "level": "intermediate"},
    {"name": "Git",        "level": "advanced"},
    {"name": "REST APIs",  "level": "intermediate"},
    {"name": "Docker",     "level": "beginner"},
    {"name": "HTML",       "level": "advanced"},
    {"name": "CSS",        "level": "advanced"},
]

BEGINNER_SKILLS = [
    {"name": "HTML", "level": "beginner"},
    {"name": "CSS",  "level": "beginner"},
]

EMPTY_SKILLS = []


# ── analyse_skill_gap ─────────────────────────────────────────────────────────

class TestAnalyseSkillGap:
    def test_returns_all_required_keys(self):
        result = analyse_skill_gap(STRONG_USER_SKILLS, "full_stack")
        assert "readiness" in result
        assert "matched_skills" in result
        assert "missing_skills" in result
        assert "certifications" in result
        assert "salary_range" in result
        assert "label" in result

    def test_readiness_is_percentage(self):
        result = analyse_skill_gap(STRONG_USER_SKILLS, "full_stack")
        assert 0 <= result["readiness"] <= 100

    def test_strong_profile_high_readiness(self):
        result = analyse_skill_gap(STRONG_USER_SKILLS, "full_stack")
        assert result["readiness"] >= 50, "Strong profile should have at least 50% readiness"

    def test_empty_skills_zero_readiness(self):
        result = analyse_skill_gap(EMPTY_SKILLS, "full_stack")
        assert result["readiness"] == 0

    def test_beginner_skills_low_readiness(self):
        result = analyse_skill_gap(BEGINNER_SKILLS, "data_science")
        assert result["readiness"] < 30

    def test_matched_plus_missing_equals_total(self):
        result = analyse_skill_gap(STRONG_USER_SKILLS, "full_stack")
        total = len(CAREER_PATHS["full_stack"]["required_skills"])
        assert len(result["matched_skills"]) + len(result["missing_skills"]) == total

    def test_invalid_career_path_returns_error(self):
        result = analyse_skill_gap(STRONG_USER_SKILLS, "nonexistent_career")
        assert "error" in result

    def test_case_insensitive_skill_matching(self):
        skills = [{"name": "react", "level": "advanced"}]  # lowercase
        result = analyse_skill_gap(skills, "full_stack")
        assert "React" in result["matched_skills"]

    def test_all_career_paths_work(self):
        for key in CAREER_PATHS:
            result = analyse_skill_gap(STRONG_USER_SKILLS, key)
            assert "readiness" in result
            assert "error" not in result

    def test_salary_range_has_three_levels(self):
        result = analyse_skill_gap(EMPTY_SKILLS, "devops")
        salary = result["salary_range"]
        assert "entry" in salary
        assert "mid" in salary
        assert "senior" in salary


# ── generate_roadmap ──────────────────────────────────────────────────────────

class TestGenerateRoadmap:
    def test_returns_list(self):
        phases = generate_roadmap(EMPTY_SKILLS, "full_stack")
        assert isinstance(phases, list)

    def test_phases_have_required_keys(self):
        phases = generate_roadmap(EMPTY_SKILLS, "full_stack")
        for phase in phases:
            assert "phase" in phase
            assert "label" in phase
            assert "duration" in phase
            assert "skills" in phase
            assert "completed" in phase

    def test_no_phases_for_complete_profile(self):
        # A user with all required skills should have no missing skills → no phases
        all_skills = [{"name": s, "level": "advanced"} for s in CAREER_PATHS["ui_ux"]["required_skills"]]
        phases = generate_roadmap(all_skills, "ui_ux")
        assert phases == [] or all(len(p["skills"]) == 0 for p in phases)

    def test_phases_cover_all_missing_skills(self):
        phases = generate_roadmap(EMPTY_SKILLS, "full_stack")
        all_phase_skills = [s for p in phases for s in p["skills"]]
        missing = analyse_skill_gap(EMPTY_SKILLS, "full_stack")["missing_skills"]
        assert set(all_phase_skills) == set(missing)

    def test_phase_numbers_are_sequential(self):
        phases = generate_roadmap(EMPTY_SKILLS, "full_stack")
        for i, phase in enumerate(phases):
            assert phase["phase"] == i + 1


# ── get_ai_recommendations ────────────────────────────────────────────────────

class TestGetAiRecommendations:
    def test_returns_all_sections(self):
        user = {"skills": STRONG_USER_SKILLS, "career_goal": "full_stack"}
        result = get_ai_recommendations(user)
        assert "career_path" in result
        assert "gap_analysis" in result
        assert "roadmap" in result
        assert "career_paths" in result

    def test_unknown_goal_defaults_to_full_stack(self):
        user = {"skills": BEGINNER_SKILLS, "career_goal": "interpretive_dance"}
        result = get_ai_recommendations(user)
        assert result["career_path"] == "full_stack"

    def test_alias_resolution(self):
        user = {"skills": STRONG_USER_SKILLS, "career_goal": "fullstack"}
        result = get_ai_recommendations(user)
        assert result["career_path"] == "full_stack"

    def test_data_science_alias(self):
        user = {"skills": BEGINNER_SKILLS, "career_goal": "data science"}
        result = get_ai_recommendations(user)
        assert result["career_path"] == "data_science"

    def test_career_paths_list_is_complete(self):
        user = {"skills": [], "career_goal": "full_stack"}
        result = get_ai_recommendations(user)
        returned_keys = {p["key"] for p in result["career_paths"]}
        assert returned_keys == set(CAREER_PATHS.keys())

    def test_missing_career_goal_defaults(self):
        user = {"skills": STRONG_USER_SKILLS}  # no career_goal key
        result = get_ai_recommendations(user)
        assert result["career_path"] in CAREER_PATHS


# ── ai_chat_response ──────────────────────────────────────────────────────────

class TestAiChatResponse:
    def setup_method(self):
        self.ctx = {"skills": STRONG_USER_SKILLS, "career_goal": "full_stack"}

    def test_returns_string(self):
        reply = ai_chat_response("What skills should I learn?", self.ctx)
        assert isinstance(reply, str)
        assert len(reply) > 0

    def test_skill_question_triggers_skill_response(self):
        reply = ai_chat_response("What skills am I missing?", self.ctx)
        # Should contain skill-related advice
        assert len(reply) > 20

    def test_internship_question(self):
        reply = ai_chat_response("How do I find internships?", self.ctx)
        assert len(reply) > 20

    def test_interview_question(self):
        reply = ai_chat_response("How should I prepare for interviews?", self.ctx)
        assert len(reply) > 20

    def test_mentor_question(self):
        reply = ai_chat_response("Should I get a mentor?", self.ctx)
        assert len(reply) > 20

    def test_generic_question_still_responds(self):
        reply = ai_chat_response("Random question about nothing specific xyzzy", self.ctx)
        assert len(reply) > 0

    def test_empty_user_context(self):
        reply = ai_chat_response("Help me please", {})
        assert isinstance(reply, str)
