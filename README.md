# SkillBridge 🚀

> AI-powered career development & skill enhancement platform for students

SkillBridge bridges academic learning and industry requirements through personalised skill analysis, expert mentorship, project collaboration, and curated internship opportunities.

---

## 📸 Features at a Glance

| Feature | Description |
|---|---|
| 🤖 **AI Skill Advisor** | Gap analysis vs 500+ industry roles, personalised roadmaps |
| 🎓 **Mentor Connect**   | Book sessions with verified professionals from top companies |
| 🚀 **Projects**         | Find teammates, collaborate on real-world projects |
| 💼 **Internships**      | Curated opportunities with one-click applications |
| 📊 **Analytics**        | Visual growth tracking, career readiness score |
| ⚙️ **Admin Panel**      | Full CRUD user/opportunity/project management |
| 🔔 **Notifications**    | Real-time alerts for sessions, matches, approvals |
| 🏆 **Badges**           | Skill verification and gamification system |
| 📄 **Resume Analyser**  | AI-powered resume scoring with actionable tips |

---

## 🛠️ Tech Stack

### Frontend
| Tool | Purpose |
|---|---|
| React 18 + Vite    | UI framework & build tool |
| Tailwind CSS       | Utility-first styling |
| Framer Motion      | Page & component animations |
| React Router v6    | Client-side routing |
| Recharts           | Analytics charts |
| Axios              | HTTP client with interceptors |
| React Hot Toast    | Toast notifications |
| Firebase JS SDK    | Google OAuth |

### Backend
| Tool | Purpose |
|---|---|
| Python 3.12      | Language |
| Flask 3.0        | Web framework |
| Flask-JWT-Extended | JWT authentication |
| PyMongo          | MongoDB driver |
| Flask-PyMongo    | MongoDB Flask integration |
| Marshmallow      | Schema validation |
| bcrypt           | Password hashing |
| Cloudinary       | Image/file uploads |
| Firebase Admin   | Server-side Google token verification |
| Flask-SocketIO   | Real-time notifications |
| Gunicorn         | Production WSGI server |

### Database
| Tool | Purpose |
|---|---|
| MongoDB 7.0 | Primary database |

---

## 📁 Project Structure

```
skillbridge/
├── backend/
│   ├── app.py                  # Flask app factory
│   ├── requirements.txt
│   ├── Procfile                # Heroku/Railway deployment
│   ├── Dockerfile
│   ├── pytest.ini
│   ├── .env.example
│   ├── config/
│   │   ├── db.py               # MongoDB connection + indexes
│   │   └── cloudinary_config.py
│   ├── models/
│   │   ├── user.py             # User schema + CRUD
│   │   ├── mentor.py           # Mentor schema + CRUD
│   │   ├── project.py          # Project schema + CRUD
│   │   ├── opportunity.py      # Opportunity schema + CRUD
│   │   └── notification.py     # Notification system
│   ├── routes/
│   │   ├── auth.py             # Register, login, Google OAuth
│   │   ├── users.py            # Profile, skills, resume, bookmarks
│   │   ├── mentors.py          # Mentor listing, sessions, reviews
│   │   ├── projects.py         # Project CRUD + join flow
│   │   ├── opportunities.py    # Internships, hackathons, jobs
│   │   ├── ai_routes.py        # Recommendations, roadmap, chat
│   │   └── admin.py            # Admin panel endpoints
│   ├── middleware/
│   │   ├── auth.py             # JWT decorators (login_required etc.)
│   │   └── error_handler.py    # Global Flask error handlers
│   ├── utils/
│   │   ├── ai_engine.py        # Skill recommendation logic
│   │   ├── email_utils.py      # Transactional emails
│   │   └── token_utils.py      # Password reset tokens
│   ├── seed/
│   │   └── seedData.py         # Realistic dummy data
│   └── tests/
│       ├── test_auth.py
│       ├── test_ai_engine.py
│       └── test_token_utils.py
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx             # Router + layout
│       ├── index.css           # Global styles + Tailwind
│       ├── context/
│       │   └── AuthContext.jsx # Auth state + Firebase
│       ├── routes/
│       │   └── ProtectedRoute.jsx
│       ├── utils/
│       │   └── api.js          # Axios instance + all API helpers
│       ├── components/
│       │   └── common/
│       │       ├── UI.jsx              # Card, Button, Badge, etc.
│       │       ├── AppLayout.jsx       # Sidebar + Topbar shell
│       │       └── NotificationPanel.jsx
│       └── pages/
│           ├── Landing.jsx
│           ├── Login.jsx
│           ├── Register.jsx
│           ├── ForgotPassword.jsx
│           ├── Dashboard.jsx
│           ├── Profile.jsx
│           ├── AISkills.jsx
│           ├── Mentors.jsx
│           ├── Projects.jsx
│           ├── Internships.jsx
│           ├── Analytics.jsx
│           └── AdminPanel.jsx
│
├── docker-compose.yml          # Full local stack
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Python 3.12+
- Node.js 20+
- MongoDB 7.0 (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- Git

### 1 — Clone
```bash
git clone https://github.com/yourusername/skillbridge.git
cd skillbridge
```

### 2 — Backend setup
```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MongoDB URI, secret keys, etc.

