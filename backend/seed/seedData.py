"""
seed/seedData.py — Populate MongoDB with realistic dummy data for testing
=========================================================================
Run: python seed/seedData.py
"""

import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv()

from pymongo import MongoClient
from datetime import datetime, timezone, timedelta
import bcrypt

MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/skillbridge")
client = MongoClient(MONGO_URI)
db = client.get_database()


def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def clear_collections():
    for col in ["users", "mentors", "projects", "opportunities",
                "notifications", "sessions", "reviews", "reports", "mentor_requests"]:
        db[col].drop()
    print("✓ Cleared existing collections")


def seed_users():
    users = [
        {
            "name": "Arjun Kumar",        "email": "arjun@example.com",
            "password": hash_pw("password123"), "role": "student",
            "bio": "B.Tech CSE, IIT Indore. Passionate about full-stack development.",
            "college": "IIT Indore",      "year": 3,   "branch": "CSE",
            "career_goal": "full_stack",
            "github": "https://github.com/arjunkumar",
            "linkedin": "https://linkedin.com/in/arjunkumar",
            "skills": [
                {"name": "React", "level": "advanced",      "verified": True},
                {"name": "Node.js", "level": "intermediate","verified": True},
                {"name": "MongoDB", "level": "intermediate","verified": False},
                {"name": "JavaScript","level":"advanced",   "verified": True},
                {"name": "Python",   "level": "beginner",   "verified": False},
                {"name": "Docker",   "level": "beginner",   "verified": False},
            ],
            "badges":     ["react-dev", "node-pro", "21-day-streak"],
            "streak":     21,
            "avatar_url": None,
            "resume_url": None,
            "profile_complete": 78,
            "is_active":  True,
            "bookmarks":  [],
            "created_at": datetime.now(timezone.utc) - timedelta(days=120),
            "updated_at": datetime.now(timezone.utc),
            "last_active": datetime.now(timezone.utc),
        },
        {
            "name": "Priya Verma",        "email": "priya@example.com",
            "password": hash_pw("password123"), "role": "mentor",
            "bio": "ML Engineer at Microsoft. 6 years experience. Love mentoring students.",
            "college": "IIT Delhi",       "year": None, "branch": "CSE",
            "career_goal": "ml_engineer",
            "github": "https://github.com/priyaverma",
            "linkedin": "https://linkedin.com/in/priyaverma",
            "skills": [
                {"name": "Python",      "level": "advanced", "verified": True},
                {"name": "TensorFlow",  "level": "advanced", "verified": True},
                {"name": "PyTorch",     "level": "advanced", "verified": True},
                {"name": "NLP",         "level": "advanced", "verified": True},
                {"name": "MLflow",      "level": "intermediate","verified": True},
            ],
            "badges": ["ml-expert", "top-mentor"],
            "streak": 45, "avatar_url": None, "resume_url": None,
            "profile_complete": 95, "is_active": True, "bookmarks": [],
            "created_at": datetime.now(timezone.utc) - timedelta(days=200),
            "updated_at": datetime.now(timezone.utc),
            "last_active": datetime.now(timezone.utc),
        },
        {
            "name": "Rohan Mehta",        "email": "rohan@example.com",
            "password": hash_pw("password123"), "role": "mentor",
            "bio": "Senior SDE at Google. Ex-Amazon. DSA & System Design specialist.",
            "college": "NIT Trichy",      "year": None, "branch": "IT",
            "career_goal": "full_stack",
            "github": "https://github.com/rohanmehta",
            "linkedin": "https://linkedin.com/in/rohanmehta",
            "skills": [
                {"name": "System Design","level":"advanced","verified": True},
                {"name": "DSA",         "level":"advanced","verified": True},
                {"name": "Go",          "level":"advanced","verified": True},
                {"name": "Java",        "level":"advanced","verified": True},
            ],
            "badges": ["system-design-guru", "top-mentor"],
            "streak": 90, "avatar_url": None, "resume_url": None,
            "profile_complete": 90, "is_active": True, "bookmarks": [],
            "created_at": datetime.now(timezone.utc) - timedelta(days=300),
            "updated_at": datetime.now(timezone.utc),
            "last_active": datetime.now(timezone.utc),
        },
        {
            "name": "Admin User",         "email": "admin@skillbridge.dev",
            "password": hash_pw("admin123"), "role": "admin",
            "bio": "Platform administrator.", "college": "", "year": None, "branch": "",
            "career_goal": "", "github": None, "linkedin": None,
            "skills": [], "badges": [], "streak": 0,
            "avatar_url": None, "resume_url": None,
            "profile_complete": 40, "is_active": True, "bookmarks": [],
            "created_at": datetime.now(timezone.utc) - timedelta(days=400),
            "updated_at": datetime.now(timezone.utc),
            "last_active": datetime.now(timezone.utc),
        },
    ]
    result = db.users.insert_many(users)
    print(f"✓ Inserted {len(result.inserted_ids)} users")
    return {u["email"]: str(result.inserted_ids[i]) for i, u in enumerate(users)}


