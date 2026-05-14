"""
config/db.py — MongoDB connection via PyMongo
"""

from flask_pymongo import PyMongo

mongo = PyMongo()


def init_db(app):
    """Bind PyMongo to the Flask app and ensure indexes."""
    mongo.init_app(app)

    with app.app_context():
        _create_indexes()


def _create_indexes():
    """Create MongoDB indexes for performance."""
    db = mongo.db

    # Users
    db.users.create_index("email", unique=True)
    db.users.create_index("role")
    db.users.create_index([("skills.name", "text"), ("name", "text")])

    # Mentors
    db.mentors.create_index("user_id")
    db.mentors.create_index("expertise")
    db.mentors.create_index("rating")

    # Projects
    db.projects.create_index("owner_id")
    db.projects.create_index("status")
    db.projects.create_index([("title", "text"), ("description", "text")])

    # Opportunities
    db.opportunities.create_index("deadline")
    db.opportunities.create_index("domain")
    db.opportunities.create_index("type")
    db.opportunities.create_index([("title", "text"), ("company", "text")])

    # Notifications
    db.notifications.create_index([("user_id", 1), ("read", 1)])

    # Sessions
    db.sessions.create_index([("mentor_id", 1), ("student_id", 1)])
    db.sessions.create_index("scheduled_at")
