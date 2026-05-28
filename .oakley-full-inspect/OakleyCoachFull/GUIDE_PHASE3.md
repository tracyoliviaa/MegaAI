# Phase 3: Install All Dependencies

> Dependencies are libraries other people wrote that your code uses.
> npm downloads them from the internet into node_modules/.
> You must install ALL of them before writing any code.

---

## PHASE 3A — Mobile App Dependencies

Navigate to your mobile project:
```bash
cd ~/Documents/Projects/OakleyCoach
```

### Install dependencies one group at a time

**Group 1 — Audio & Voice**
```bash
npm install expo-av expo-speech react-native-tts
```
- `expo-av` — records audio through the microphone
- `expo-speech` — basic TTS (we replace with react-native-tts later)
- `react-native-tts` — advanced TTS with Bluetooth routing

**Group 2 — Wake Word**
```bash
npm install @picovoice/porcupine-react-native @picovoice/react-native-voice-processor
```
- These detect "Hey Coach" without sending audio to any server

**Group 3 — Storage & Navigation**
```bash
npm install @react-native-async-storage/async-storage
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/stack
npm install react-native-screens react-native-safe-area-context
```
- `async-storage` — saves data on the phone (tokens, session history)
- `react-navigation` — lets you move between screens

**Group 4 — File Picker (for PDF upload)**
```bash
npm install react-native-document-picker
```

**Group 5 — Update app.json**

Replace the contents of `app.json` with:
```json
{
  "expo": {
    "name": "Oakley Coach",
    "slug": "oakley-coach",
    "version": "1.0.0",
    "orientation": "portrait",
    "platforms": ["android"],
    "android": {
      "package": "com.yourname.oakleycoach",
      "permissions": [
        "RECORD_AUDIO",
        "BLUETOOTH",
        "BLUETOOTH_CONNECT",
        "MODIFY_AUDIO_SETTINGS"
      ]
    },
    "plugins": [
      [
        "expo-av",
        {
          "microphonePermission": "Allow Oakley Coach to use your microphone."
        }
      ]
    ]
  }
}
```

**Group 6 — Generate native Android files**

**Why this step exists:** React Native has two layers — JavaScript (what you write)
and native (Java/Kotlin for Android). Libraries like `react-native-tts` and
Porcupine need to be compiled into native code. `expo prebuild` generates the
`android/` folder so you can do that.

```bash
npx expo prebuild --platform android
```

This creates:
```
OakleyCoach/
└── android/                         ← NEW — generated native Android project
    └── app/
        └── src/
            └── main/
                ├── assets/          ← PUT .ppn file here later
                └── java/
                    └── com/
                        └── yourname/
                            └── oakleycoach/
                                └── MainApplication.java   ← YOU will edit this
```

⚠️ After this step, you MUST use `npx expo run:android` to build.
`npx expo start` will NOT work anymore for this project.

---

## PHASE 3B — Backend Dependencies

Navigate to your backend project:
```bash
cd ~/Documents/Projects/OakleyCoachBackend
```

**Update package.json** — replace the entire contents with:
```json
{
  "name": "oakley-coach-backend",
  "version": "1.0.0",
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js",
    "db:migrate": "node scripts/migrate.js",
    "db:migrate:stripe": "node scripts/migrate-stripe.js",
    "db:migrate:knowledge": "node scripts/migrate-knowledge.js"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "express-rate-limit": "^7.3.1",
    "helmet": "^7.1.0",
    "jsonwebtoken": "^9.0.2",
    "multer": "^1.4.5-lts.1",
    "openai": "^4.52.0",
    "pdf-parse": "^1.1.1",
    "pg": "^8.12.0",
    "stripe": "^16.2.0",
    "uuid": "^10.0.0",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "nodemon": "^3.1.4"
  }
}
```

Then install:
```bash
npm install
```

---

## PHASE 3C — Create the .gitignore files

**Why:** `.gitignore` tells Git which files to NOT upload to GitHub.
You NEVER want to upload `node_modules/` (massive) or `.env` (your secret keys).

**Mobile app** — create `OakleyCoach/.gitignore`:
```
node_modules/
.expo/
android/
ios/
.env
*.log
```

**Backend** — create `OakleyCoachBackend/.gitignore`:
```
node_modules/
.env
/tmp
*.log
dist/
```

---

## PHASE 3D — Create .env for Backend

**Why:** `.env` holds secret keys. It is NEVER committed to Git.
The `.env.example` is a template you commit so others know what keys are needed.

Create `OakleyCoachBackend/.env.example`:
```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/oakleycoach
JWT_SECRET=generate_with_node_command_below
JWT_REFRESH_SECRET=generate_different_one_below
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
OPENAI_API_KEY=sk-xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PRICE_PRO_MONTHLY=price_xxx
STRIPE_PRICE_PRO_YEARLY=price_xxx
FRONTEND_URL=*
```

Copy it to create your real `.env`:
```bash
cp .env.example .env
```

Generate your JWT secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```
Run this TWICE — paste the first result as `JWT_SECRET`, second as `JWT_REFRESH_SECRET`.

---

## YOUR STRUCTURE AFTER PHASE 3

```
OakleyCoach/
├── App.js
├── app.json              ← updated with permissions
├── package.json          ← all dependencies listed
├── android/              ← NEW — generated by expo prebuild
│   └── app/src/main/
│       ├── assets/       ← .ppn file goes here (Phase 5)
│       └── java/com/yourname/oakleycoach/
│           └── MainApplication.java
├── node_modules/
└── src/
    ├── screens/          ← still empty, files come in Phase 4
    ├── services/         ← still empty
    ├── constants/        ← still empty
    ├── context/
    ├── hooks/
    ├── navigation/
    ├── theme/
    └── utils/

OakleyCoachBackend/
├── package.json          ← all dependencies listed
├── .env                  ← your real secrets (never commit)
├── .env.example          ← template (safe to commit)
├── .gitignore
├── node_modules/
├── src/                  ← still empty, files come in Phase 4
│   ├── routes/
│   ├── services/
│   ├── middleware/
│   └── db/
└── scripts/              ← still empty
```

---

## Common Beginner Mistakes in Phase 3

❌ **Running expo prebuild before installing native packages** — always install first
❌ **Running expo start after prebuild** — must use expo run:android
❌ **Committing .env to Git** — your API keys get exposed, accounts get hacked
❌ **Not adding "type": "module" to backend package.json** — import/export will break