def seed_mentors(user_ids):
    mentors = [
        {
            "user_id":       user_ids["priya@example.com"],
            "headline":      "ML Engineer @ Microsoft",
            "company":       "Microsoft",
            "expertise":     ["Python", "TensorFlow", "NLP", "MLflow"],
            "experience_yr": 6,
            "hourly_rate":   0.0,
            "bio":           "Passionate about making ML accessible to students.",
            "linkedin":      "https://linkedin.com/in/priyaverma",
            "availability":  ["Mon 7pm", "Sat 10am", "Sun 4pm"],
            "rating":        4.8,
            "total_reviews": 89,
            "total_sessions": 89,
            "total_mentees": 24,
            "is_verified":   True,
            "is_active":     True,
            "created_at":    datetime.now(timezone.utc) - timedelta(days=180),
            "updated_at":    datetime.now(timezone.utc),
        },
        {
            "user_id":       user_ids["rohan@example.com"],
            "headline":      "Senior SDE @ Google",
            "company":       "Google",
            "expertise":     ["System Design", "DSA", "Go", "Java"],
            "experience_yr": 8,
            "hourly_rate":   0.0,
            "bio":           "Cracked FAANG twice. Here to help you do the same.",
            "linkedin":      "https://linkedin.com/in/rohanmehta",
            "availability":  ["Tue 8pm", "Thu 8pm", "Sat 2pm"],
            "rating":        4.9,
            "total_reviews": 142,
            "total_sessions": 142,
            "total_mentees": 38,
            "is_verified":   True,
            "is_active":     True,
            "created_at":    datetime.now(timezone.utc) - timedelta(days=280),
            "updated_at":    datetime.now(timezone.utc),
        },
    ]
    result = db.mentors.insert_many(mentors)
    print(f"✓ Inserted {len(result.inserted_ids)} mentors")
    return [str(id_) for id_ in result.inserted_ids]


def seed_projects(user_ids):
    arjun_id = user_ids["arjun@example.com"]
    projects = [
        {
            "owner_id": arjun_id, "title": "EduTrack — Student Progress App",
            "description": "A platform for teachers to track student performance with interactive dashboards. Built with React, Node.js and MongoDB.",
            "tech_stack": ["React", "Node.js", "MongoDB", "Tailwind CSS"],
            "domain": "web",   "max_members": 4,
            "members": [arjun_id], "pending": [],
            "looking_for": ["Backend Developer", "UI Designer"],
            "github_url": "https://github.com/arjunkumar/edutrack",
            "status": "open", "progress": 30, "likes": [],
            "created_at": datetime.now(timezone.utc) - timedelta(days=14),
            "updated_at": datetime.now(timezone.utc),
        },
        {
            "owner_id": user_ids["priya@example.com"], "title": "MedAI — Symptom Checker",
            "description": "AI-powered medical symptom checker using NLP and a large medical knowledge base.",
            "tech_stack": ["Python", "FastAPI", "TensorFlow", "React"],
            "domain": "ai_ml", "max_members": 3,
            "members": [user_ids["priya@example.com"]], "pending": [],
            "looking_for": ["ML Developer"],
            "github_url": None,
            "status": "open", "progress": 20, "likes": [],
            "created_at": datetime.now(timezone.utc) - timedelta(days=7),
            "updated_at": datetime.now(timezone.utc),
        },
        {
            "owner_id": user_ids["rohan@example.com"], "title": "FinDash — Personal Finance",
            "description": "Budget tracker and investment planner with beautiful charts. Full team, in active development.",
            "tech_stack": ["Next.js", "Recharts", "Prisma", "PostgreSQL"],
            "domain": "web", "max_members": 4,
            "members": [user_ids["rohan@example.com"], arjun_id,
                        user_ids["priya@example.com"]],
            "pending": [],
            "looking_for": [],
            "github_url": "https://github.com/rohanmehta/findash",
            "status": "in_progress", "progress": 60, "likes": [arjun_id],
            "created_at": datetime.now(timezone.utc) - timedelta(days=30),
            "updated_at": datetime.now(timezone.utc),
        },
    ]
    result = db.projects.insert_many(projects)
    print(f"✓ Inserted {len(result.inserted_ids)} projects")


