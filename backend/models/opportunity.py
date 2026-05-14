"""
models/opportunity.py — Internships, hackathons, jobs schema
"""

from datetime import datetime, timezone
from bson import ObjectId
from marshmallow import Schema, fields, validate
from config.db import mongo


class OpportunityCreateSchema(Schema):
    title       = fields.Str(required=True, validate=validate.Length(min=5, max=150))
    company     = fields.Str(required=True, validate=validate.Length(max=100))
    description = fields.Str(required=True, validate=validate.Length(min=30))
    type        = fields.Str(required=True,
                             validate=validate.OneOf([
                                 "internship", "job", "hackathon", "workshop", "fellowship"
                             ]))
    domain      = fields.Str(required=True)
    location    = fields.Str(load_default="Remote")
    work_mode   = fields.Str(load_default="remote",
                             validate=validate.OneOf(["remote", "hybrid", "onsite"]))
    skills_req  = fields.List(fields.Str(), load_default=[])
    stipend     = fields.Str(load_default=None, allow_none=True)
    deadline    = fields.DateTime(required=True)
    apply_link  = fields.Url(required=True)
    prize       = fields.Str(allow_none=True)          # for hackathons


def new_opportunity_doc(posted_by: str, data: dict) -> dict:
    return {
        "title":       data["title"],
        "company":     data["company"],
        "logo_url":    None,
        "description": data["description"],
        "type":        data["type"],
        "domain":      data["domain"],
        "location":    data.get("location", "Remote"),
        "work_mode":   data.get("work_mode", "remote"),
        "skills_req":  data.get("skills_req", []),
        "stipend":     data.get("stipend"),
        "deadline":    data.get("deadline"),
        "apply_link":  data["apply_link"],
        "prize":       data.get("prize"),
        "posted_by":   posted_by,
        "applicants":  [],                    # [user_id, ...]
        "saves":       [],                    # [user_id, ...]
        "is_active":   True,
        "created_at":  datetime.now(timezone.utc),
        "updated_at":  datetime.now(timezone.utc),
    }


class OpportunityModel:
    COLLECTION = "opportunities"

    @classmethod
    def _col(cls):
        return mongo.db[cls.COLLECTION]

    @classmethod
    def create(cls, posted_by: str, data: dict):
        doc = new_opportunity_doc(posted_by, data)
        result = cls._col().insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    @classmethod
    def find_by_id(cls, opp_id: str):
        return cls._col().find_one({"_id": ObjectId(opp_id)})

    @classmethod
    def list_all(cls, filters: dict = None, page: int = 1, per_page: int = 12):
        query = {"is_active": True, "deadline": {"$gte": datetime.now(timezone.utc)}}
        if filters:
            if filters.get("type"):
                query["type"] = filters["type"]
            if filters.get("domain"):
                query["domain"] = filters["domain"]
            if filters.get("work_mode"):
                query["work_mode"] = filters["work_mode"]
            if filters.get("skill"):
                query["skills_req"] = {"$in": [filters["skill"]]}
            if filters.get("search"):
                query["$text"] = {"$search": filters["search"]}
        skip = (page - 1) * per_page
        total = cls._col().count_documents(query)
        docs = list(cls._col().find(query).sort("deadline", 1).skip(skip).limit(per_page))
        return docs, total

    @classmethod
    def apply(cls, opp_id: str, user_id: str) -> bool:
        opp = cls.find_by_id(opp_id)
        if not opp or user_id in opp.get("applicants", []):
            return False
        cls._col().update_one(
            {"_id": ObjectId(opp_id)},
            {"$push": {"applicants": user_id}}
        )
        return True

    @classmethod
    def days_left(cls, opp: dict) -> int:
        deadline = opp.get("deadline")
        if not deadline:
            return 0
        delta = deadline - datetime.now(timezone.utc)
        return max(0, delta.days)

    @classmethod
    def safe_dict(cls, opp: dict) -> dict:
        if not opp:
            return {}
        out = dict(opp)
        out["_id"] = str(out["_id"])
        out["days_left"] = cls.days_left(opp)
        if out.get("deadline"):
            out["deadline"] = out["deadline"].isoformat()
        return out
