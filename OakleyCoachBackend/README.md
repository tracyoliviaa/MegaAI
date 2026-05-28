# Oakley Coach Backend Starter

This backend is a safe starting point for the original Oakley Coach idea. It runs without paid API keys.

## What works now

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `POST /coach`
- `GET /knowledge/documents`
- `POST /knowledge/upload`

Auth is currently in-memory so you can test the app immediately. PostgreSQL-backed persistence is the next step.

## Commands

```bash
npm install
Copy-Item .env.example .env
npm run dev
```

The backend runs at:

```text
http://localhost:3001
```

For Android emulator, the mobile app uses:

```text
http://10.0.2.2:3001
```
