"""
models/project.py — Project collaboration schema and DB operations
"""

from datetime import datetime, timezone
from bson import ObjectId
from marshmallow import Schema, fields, validate
from config.db import mongo


class ProjectCreateSchema(Schema):
    title       = fields.Str(required=True, validate=validate.Length(min=5, max=120))
    description = fields.Str(required=True, validate=validate.Length(min=20, max=1000))
    tech_stack  = fields.List(fields.Str(), required=True, validate=validate.Length(min=1, max=10))
    domain      = fields.Str(required=True,
                             validate=validate.OneOf([
                                 "web", "mobile", "ai_ml", "devops", "data", "cybersecurity",
                                 "blockchain", "iot", "game", "other"
                             ]))
    max_members = fields.Int(load_default=4, validate=validate.Range(min=2, max=10))
    github_url  = fields.Url(allow_none=True)
    looking_for = fields.List(fields.Str(), load_default=[])  # skills wanted


def new_project_doc(owner_id: str, data: dict) -> dict:
    return {
        "owner_id":    owner_id,
        "title":       data["title"],
        "description": data["description"],
        "tech_stack":  data.get("tech_stack", []),
        "domain":      data.get("domain", "other"),
        "max_members": data.get("max_members", 4),
        "members":     [owner_id],           # owner is always first member
        "pending":     [],                   # user_ids awaiting approval
        "looking_for": data.get("looking_for", []),
        "github_url":  data.get("github_url"),
        "status":      "open",               # open | in_progress | completed | cancelled
        "progress":    0,                    # 0-100
        "likes":       [],
        "created_at":  datetime.now(timezone.utc),
        "updated_at":  datetime.now(timezone.utc),
    }


class ProjectModel:
    COLLECTION = "projects"

    @classmethod
    def _col(cls):
        return mongo.db[cls.COLLECTION]

    @classmethod
    def create(cls, owner_id: str, data: dict):
        doc = new_project_doc(owner_id, data)
        result = cls._col().insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    @classmethod
    def find_by_id(cls, project_id: str):
        return cls._col().find_one({"_id": ObjectId(project_id)})

    @classmethod
    def list_all(cls, filters: dict = None, page: int = 1, per_page: int = 10):
        query = {}
        if filters:
            if filters.get("status"):
                query["status"] = filters["status"]
            if filters.get("domain"):
                query["domain"] = filters["domain"]
            if filters.get("tech"):
                query["tech_stack"] = {"$in": [filters["tech"]]}
            if filters.get("open_only"):
                query["$expr"] = {"$lt": [{"$size": "$members"}, "$max_members"]}
        skip = (page - 1) * per_page
        total = cls._col().count_documents(query)
        docs = list(cls._col().find(query).sort("created_at", -1).skip(skip).limit(per_page))
        return docs, total

    @classmethod
    def request_join(cls, project_id: str, user_id: str) -> str:
        """
        Returns:
            'requested' — join request queued
            'already_member' — already in team
            'already_pending' — request exists
            'full' — no spots
        """
        proj = cls.find_by_id(project_id)
        if not proj:
            return "not_found"
        if user_id in proj.get("members", []):
            return "already_member"
        if user_id in proj.get("pending", []):
            return "already_pending"
        if len(proj.get("members", [])) >= proj.get("max_members", 4):
            return "full"
        cls._col().update_one(
            {"_id": ObjectId(project_id)},
            {"$push": {"pending": user_id}}
        )
        return "requested"

    @classmethod
    def approve_member(cls, project_id: str, user_id: str):
        cls._col().update_one(
            {"_id": ObjectId(project_id)},
            {"$pull": {"pending": user_id}, "$push": {"members": user_id}}
        )

    @classmethod
    def reject_member(cls, project_id: str, user_id: str):
        cls._col().update_one(
            {"_id": ObjectId(project_id)},
            {"$pull": {"pending": user_id}}
        )

    @classmethod
    def update(cls, project_id: str, data: dict):
        data["updated_at"] = datetime.now(timezone.utc)
        cls._col().update_one({"_id": ObjectId(project_id)}, {"$set": data})

    @classmethod
    def safe_dict(cls, proj: dict) -> dict:
        if not proj:
            return {}
        out = dict(proj)
        out["_id"] = str(out["_id"])
        out["spots_left"] = out.get("max_members", 4) - len(out.get("members", []))
        return out
