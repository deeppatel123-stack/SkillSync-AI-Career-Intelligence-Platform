# SkillSync Frontend

React and Vite frontend for the student, college, company, and admin portals.

## Run locally

```bash
npm ci
npm run dev
```

Vite displays the local URL. The landing page works on its own. For sign-in, listings, applications, and dashboards, start the Express API and MongoDB as described in [the backend README](../backend/README.md). Start Django to use the profile and career tools.

## Build and deploy

```bash
npm run lint
npm run build
```

Serve `dist` with a fallback to `index.html` for frontend routes. Route `/api` to Express on the same HTTPS origin. Vite proxies `/api` to port 5000 during development. Admin accounts are provisioned from the backend command line and sign in at `/admin/login`.
