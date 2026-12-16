# SkillSync — AI-Powered Student Opportunity & Career Intelligence Platform

SkillSync is a full-stack multi-portal web application connecting **Students**, **Colleges**, **Companies**, and **Platform Administrators** in one unified ecosystem for opportunity discovery, campus placements, recruitment pipelines, interview scheduling, and machine-learning-powered career guidance.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Core Features by Role](#core-features-by-role)
- [AI & Machine Learning Engine](#ai--machine-learning-engine)
- [Project Structure](#project-structure)
- [Database Models](#database-models)
- [API Endpoints](#api-endpoints)
- [Local Development Setup](#local-development-setup)
- [Demo Seeding & Admin Provisioning](#demo-seeding--admin-provisioning)
- [Verification & CI Checks](#verification--ci-checks)
- [Production & Security Notes](#production--security-notes)
- [Author & License](#author--license)

---

## Architecture Overview

SkillSync runs as three coordinated services:

```text
React + Vite Frontend (:5173)
        │  (/api proxy in dev, session cookies with credentials)
        ▼
Node.js + Express Backend (:5000) ──► MongoDB (Users, Opportunities, Applications,
        │                                      CampusDrives, CollegeEvents, Interviews,
        │                                      Notifications, Tasks, Sessions)
        │  (Internal HTTP + X-SkillSync-Service-Key)
        ▼
Python + Django AI Service (:8000) ──► Scikit-learn Models (.pkl) & Career Roadmaps
```

---

## Tech Stack

### Frontend (`frontend/`)
- **Framework:** React 19, Vite 8, React Router DOM 7
- **Styling & UI:** Bootstrap 5.3, Bootstrap Icons, custom CSS architecture with persistent Light / Dark theme (`ThemeContext`)
- **Tooling:** ESLint 10

### Backend (`backend/`)
- **Runtime & Framework:** Node.js, Express 4
- **Database & Sessions:** MongoDB, Mongoose 8, `express-session`, `connect-mongo` (HTTP-only session cookies)
- **Security & Validation:** `bcryptjs`, `express-validator`, CORS & origin checks
- **File Uploads & Email:** `multer` (magic-byte validated `.pdf`, `.doc`, `.docx` uploads up to 5 MB), `nodemailer` (SMTP email notifications)

### AI & ML Microservice (`python-ai/`)
- **Framework:** Python, Django
- **ML & Data:** Scikit-learn, Pandas, NumPy, Joblib

---

## Core Features by Role

### Public & Authentication
- Landing page (`/`) with workspace guide and live opportunity search
- Public Opportunity Explorer (`/explore`)
- Role-based registration (`/register`) for Students, Colleges, and Companies
- Standard login (`/login`) and dedicated administrator login (`/admin/login`)

### Student Portal
- **Dashboard & Profile (`/student/dashboard`, `/student/profile`):** Manage academics (degree, branch, semester, passing year, CGPA), technical & soft skills, projects, internships, certifications, languages, portfolio links (GitHub, LinkedIn, website), career goals, and opt-in `recruiterVisible` discovery toggle.
- **Opportunities & Applications (`/opportunities`, `/student/saved`, `/applications`):** Browse approved opportunities (jobs, internships, hackathons, events), bookmark listings, submit applications with resume upload, and track status (`applied`, `pending`, `reviewed`, `shortlisted`, `interview`, `accepted`, `rejected`).
- **Campus Drives & Interviews (`/student/drives`, `/student/interviews`):** Register for college placement drives and view scheduled interviews with meeting links.
- **Productivity & Notifications (`/todo`, Navbar Bell):** Manage personal tasks and receive real-time in-app notifications.
- **Résumé Builder (`/resume`):** Auto-generated, print/PDF-ready résumé built directly from the student's profile.
- **AI Career Suite:**
  - **Profile / Resume Analysis (`/ai/profile-analysis`)**
  - **Career Role Recommendation (`/ai/career-role`)**
  - **Skill Gap Analysis (`/ai/skill-gap`)**
  - **Learning Roadmap Generator (`/learning-hub/roadmap`)**

### College Portal
- **Placement Overview (`/college/dashboard`):** Track total students, placement rate, active drives/events, and department-wise placement breakdown.
- **Student Directory (`/college/students`):** Filter confirmed college students by department, semester, minimum CGPA, placement status, and skill/keyword search (requires admin verification).
- **Campus Drives (`/college/drives`):** Create and manage placement drives with minimum CGPA, required skills, mode (`on-campus`, `online`, `hybrid`), selection process, and registration counts.
- **College Events (`/college/events`):** Publish career fairs, workshops, seminars, prep sessions, and hackathons.
- **Opportunities & Applications (`/opportunities/add`, `/opportunities`, `/applications`):** Post college opportunities and review student applications.

### Company / Recruiter Portal
- **Recruitment Overview (`/company/dashboard`):** Funnel metrics (`applied` → `reviewed` → `shortlisted` → `interview` → `selected` / `rejected`), top applicant skill frequencies, and upcoming interviews.
- **Job & Internship Postings (`/opportunities/add`, `/opportunities`):** Create, edit, and manage openings.
- **Recruitment Pipeline (`/applications`):** Review applications, download candidate résumés, update hiring statuses, and attach internal recruiter notes.
- **Candidate Search (`/company/candidates`):** Discover opt-in students (`recruiterVisible: true`) filtered by skills, branch, and minimum CGPA (requires admin verification).
- **Interview Scheduling (`/company/interviews`):** Schedule `technical`, `hr`, `screening`, or `final` interviews with automated in-app and email notifications.

### Admin Portal (`/admin/dashboard`)
- Platform-wide analytics (`totalUsers`, `totalOpportunities`, `totalApplications`)
- Organization verification (`isVerified` approval for Colleges and Companies before they can publish opportunities/drives/events or browse directories)
- Opportunity moderation (`pending`, `approved`, `rejected`)
- User account and application oversight

---

## AI & Machine Learning Engine

The Django microservice (`python-ai/`) powers four endpoints using pre-trained `.pkl` artifacts in `python-ai/trained_models/` and structured analyzers:

1. **Resume / Profile Analysis (`prediction/predict_profile_analysis.py`)**
   - **Algorithm:** `DecisionTreeClassifier` (`max_depth=12`, `min_samples_split=5`), trained on 1,200 samples (`datasets/resume_analysis.csv`).
   - **Inputs (11 features):** `Technical_Skills`, `Projects`, `Internships`, `Certifications`, `CGPA`, `Has_GitHub`, `Has_LinkedIn`, `Has_Portfolio`, `Languages_Known`, `Soft_Skills`, `Workshops`.
   - **Outputs:** Category (`Excellent`, `Good`, `Average`, `Needs Improvement`), profile score, completion percentage, industry/placement readiness, strengths, improvement areas, actionable recommendations, and suitable roles.

2. **Career Role Prediction (`prediction/predict_career_role.py`)**
   - **Algorithm:** `RandomForestClassifier` (`n_estimators=120`, `max_depth=14`), trained on 1,200 samples (`datasets/career_role.csv`).
   - **Inputs (18 features):** 14 skill/trait signals (`Python`, `Java`, `JavaScript`, `React`, `Node`, `Express`, `MongoDB`, `SQL`, `HTML`, `CSS`, `Git`, `DSA`, `Communication`, `Problem_Solving`), `Projects_Count`, `Internship_Count`, `Certification_Count`, and `Interested_Domain`.
   - **Supported Roles (10):** `Frontend Developer`, `Backend Developer`, `Full Stack Developer`, `Data Analyst`, `Data Scientist`, `AI/ML Engineer`, `DevOps Engineer`, `QA Engineer`, `UI/UX Designer`, `Cyber Security Analyst`.
   - **Outputs:** Recommended role, confidence match score, strengths, skill gaps, roadmap steps, certifications, India salary ranges (LPA), career growth ladder, alternative roles, and readiness breakdown.

3. **Skill Gap Analyzer (`prediction/skill_gap_analyzer.py`)**
   - Normalizes candidate skills (with alias matching) and compares them against `essential`, `recommended`, and `optional` requirements for each of the 10 target roles.

4. **Learning Roadmap Generator (`ml_app/ml_models/learning_roadmap.py`)**
   - Generates 4-phase structured roadmaps with timelines and topics across 8 tracks (`Frontend Developer`, `Backend Developer`, `Full Stack Developer`, `AI Engineer`, `Data Analyst`, `DevOps`, `Cloud Engineer`, `Cyber Security`).

To retrain the models locally from `python-ai/`:

```bash
python training/train_resume_analysis.py
python training/train_career_role.py
```

---

## Project Structure

```text
SkillSync/
├── .github/
│   └── workflows/
│       └── check.yml               # CI checks (ESLint, Vite build, node --check, Django check)
├── backend/
│   ├── config/                     # MongoDB connection, Django API client, Nodemailer SMTP
│   ├── controllers/                # Route handlers for auth, users, AI, college, company, etc.
│   ├── middleware/                 # Auth/role guards, validation, Multer resume upload
│   ├── models/                     # Mongoose schemas
│   ├── routes/                     # Express REST routers
│   ├── utils/                      # Admin creation & demo seeding scripts
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/             # Layout, navigation, managers, notifications, theme toggle
│   │   ├── contexts/               # Light/Dark theme context
│   │   ├── pages/                  # Public, Student, College, Company, and Admin pages
│   │   ├── styles/                 # Modular CSS stylesheets
│   │   ├── utils/                  # API clients, session & navigation helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── python-ai/
│   ├── ai_platform/                # Django project settings & root URLs
│   ├── datasets/                   # Training CSV datasets (1,200 rows each)
│   ├── ml_app/                     # Django views, URLs, and learning roadmap generator
│   ├── prediction/                 # Inference modules & skill gap analyzer
│   ├── trained_models/             # Serialized scikit-learn models & encoders (.pkl)
│   ├── training/                   # Model training scripts
│   ├── manage.py
│   └── requirements.txt
└── README.md
```

---

## Database Models

MongoDB collections defined via Mongoose in `backend/models/`:

| Model | Purpose |
|-------|---------|
| `User` | Accounts (`student`, `college`, `company`, `superadmin`), academic/company details, verification status, saved opportunities, career goals |
| `Opportunity` | Postings (`hackathon`, `internship`, `job`, `event`), deadlines, status (`open`/`closed`), admin moderation (`pending`/`approved`/`rejected`) |
| `Application` | Student applications with snapshot `applicantDetails`, résumé filename, status pipeline, and `recruiterNotes` |
| `CampusDrive` | College placement/internship drives, CGPA/skill criteria, mode, and registered students |
| `CollegeEvent` | College workshops, seminars, career fairs, prep sessions, and hackathons |
| `Interview` | Scheduled interviews linking student, company, opportunity/application, meeting link, and status |
| `Notification` | Targeted in-app notifications with read tracking |
| `Task` | Per-user to-do checklist items |

---

## API Endpoints

### Express Backend (`http://localhost:5000/api`)
- `GET /api/health` — API health check
- `/api/auth` — `POST /register`, `POST /login`, `POST /admin/login`, `POST /logout`, `GET /me`
- `/api/users` — Admin user list, `PATCH /:id/verification`, `GET /stats`, `DELETE /:id`; Authenticated `PUT /profile`, `POST /career-goals`, `POST /change-password`, `GET/POST/DELETE /saved`
- `/api/users/profile` — `GET /student`, `PUT /student`
- `/api/opportunities` — `GET /`, `GET /count`, `GET /:id`, `GET /dashboard/stats`, `POST /`, `PUT /:id`, `PATCH /:id/review`, `DELETE /:id`
- `/api/applications` — `GET /`, `GET /:id`, `GET /:id/resume`, `POST /`, `PATCH /:id/status`, `DELETE /:id`
- `/api/college` — `GET /stats`, `GET /students`, `GET/POST/PUT/DELETE /drives`, `POST /drives/:id/register`, `GET/POST/DELETE /events`
- `/api/company` — `GET /stats`, `GET /candidates`, `POST /applications/:applicationId/note`, `PUT /profile`
- `/api/interviews` — `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id`
- `/api/notifications` — `GET /`, `PATCH /:id/read`, `POST /read-all`
- `/api/tasks` — `GET /`, `POST /`, `PATCH /:id/toggle`, `DELETE /:id`
- `/api/ai` — `POST /resume-analysis`, `POST /career-role`, `POST /skill-gap`, `POST /learning-roadmap`, `GET /careers`
- `/api/college/statistics`, `/api/company/statistics` — Aggregated statistics endpoints

### Django AI Microservice (`http://localhost:8000/api`)
- `GET /api/health/` — Service health check
- `GET /api/careers/` — Supported career roles
- `POST /api/profile-analysis/` — Resume/profile strength classification
- `POST /api/career-role/` — Random Forest career role recommendation
- `POST /api/skill-gap/` — Role-based skill gap analysis
- `POST /api/learning-roadmap/` — Phase-wise learning roadmap

---

## Local Development Setup

### Prerequisites
- **Node.js** (v22+ recommended) and **npm**
- **MongoDB** (running locally or MongoDB Atlas URI)
- **Python** (3.10+ recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/deeppatel123-stack/SkillSync-AI-Career-Intelligence-Platform.git
cd SkillSync
```

### 2. Start the Python AI Service (`:8000`)

```bash
cd python-ai
python -m venv venv

# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
python manage.py runserver
```

### 3. Configure & Start the Backend (`:5000`)

Create `backend/.env` from `backend/.env.example`:

```bash
cd backend
cp .env.example .env
```

Key environment variables in `backend/.env`:
- `PORT=5000`
- `NODE_ENV=development`
- `MONGODB_URI=mongodb://127.0.0.1:27017/skillsync`
- `SESSION_SECRET=<random-secret>`
- `CLIENT_URL=http://localhost:5173`
- `DJANGO_AI_URL=http://127.0.0.1:8000`
- `DJANGO_SERVICE_KEY=` (optional in dev; required in production)
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` (optional SMTP credentials for welcome/application/interview emails)

Then install dependencies and start the API server:

```bash
npm install
npm run dev
```

### 4. Start the Frontend (`:5173`)

```bash
cd frontend
npm install
npm run dev
```

Vite proxies `/api` requests to `http://localhost:5000` automatically during development.

---

## Demo Seeding & Admin Provisioning

### Seed Demo Data (Local Disposable DB Only)
Set `MONGODB_URI` to a database name ending in `_demo`, set `ALLOW_DEMO_SEED=true` in `backend/.env`, and run:

```bash
cd backend
npm run seed
```

Demo accounts created by `utils/seedData.js`:

| Role | Email | Password |
|------|-------|----------|
| Student | `alex@university.edu` | `password123` |
| College | `college@edu.com` | `password123` |
| Company | `hr@innovate.com` | `password123` |
| Admin (`superadmin`) | `admin@skillsync.com` | `admin12345` |

### Provision a Production Admin
Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` (at least 14 characters, max 72 bytes) in the backend environment and run:

```bash
cd backend
npm run create-admin
```

---

## Verification & CI Checks

GitHub Actions (`.github/workflows/check.yml`) validates every push and pull request:

```bash
# Frontend lint & build
cd frontend
npm run lint
npm run build

# Backend JS syntax check
cd backend
node --check server.js

# Django AI check
cd python-ai
python -B manage.py check
```

---

## Production & Security Notes

- **Backend:** Set `NODE_ENV=production`, a `SESSION_SECRET` of at least 32 characters, an HTTPS `CLIENT_URL`, and `TRUST_PROXY=1` if behind a single reverse proxy. Mount a persistent private directory for `RESUME_DIRECTORY` outside the web root.
- **Django AI:** Keep the AI service on a private network, set `DJANGO_ENV=production`, configure explicit `DJANGO_ALLOWED_HOSTS`, a strong `DJANGO_SECRET_KEY` (50+ chars), and a matching `DJANGO_SERVICE_KEY` (32+ chars) shared with Express.

---

## Author & License

**Developed by Deep Patel** — LJ Institute of Engineering & Technology

This project is developed for educational and academic purposes.
