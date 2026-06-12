# TaskyBunny

Simple job-posting app skeleton using Node, Express, EJS, and SQLite.

Quick start:

```bash
npm install
cp .env.example .env
# edit .env to set SESSION_SECRET
npm run dev
```

OAuth:
- This initial scaffolding includes stub routes for `/auth/google` and `/auth/facebook`.
- To enable real OAuth, add the appropriate client IDs/secrets to `.env` and implement Passport strategies.
