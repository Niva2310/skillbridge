"""
utils/ai_engine.py — Skill recommendation engine
=================================================
Uses rule-based logic by default.
Set OPENAI_API_KEY in .env to upgrade to GPT-4o.
"""

import os
from typing import Optional

# ── Career path definitions ────────────────────────────────────────────────────
CAREER_PATHS = {
    "full_stack": {
        "label": "Full Stack Developer",
        "required_skills": [
            "HTML", "CSS", "JavaScript", "TypeScript", "React", "Node.js",
            "Express", "MongoDB", "PostgreSQL", "Docker", "Git", "REST APIs",
            "System Design",
        ],
        "certifications": [
            "AWS Cloud Practitioner", "MongoDB Developer", "Docker Certified Associate"
        ],
        "salary_range": {"entry": "₹8–15 LPA", "mid": "₹18–35 LPA", "senior": "₹40–80 LPA"},
    },
    "data_science": {
        "label": "Data Scientist",
        "required_skills": [
            "Python", "NumPy", "Pandas", "Matplotlib", "Scikit-learn",
            "SQL", "Statistics", "Machine Learning", "Tableau", "TensorFlow",
        ],
        "certifications": [
            "Google Data Analytics", "IBM Data Science", "Coursera ML Specialisation"
        ],
        "salary_range": {"entry": "₹7–14 LPA", "mid": "₹16–30 LPA", "senior": "₹35–70 LPA"},
    },
    "devops": {
        "label": "DevOps Engineer",
        "required_skills": [
            "Linux", "Bash", "Docker", "Kubernetes", "CI/CD", "Jenkins",
            "Terraform", "AWS", "Git", "Prometheus", "Grafana",
        ],
        "certifications": [
            "AWS Solutions Architect", "Certified Kubernetes Administrator",
            "HashiCorp Terraform Associate"
        ],
        "salary_range": {"entry": "₹8–16 LPA", "mid": "₹18–38 LPA", "senior": "₹40–80 LPA"},
    },
    "ml_engineer": {
        "label": "ML Engineer",
        "required_skills": [
            "Python", "TensorFlow", "PyTorch", "MLflow", "Docker",
            "FastAPI", "Mathematics", "Linear Algebra", "Statistics", "AWS SageMaker",
        ],
        "certifications": [
            "TensorFlow Developer Certificate", "AWS ML Specialty", "Deep Learning Specialisation"
        ],
        "salary_range": {"entry": "₹10–20 LPA", "mid": "₹22–45 LPA", "senior": "₹50–100 LPA"},
    },
    "ui_ux": {
        "label": "UI/UX Designer",
        "required_skills": [
            "Figma", "Adobe XD", "User Research", "Wireframing", "Prototyping",
            "Accessibility", "Design Systems", "HTML", "CSS", "Usability Testing",
        ],
        "certifications": [
            "Google UX Design Certificate", "Figma Advanced", "Interaction Design Foundation"
        ],
        "salary_range": {"entry": "₹5–10 LPA", "mid": "₹12–22 LPA", "senior": "₹25–50 LPA"},
    },
}

TRENDING_TECH = [
    {"name": "Next.js 14", "trend": "hot"},
    {"name": "Rust", "trend": "rising"},
    {"name": "tRPC", "trend": "rising"},
    {"name": "LangChain", "trend": "hot"},
    {"name": "Bun", "trend": "new"},
    {"name": "Turborepo", "trend": "new"},
    {"name": "Deno 2", "trend": "rising"},
    {"name": "Astro", "trend": "rising"},
]


def analyse_skill_gap(user_skills: list, career_path_key: str) -> dict:
    """
    Compare user skills against required skills for a career path.
    Returns readiness %, gap skills, and matched skills.
    """
    path = CAREER_PATHS.get(career_path_key)
    if not path:
        return {"error": f"Unknown career path: {career_path_key}"}

    user_skill_names = {s["name"].lower() for s in user_skills}
    required         = path["required_skills"]
    matched          = [s for s in required if s.lower() in user_skill_names]
    missing          = [s for s in required if s.lower() not in user_skill_names]
    readiness        = round(len(matched) / len(required) * 100) if required else 0

    return {
        "career_path":    career_path_key,
        "label":          path["label"],
        "readiness":      readiness,
        "matched_skills": matched,
        "missing_skills": missing,
        "certifications": path["certifications"],
        "salary_range":   path["salary_range"],
        "trending_tech":  TRENDING_TECH,
    }


