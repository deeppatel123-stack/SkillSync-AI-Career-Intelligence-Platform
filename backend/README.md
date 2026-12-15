# SkillSync Backend

Express + MongoDB + Mongoose API for the SkillSync MERN project.

## Quick start

```bash
cd backend
npm install
# Start MongoDB locally and copy .env.example to .env.
npm run dev
```

API base: `http://localhost:5000/api`

## Demo accounts

Set the database in `MONGODB_URI` to a disposable database ending in `_demo`, set
`ALLOW_DEMO_SEED=true`, then run `npm run seed`. This resets demo users,
opportunities, and applications.

| Role    | Email                 | Password     |
|---------|-----------------------|--------------|
| Student | alex@university.edu   | password123  |
| College | college@edu.com       | password123  |
| Company | hr@innovate.com     | password123  |
| Admin   | admin@skillsync.com   | admin12345   |

## Hosting

To provision an administrator, inject `ADMIN_NAME`, `ADMIN_EMAIL` and
`ADMIN_PASSWORD` into the backend environment and run `npm run create-admin`.
The command creates a new account and rejects an email already in use.

Serve the built frontend and proxy `/api` to Express on one HTTPS origin. Set
`NODE_ENV=production`, `CLIENT_URL` to that origin, and a random
`SESSION_SECRET` of at least 32 characters. Configure `TRUST_PROXY` for the
deployment topology. Back up MongoDB and the private volume mounted at
`RESUME_DIRECTORY`.

Keep Django on a private network. Set `DJANGO_ENV=production`, an explicit
`DJANGO_ALLOWED_HOSTS` list, a strong `DJANGO_SECRET_KEY`, and the same random
`DJANGO_SERVICE_KEY` of at least 32 characters in both services.

The college directory uses the student record's `collegeId`, assigned after the
institution confirms membership. Existing students without a confirmed college
association stay out of college directories. Recruiter discovery is opt-in from
the student's profile.
