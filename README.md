# Oakley Coach

Oakley Coach is a Next.js SaaS application for a voice-first AI learning coach. The app includes JWT cookie auth, Stripe subscriptions, PostgreSQL persistence, a Pro PDF knowledge base, and a concise coaching API.

## Step 1: Install dependencies

```bash
npm install
```

## Step 2: Configure environment

```bash
cp .env.example .env.local
```

Fill in `DATABASE_URL`, `JWT_SECRET`, and `JWT_REFRESH_SECRET`. Add OpenAI, Anthropic, and Stripe keys when enabling those integrations.

## Step 3: Migrate PostgreSQL

```bash
npm run db:migrate
```

The database must have the `pgvector` extension available.

## Step 4: Run the app

```bash
npm run dev
```

Open `http://localhost:3000`.

## Step 5: Validate before deployment

```bash
npm run typecheck
npm run lint
npm run build
```