def seed_opportunities():
    now = datetime.now(timezone.utc)
    opps = [
        {
            "title": "Backend Developer Intern", "company": "Razorpay",
            "logo_url": None, "type": "internship", "domain": "web",
            "description": "Work on scalable payment APIs serving millions of transactions daily.",
            "location": "Bangalore", "work_mode": "hybrid",
            "skills_req": ["Node.js", "MongoDB", "AWS"],
            "stipend": "₹35,000/month",
            "deadline": now + timedelta(days=5),
            "apply_link": "https://razorpay.com/careers",
            "prize": None, "posted_by": "admin",
            "applicants": [], "saves": [], "is_active": True,
            "created_at": now - timedelta(days=10), "updated_at": now,
        },
        {
            "title": "ML Research Intern", "company": "Flipkart",
            "logo_url": None, "type": "internship", "domain": "ai_ml",
            "description": "Research and build recommendation systems using deep learning.",
            "location": "Remote", "work_mode": "remote",
            "skills_req": ["Python", "TensorFlow", "NLP"],
            "stipend": "₹40,000/month",
            "deadline": now + timedelta(days=12),
            "apply_link": "https://flipkart.com/careers",
            "prize": None, "posted_by": "admin",
            "applicants": [], "saves": [], "is_active": True,
            "created_at": now - timedelta(days=5), "updated_at": now,
        },
        {
            "title": "Smart India Hackathon 2025", "company": "Ministry of Education",
            "logo_url": None, "type": "hackathon", "domain": "other",
            "description": "India's biggest hackathon. Build solutions for real government problems.",
            "location": "Pan India", "work_mode": "onsite",
            "skills_req": [],
            "stipend": None,
            "deadline": now + timedelta(days=20),
            "apply_link": "https://sih.gov.in",
            "prize": "₹1,00,000",
            "posted_by": "admin",
            "applicants": [], "saves": [], "is_active": True,
            "created_at": now - timedelta(days=3), "updated_at": now,
        },
        {
            "title": "Full Stack Intern", "company": "Swiggy",
            "logo_url": None, "type": "internship", "domain": "web",
            "description": "Build features used by millions of food delivery customers every day.",
            "location": "Hyderabad", "work_mode": "hybrid",
            "skills_req": ["React", "Go", "PostgreSQL"],
            "stipend": "₹30,000/month",
            "deadline": now + timedelta(days=8),
            "apply_link": "https://swiggy.com/careers",
            "prize": None, "posted_by": "admin",
            "applicants": [], "saves": [], "is_active": True,
            "created_at": now - timedelta(days=8), "updated_at": now,
        },
        {
            "title": "UI/UX Design Intern", "company": "Meesho",
            "logo_url": None, "type": "internship", "domain": "ui_ux",
            "description": "Design intuitive interfaces for India's fastest-growing social commerce app.",
            "location": "Remote", "work_mode": "remote",
            "skills_req": ["Figma", "User Research", "Prototyping"],
            "stipend": "₹25,000/month",
            "deadline": now + timedelta(days=3),
            "apply_link": "https://meesho.com/careers",
            "prize": None, "posted_by": "admin",
            "applicants": [], "saves": [], "is_active": True,
            "created_at": now - timedelta(days=12), "updated_at": now,
        },
    ]
    result = db.opportunities.insert_many(opps)
    print(f"✓ Inserted {len(result.inserted_ids)} opportunities")


def seed_reports():
    reports = [
        {
            "type": "spam", "target_type": "project", "target_id": "PRJ-482",
            "reported_by": "user123", "reason": "Spam listing with no real content",
            "report_count": 3, "status": "pending",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=2),
        },
        {
            "type": "inappropriate", "target_type": "mentor", "target_id": "MNT-91",
            "reported_by": "user456", "reason": "Inappropriate profile photo",
            "report_count": 1, "status": "pending",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=5),
        },
        {
            "type": "fake", "target_type": "opportunity", "target_id": "OPP-1102",
            "reported_by": "user789", "reason": "Fake company, suspicious apply link",
            "report_count": 5, "status": "pending",
            "created_at": datetime.now(timezone.utc) - timedelta(hours=8),
        },
    ]
    db.reports.insert_many(reports)
    print(f"✓ Inserted {len(reports)} reports")


def create_indexes():
    db.users.create_index("email", unique=True)
    db.users.create_index("role")
    db.mentors.create_index("user_id")
    db.mentors.create_index("rating")
    db.projects.create_index("owner_id")
    db.projects.create_index("status")
    db.opportunities.create_index("deadline")
    db.opportunities.create_index("type")
    db.notifications.create_index([("user_id", 1), ("read", 1)])
    print("✓ Indexes created")


if __name__ == "__main__":
    print("\n🌱 Seeding SkillBridge database…\n")
    clear_collections()
    user_ids = seed_users()
    seed_mentors(user_ids)
    seed_projects(user_ids)
    seed_opportunities()
    seed_reports()
    create_indexes()
    print("\n✅ Database seeded successfully!")
    print("\nTest accounts:")
    print("  Student : arjun@example.com / password123")
    print("  Mentor  : priya@example.com / password123")
    print("  Mentor  : rohan@example.com / password123")
    print("  Admin   : admin@skillbridge.dev / admin123\n")
    client.close()
