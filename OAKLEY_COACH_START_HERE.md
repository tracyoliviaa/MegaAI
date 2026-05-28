# Oakley Coach: Start Here

You now have two beginner-friendly starter projects inside this folder:

```text
C:\Users\tracy\Documents\knowledge flow\OakleyCoach
C:\Users\tracy\Documents\knowledge flow\OakleyCoachBackend
```

## What Each Folder Is

`OakleyCoach` is the mobile app. This is what will eventually run on Android and talk to the smart glasses.

`OakleyCoachBackend` is the backend API. This is where auth, AI calls, document uploads, Stripe, and database logic live.

## What Works Right Now

- Backend starts on `http://localhost:3001`
- Backend health endpoint works: `http://localhost:3001/health`
- Mobile app has login/register screens
- Mobile app has a coach chat screen
- Coach works in demo mode until API keys are added
- No paid keys are required yet

## Step 1: Run The Backend

Open PowerShell:

```powershell
cd "C:\Users\tracy\Documents\knowledge flow\OakleyCoachBackend"
npm.cmd run dev
```

Leave that PowerShell window open.

## Step 2: Run The Mobile App

Open a second PowerShell window:

```powershell
cd "C:\Users\tracy\Documents\knowledge flow\OakleyCoach"
npm.cmd run start
```

Expo will show options for opening the app. Later, when Android Studio is ready, use:

```powershell
npm.cmd run android
```

## Step 3: Add Keys Later

When you have keys, copy the example env files:

```powershell
cd "C:\Users\tracy\Documents\knowledge flow\OakleyCoachBackend"
Copy-Item .env.example .env
```

Then fill in:

```text
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

The mobile app can also use:

```powershell
cd "C:\Users\tracy\Documents\knowledge flow\OakleyCoach"
Copy-Item .env.example .env
```

For Android emulator, keep:

```text
EXPO_PUBLIC_API_URL=http://10.0.2.2:3001
```

## What To Build Next

1. Replace in-memory auth with PostgreSQL.
2. Add database migrations.
3. Add Whisper recording and transcription.
4. Add Claude coaching through the backend.
5. Add PDF parsing and embeddings.
6. Add Stripe Pro plan.
7. Add Android Bluetooth audio routing.
8. Add Picovoice wake word.

The current starter is intentionally small so you have a real base that works before adding hardware, paid APIs, and native Android code.
