"""
models/mentor.py — Mentor profile schema and DB operations
"""

from datetime import datetime, timezone
from bson import ObjectId
from marshmallow import Schema, fields, validate
from config.db import mongo


class MentorCreateSchema(Schema):
    headline      = fields.Str(required=True, validate=validate.Length(max=150))
    company       = fields.Str(required=True, validate=validate.Length(max=100))
    expertise     = fields.List(fields.Str(), required=True, validate=validate.Length(min=1, max=10))
    experience_yr = fields.Int(required=True, validate=validate.Range(min=1, max=50))
    hourly_rate   = fields.Float(load_default=0.0)
    bio           = fields.Str(validate=validate.Length(max=600))
    linkedin      = fields.Url(allow_none=True)
    availability  = fields.List(fields.Str(), load_default=[])  # ["Mon 6pm", "Sat 10am"]


def new_mentor_doc(user_id: str, data: dict) -> dict:
    return {
        "user_id":       user_id,
        "headline":      data["headline"],
        "company":       data["company"],
        "expertise":     data.get("expertise", []),
        "experience_yr": data.get("experience_yr", 1),
        "hourly_rate":   data.get("hourly_rate", 0.0),
        "bio":           data.get("bio", ""),
        "linkedin":      data.get("linkedin"),
        "availability":  data.get("availability", []),
        "rating":        0.0,
        "total_reviews": 0,
        "total_sessions": 0,
        "total_mentees": 0,
        "is_verified":   False,
        "is_active":     True,
        "created_at":    datetime.now(timezone.utc),
        "updated_at":    datetime.now(timezone.utc),
    }


class MentorModel:
    COLLECTION = "mentors"

    @classmethod
    def _col(cls):
        return mongo.db[cls.COLLECTION]

    @classmethod
    def create(cls, user_id: str, data: dict):
        doc = new_mentor_doc(user_id, data)
        result = cls._col().insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    @classmethod
    def find_by_id(cls, mentor_id: str):
        return cls._col().find_one({"_id": ObjectId(mentor_id)})

    @classmethod
    def find_by_user(cls, user_id: str):
        return cls._col().find_one({"user_id": user_id})

    @classmethod
    def list_all(cls, filters: dict = None, page: int = 1, per_page: int = 12):
        """Paginated mentor listing with optional filters."""
        query = {"is_active": True}
        if filters:
            if filters.get("expertise"):
                query["expertise"] = {"$in": [filters["expertise"]]}
            if filters.get("min_rating"):
                query["rating"] = {"$gte": float(filters["min_rating"])}
        skip = (page - 1) * per_page
        total = cls._col().count_documents(query)
        docs = list(cls._col().find(query).sort("rating", -1).skip(skip).limit(per_page))
        return docs, total

    @classmethod
    def update_rating(cls, mentor_id: str, new_rating: float, reviews: int):
        cls._col().update_one(
            {"_id": ObjectId(mentor_id)},
            {"$set": {"rating": round(new_rating, 1), "total_reviews": reviews,
                      "updated_at": datetime.now(timezone.utc)}}
        )

    @classmethod
    def increment_sessions(cls, mentor_id: str):
        cls._col().update_one(
            {"_id": ObjectId(mentor_id)},
            {"$inc": {"total_sessions": 1}}
        )

    @classmethod
    def safe_dict(cls, mentor: dict) -> dict:
        if not mentor:
            return {}
        out = dict(mentor)
        out["_id"] = str(out["_id"])
        return out
