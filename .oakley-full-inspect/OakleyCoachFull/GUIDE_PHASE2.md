# Phase 2: Create the Project & Folder Structure

> After this phase you will have a working blank app AND the correct folder
> structure. No code yet — just the skeleton.

---

## PHASE 2A — Create the Expo Project

### Step 1 — Create the mobile app

**Why:** This command generates the base project. You run it ONCE.

```bash
# Navigate to wherever you keep your projects
cd ~/Documents/Projects   # or wherever you want

# Create the project
npx create-expo-app OakleyCoach

# Enter the project
cd OakleyCoach
```

You now have:
```
OakleyCoach/
├── App.js
├── app.json
├── package.json
├── package-lock.json
└── node_modules/        ← thousands of files, never touch
```

---

### Step 2 — Create the `src` folder and ALL subfolders

**Why this matters:** React Native does not create `src/` for you.
Every file you write goes in `src/`. Without this structure, your project
becomes a mess of files in the root directory within days.

Run these commands one by one:

```bash
# Create all folders at once
mkdir -p src/screens
mkdir -p src/services
mkdir -p src/constants
mkdir -p src/context
mkdir -p src/hooks
mkdir -p src/navigation
mkdir -p src/theme
mkdir -p src/utils
```

Now verify your structure:
```bash
ls src/
# Should show: screens  services  constants  context  hooks  navigation  theme  utils
```

---

### Step 3 — Create the Backend project

**Why:** Backend and frontend are two separate projects. The backend runs on a
server (Railway). The mobile app talks to it over the internet.

```bash
# Go back to your projects folder
cd ..

# Create backend folder
mkdir OakleyCoachBackend
cd OakleyCoachBackend

# Initialize Node.js project
npm init -y

# Create backend folder structure
mkdir -p src/routes
mkdir -p src/services
mkdir -p src/middleware
mkdir -p src/db
mkdir -p scripts
```

---

### Step 4 — Open BOTH projects in VS Code

**Why:** You will work on both simultaneously. Open them as separate VS Code windows.

```bash
# Open mobile app
cd ~/Documents/Projects/OakleyCoach
code .

# Open a new terminal and open backend
cd ~/Documents/Projects/OakleyCoachBackend
code .
```

---

## YOUR FOLDER STRUCTURE AFTER PHASE 2

### Mobile App (OakleyCoach/)
```
OakleyCoach/
├── App.js                    ← entry point — YOU will edit this
├── app.json                  ← Expo config — YOU will edit this
├── package.json              ← dependencies list
├── package-lock.json         ← auto-generated, never touch
├── node_modules/             ← auto-generated, never touch
└── src/
    ├── screens/              ← one file per screen (CoachScreen.js, etc.)
    ├── services/             ← API calls, audio, Claude, Whisper, etc.
    ├── constants/            ← prompts, colors, config values
    ├── context/              ← React Context (global state)
    ├── hooks/                ← custom React hooks
    ├── navigation/           ← React Navigation setup
    ├── theme/                ← colors, typography
    └── utils/                ← helper functions
```

### Backend (OakleyCoachBackend/)
```
OakleyCoachBackend/
├── package.json
├── .env                      ← YOU create this (never commit to Git)
├── .env.example              ← template with no real values
├── .gitignore                ← tells Git what to ignore
├── railway.toml              ← Railway deployment config
├── src/
│   ├── index.js              ← Express server entry point
│   ├── db/
│   │   └── index.js          ← PostgreSQL connection
│   ├── routes/
│   │   ├── auth.js           ← /auth/* endpoints
│   │   ├── stripe.js         ← /stripe/* endpoints
│   │   └── knowledge.js      ← /knowledge/* endpoints
│   ├── services/
│   │   ├── auth.js           ← register/login logic
│   │   ├── stripe.js         ← checkout/webhook logic
│   │   └── knowledge.js      ← PDF processing + search
│   └── middleware/
│       └── auth.js           ← JWT verification
└── scripts/
    ├── migrate.js            ← creates database tables
    ├── migrate-stripe.js     ← adds Stripe columns
    └── migrate-knowledge.js  ← adds vector search tables
```

---

## Common Beginner Mistakes in Phase 2

❌ **Putting files directly in root instead of src/** — always use src/
❌ **Creating backend inside the mobile app folder** — they must be SEPARATE projects
❌ **Editing package-lock.json manually** — never touch this file
❌ **Deleting node_modules** — if you do, run `npm install` to restore