def generate_roadmap(user_skills: list, career_path_key: str) -> list:
    """Generate a phased learning roadmap based on missing skills."""
    gap = analyse_skill_gap(user_skills, career_path_key)
    missing = gap.get("missing_skills", [])

    # Split into phases of roughly 3 skills each
    phases = []
    phase_size = 3
    for i in range(0, len(missing), phase_size):
        chunk = missing[i:i + phase_size]
        week_start = i * 2 + 1
        week_end   = week_start + (phase_size * 2)
        phases.append({
            "phase":     i // phase_size + 1,
            "label":     f"Phase {i // phase_size + 1}",
            "duration":  f"Weeks {week_start}–{week_end}",
            "skills":    chunk,
            "completed": False,
        })
    return phases


def get_ai_recommendations(user: dict) -> dict:
    """Full recommendation payload for a user."""
    career_goal = user.get("career_goal", "full_stack").lower().replace(" ", "_")
    # Normalise common aliases
    aliases = {
        "full_stack_developer": "full_stack",
        "fullstack":            "full_stack",
        "data_scientist":       "data_science",
        "data science":         "data_science",
        "machine_learning":     "ml_engineer",
        "ml":                   "ml_engineer",
    }
    career_key = aliases.get(career_goal, career_goal)
    if career_key not in CAREER_PATHS:
        career_key = "full_stack"   # default

    skills = user.get("skills", [])
    gap     = analyse_skill_gap(skills, career_key)
    roadmap = generate_roadmap(skills, career_key)

    return {
        "career_path":  career_key,
        "gap_analysis": gap,
        "roadmap":      roadmap,
        "career_paths": [{"key": k, "label": v["label"]} for k, v in CAREER_PATHS.items()],
    }


# ── OpenAI integration (optional) ─────────────────────────────────────────────
def ai_chat_response(user_message: str, user_context: dict) -> str:
    """
    Returns a chatbot reply.
    Falls back to rule-based responses when OpenAI key is absent.
    """
    openai_key = os.getenv("OPENAI_API_KEY")
    if openai_key:
        try:
            from openai import OpenAI
            client = OpenAI(api_key=openai_key)
            system_prompt = (
                "You are SkillBridge's AI Career Advisor. You help students with "
                "skill gaps, career roadmaps, interview prep, and job opportunities. "
                "Be concise, encouraging, and specific. "
                f"The student's current skills are: {[s['name'] for s in user_context.get('skills', [])]}. "
                f"Their career goal is: {user_context.get('career_goal', 'not set')}."
            )
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user",   "content": user_message},
                ],
                max_tokens=300,
            )
            return response.choices[0].message.content
        except Exception:
            pass  # fall through to rule-based

    # ── Rule-based fallback ────────────────────────────────────────────────────
    msg = user_message.lower()
    if any(w in msg for w in ["skill", "gap", "missing", "learn"]):
        return ("Based on your profile, I recommend focusing on TypeScript and System Design. "
                "These are among the top skills employers look for in your target role.")
    if any(w in msg for w in ["internship", "job", "opportunity", "apply"]):
        return ("Check the Opportunities section for internships matching your skill set! "
                "I'd suggest applying to at least 5 per week for best results.")
    if any(w in msg for w in ["interview", "prepare", "dsa", "algorithm"]):
        return ("For interviews: master arrays, trees, and dynamic programming on LeetCode. "
                "For system design, study caching, load balancing, and database sharding.")
    if any(w in msg for w in ["mentor", "connect", "session"]):
        return ("Head to the Mentors tab to find experts in your domain. "
                "Booking even one session per month can dramatically accelerate your growth!")
    return ("Great question! I'm here to help with your career journey. "
            "Ask me about skills to learn, interview prep, or finding opportunities.")