# Seed the database with demo data
python seed/seedData.py

# Start the development server
python app.py
# → API running at http://localhost:5000
```

### 3 — Frontend setup
```bash
cd ../frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env (set VITE_API_BASE_URL=http://localhost:5000/api)

# Start Vite dev server
npm run dev
# → App running at http://localhost:5173
```

### 4 — Open the app
Navigate to **http://localhost:5173**

**Demo accounts (after seeding):**
| Role    | Email                      | Password     |
|---------|----------------------------|--------------|
| Student | arjun@example.com          | password123  |
| Mentor  | priya@example.com          | password123  |
| Mentor  | rohan@example.com          | password123  |
| Admin   | admin@skillbridge.dev      | admin123     |

---

## 🐳 Docker (Full Stack)

```bash
# Start all services (MongoDB + Backend + Frontend)
docker-compose up --build

# Stop
docker-compose down

# Reset database
docker-compose down -v
docker-compose up --build
```

---

## 🧪 Running Tests

```bash
cd backend
source venv/bin/activate
pytest tests/ -v
```

Expected output:
```
tests/test_auth.py::TestRegister::test_register_success      PASSED
tests/test_auth.py::TestLogin::test_login_success            PASSED
tests/test_ai_engine.py::TestAnalyseSkillGap::...           PASSED
tests/test_token_utils.py::TestTokenUtils::...              PASSED
...
```

---

## 🌐 API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Email/password login |
| POST | `/api/auth/google` | — | Firebase Google OAuth |
| POST | `/api/auth/forgot-password` | — | Send reset email |
| PUT  | `/api/auth/reset-password/:token` | — | Reset password |
| POST | `/api/auth/refresh` | JWT (refresh) | New access token |
| GET  | `/api/auth/me` | JWT | Current user |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/users/me` | JWT | Own profile |
| PUT  | `/api/users/me` | JWT | Update profile |
| POST | `/api/users/avatar` | JWT | Upload avatar |
| POST | `/api/users/resume` | JWT | Upload resume |
| POST | `/api/users/skills` | JWT | Add skill |
| DELETE | `/api/users/skills/:name` | JWT | Remove skill |
| POST | `/api/users/bookmarks/:id` | JWT | Toggle bookmark |
| GET  | `/api/users/bookmarks` | JWT | Saved opportunities |
| GET  | `/api/users/notifications` | JWT | Get notifications |
| PUT  | `/api/users/notifications/read` | JWT | Mark as read |
| GET  | `/api/users/:id` | JWT | Public profile |

### Mentors
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/mentors` | — | List mentors |
| GET  | `/api/mentors/:id` | — | Mentor profile |
| POST | `/api/mentors/register` | JWT | Become a mentor |
| POST | `/api/mentors/:id/request` | JWT | Request mentorship |
| POST | `/api/mentors/sessions` | JWT | Book session |
| GET  | `/api/mentors/sessions/mine` | JWT | My sessions |
| PUT  | `/api/mentors/sessions/:id/status` | JWT | Update session |
| POST | `/api/mentors/:id/review` | JWT | Rate mentor |

### Projects
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/projects` | — | List projects |
| GET  | `/api/projects/:id` | — | Project detail |
| POST | `/api/projects` | JWT | Create project |
| POST | `/api/projects/:id/join` | JWT | Request to join |
| PUT  | `/api/projects/:id/members/:uid` | JWT | Approve/reject |
| PUT  | `/api/projects/:id` | JWT | Update project |

### Opportunities
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/opportunities` | — | List opportunities |
| GET  | `/api/opportunities/:id` | — | Detail |
| POST | `/api/opportunities` | Admin | Create listing |
| POST | `/api/opportunities/:id/apply` | JWT | Apply |
| POST | `/api/opportunities/:id/save` | JWT | Toggle save |

### AI
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/ai/recommendations` | JWT | Full recommendations |
| GET  | `/api/ai/roadmap?career=X` | JWT | Learning roadmap |
| GET  | `/api/ai/gap-analysis?career=X` | JWT | Skill gap detail |
| GET  | `/api/ai/career-paths` | — | Available paths |
| POST | `/api/ai/chat` | JWT | Career chatbot |
| POST | `/api/ai/resume-score` | JWT | Resume analysis |

### Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET  | `/api/admin/stats` | Admin | Platform stats |
| GET  | `/api/admin/users` | Admin | List users |
| PUT  | `/api/admin/users/:id` | Admin | Update user |
| DELETE | `/api/admin/users/:id` | Admin | Deactivate |
| GET  | `/api/admin/reports` | Admin | Moderation queue |
| PUT  | `/api/admin/reports/:id` | Admin | Resolve/dismiss |
| GET  | `/api/admin/opportunities` | Admin | All opportunities |
| DELETE | `/api/admin/opportunities/:id` | Admin | Remove listing |

---

## 🚢 Deployment

### Backend → Railway / Render

1. Push to GitHub
2. Connect repo in Railway or Render
3. Set environment variables from `.env.example`
4. The `Procfile` handles the gunicorn startup automatically

### Frontend → Vercel

```bash
cd frontend
npm run build
# Deploy the dist/ folder to Vercel
# Set VITE_API_BASE_URL to your backend URL
```

### Full Stack → Docker

```bash
docker-compose -f docker-compose.yml up --build -d
```

---

## 🔐 Environment Variables

See `backend/.env.example` and `frontend/.env.example` for the full list.

**Minimum required to run locally:**
```env
# backend/.env
MONGODB_URI=mongodb://localhost:27017/skillbridge
SECRET_KEY=any-random-string
JWT_SECRET_KEY=another-random-string

# frontend/.env
VITE_API_BASE_URL=http://localhost:5000/api
```

**Optional (enables extra features):**
```env
OPENAI_API_KEY=sk-...          # GPT-powered chat
CLOUDINARY_*=...               # Image/resume uploads
FIREBASE_*=...                 # Google OAuth
EMAIL_*=...                    # Password reset emails
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/amazing-feature`
3. Commit changes: `git commit -m 'feat: add amazing feature'`
4. Push: `git push origin feat/amazing-feature`
5. Open a Pull Request

Please follow the existing code style and add tests for new backend features.

---

## 📄 License

MIT © 2025 SkillBridge

---

## 🙏 Acknowledgements

Built with:
- [Flask](https://flask.palletsprojects.com/) — Python web framework
- [React](https://react.dev/) — UI library
- [MongoDB](https://www.mongodb.com/) — Database
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [Recharts](https://recharts.org/) — Charts
- [Framer Motion](https://www.framer.com/motion/) — Animations
- [Cloudinary](https://cloudinary.com/) — Media storage
- [Firebase](https://firebase.google.com/) — Google Auth
