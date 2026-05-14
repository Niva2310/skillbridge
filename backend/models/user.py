"""
models/user.py — User schema, validation helpers, and DB operations
"""

from datetime import datetime, timezone
from bson import ObjectId
from marshmallow import Schema, fields, validate, ValidationError
from config.db import mongo
import bcrypt


# ── Marshmallow schemas (validation + serialisation) ──────────────────────────

class SkillSchema(Schema):
    name       = fields.Str(required=True, validate=validate.Length(min=1, max=60))
    level      = fields.Str(load_default="beginner",
                            validate=validate.OneOf(["beginner", "intermediate", "advanced"]))
    verified   = fields.Bool(load_default=False)
    verified_by = fields.Str(load_default=None, allow_none=True)


class UserRegisterSchema(Schema):
    name     = fields.Str(required=True, validate=validate.Length(min=2, max=100))
    email    = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=6))
    role     = fields.Str(load_default="student",
                          validate=validate.OneOf(["student", "mentor", "admin"]))


class UserUpdateSchema(Schema):
    name        = fields.Str(validate=validate.Length(min=2, max=100))
    bio         = fields.Str(validate=validate.Length(max=500))
    college     = fields.Str(validate=validate.Length(max=150))
    year        = fields.Int(validate=validate.Range(min=1, max=6))
    branch      = fields.Str(validate=validate.Length(max=100))
    github      = fields.Url(allow_none=True)
    linkedin    = fields.Url(allow_none=True)
    career_goal = fields.Str(validate=validate.Length(max=100))
    avatar_url  = fields.Str(allow_none=True)


# ── Document template ─────────────────────────────────────────────────────────

def new_user_doc(name: str, email: str, password: str, role: str = "student") -> dict:
    """Return a validated MongoDB document for a new user."""
    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    return {
        "name":             name,
        "email":            email.lower().strip(),
        "password":         hashed,
        "role":             role,                 # student | mentor | admin
        "avatar_url":       None,
        "bio":              "",
        "college":          "",
        "year":             None,
        "branch":           "",
        "github":           None,
        "linkedin":         None,
        "career_goal":      "",                   # e.g. "Full Stack Developer"
        "skills":           [],                   # [{name, level, verified}]
        "resume_url":       None,
        "resume_score":     None,
        "badges":           [],                   # ["react-dev", "21-day-streak"]
        "bookmarks":        [],                   # [opportunity_id, ...]
        "streak":           0,
        "last_active":      datetime.now(timezone.utc),
        "profile_complete": 20,                   # percentage (0-100)
        "is_active":        True,
        "created_at":       datetime.now(timezone.utc),
        "updated_at":       datetime.now(timezone.utc),
    }


# ── CRUD helpers ──────────────────────────────────────────────────────────────

class UserModel:
    COLLECTION = "users"

    @classmethod
    def _col(cls):
        return mongo.db[cls.COLLECTION]

    @classmethod
    def create(cls, name, email, password, role="student"):
        doc = new_user_doc(name, email, password, role)
        result = cls._col().insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    @classmethod
    def find_by_email(cls, email: str):
        return cls._col().find_one({"email": email.lower().strip()})

    @classmethod
    def find_by_id(cls, user_id: str):
        return cls._col().find_one({"_id": ObjectId(user_id)})

    @classmethod
    def update(cls, user_id: str, data: dict):
        data["updated_at"] = datetime.now(timezone.utc)
        cls._col().update_one({"_id": ObjectId(user_id)}, {"$set": data})

    @classmethod
    def add_skill(cls, user_id: str, skill: dict):
        skill["added_at"] = datetime.now(timezone.utc)
        cls._col().update_one(
            {"_id": ObjectId(user_id)},
            {"$push": {"skills": skill}, "$set": {"updated_at": datetime.now(timezone.utc)}}
        )

    @classmethod
    def remove_skill(cls, user_id: str, skill_name: str):
        cls._col().update_one(
            {"_id": ObjectId(user_id)},
            {"$pull": {"skills": {"name": skill_name}}}
        )

    @classmethod
    def toggle_bookmark(cls, user_id: str, opp_id: str) -> bool:
        """Returns True if bookmark was added, False if removed."""
        user = cls.find_by_id(user_id)
        bookmarks = user.get("bookmarks", [])
        if opp_id in bookmarks:
            cls._col().update_one(
                {"_id": ObjectId(user_id)},
                {"$pull": {"bookmarks": opp_id}}
            )
            return False
        cls._col().update_one(
            {"_id": ObjectId(user_id)},
            {"$push": {"bookmarks": opp_id}}
        )
        return True

    @classmethod
    def recalculate_profile_completion(cls, user_id: str):
        """Compute and save profile completion percentage."""
        user = cls.find_by_id(user_id)
        if not user:
            return
        fields_map = {
            "name": 10, "bio": 10, "college": 10, "year": 5,
            "branch": 5, "github": 10, "linkedin": 10,
            "skills": 15,  # non-empty list
            "resume_url": 15, "avatar_url": 10,
        }
        score = 0
        for field, weight in fields_map.items():
            val = user.get(field)
            if val and (not isinstance(val, list) or len(val) > 0):
                score += weight
        cls._col().update_one(
            {"_id": ObjectId(user_id)},
            {"$set": {"profile_complete": min(score, 100)}}
        )

    @classmethod
    def safe_dict(cls, user: dict) -> dict:
        """Strip sensitive fields before returning to client."""
        if not user:
            return {}
        out = {k: v for k, v in user.items() if k not in ("password",)}
        out["_id"] = str(out["_id"])
        return out

    @classmethod
    def verify_password(cls, plain: str, hashed: str) -> bool:
        return bcrypt.checkpw(plain.encode(), hashed.encode())
