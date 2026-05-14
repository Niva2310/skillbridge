"""
models/notification.py — In-app notification system
"""

from datetime import datetime, timezone
from bson import ObjectId
from config.db import mongo


NOTIFICATION_TYPES = [
    "mentor_request_accepted",
    "mentor_request_rejected",
    "session_booked",
    "session_reminder",
    "project_join_request",
    "project_join_approved",
    "project_join_rejected",
    "opportunity_match",
    "badge_earned",
    "system",
]


def new_notification_doc(user_id: str, ntype: str, title: str,
                          message: str, link: str = None) -> dict:
    return {
        "user_id":    user_id,
        "type":       ntype,
        "title":      title,
        "message":    message,
        "link":       link,
        "read":       False,
        "created_at": datetime.now(timezone.utc),
    }


class NotificationModel:
    COLLECTION = "notifications"

    @classmethod
    def _col(cls):
        return mongo.db[cls.COLLECTION]

    @classmethod
    def create(cls, user_id: str, ntype: str, title: str,
               message: str, link: str = None):
        doc = new_notification_doc(user_id, ntype, title, message, link)
        result = cls._col().insert_one(doc)
        doc["_id"] = result.inserted_id
        return doc

    @classmethod
    def get_for_user(cls, user_id: str, unread_only: bool = False):
        query = {"user_id": user_id}
        if unread_only:
            query["read"] = False
        docs = list(cls._col().find(query).sort("created_at", -1).limit(50))
        for d in docs:
            d["_id"] = str(d["_id"])
            if d.get("created_at"):
                d["created_at"] = d["created_at"].isoformat()
        return docs

    @classmethod
    def mark_read(cls, user_id: str, notif_id: str = None):
        """Mark one or all notifications as read."""
        query = {"user_id": user_id}
        if notif_id:
            query["_id"] = ObjectId(notif_id)
        cls._col().update_many(query, {"$set": {"read": True}})

    @classmethod
    def unread_count(cls, user_id: str) -> int:
        return cls._col().count_documents({"user_id": user_id, "read": False})
