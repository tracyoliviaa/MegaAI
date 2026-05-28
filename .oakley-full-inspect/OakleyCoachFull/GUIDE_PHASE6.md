# Phase 6: Deploy Backend + Connect API Keys

> After this phase everything is live and connected.
> The app talks to your real backend on the internet.

---

## 6A — Get Your API Keys

You need 4 external accounts. Get them in this order:

### 1. Anthropic (Claude)
1. Go to **console.anthropic.com** → Sign up
2. Settings → API Keys → Create Key
3. Copy the key (starts with `sk-ant-`)
4. Paste into `src/services/claude.js` replacing `sk-ant-YOUR_KEY_HERE`

### 2. OpenAI (Whisper + Embeddings)
1. Go to **platform.openai.com** → Sign up
2. API Keys → Create new secret key
3. Copy the key (starts with `sk-`)
4. Paste into `src/services/whisper.js` replacing `sk-YOUR_KEY_HERE`
5. Also paste into `OakleyCoachBackend/.env` as `OPENAI_API_KEY`

### 3. Picovoice (Wake Word)
Already done in Phase 5 — AccessKey in `wakeWord.js`.

### 4. Stripe (Payments)
1. Go to **dashboard.stripe.com** → Create account
2. Developers → API Keys → copy `Secret key` (starts with `sk_test_`)
3. Create a Product:
   - Products → Add Product → "Oakley Coach Pro"
   - Add Price 1: Recurring, €9.00/month → Copy price ID (`price_xxx`)
   - Add Price 2: Recurring, €79.00/year → Copy price ID (`price_xxx`)
4. Paste into `OakleyCoachBackend/.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_xxx
   STRIPE_PRICE_PRO_MONTHLY=price_xxx
   STRIPE_PRICE_PRO_YEARLY=price_xxx
   ```

---

## 6B — Deploy to Railway

### Step 1 — Push backend to GitHub
```bash
cd OakleyCoachBackend
git init
git add .
git commit -m "initial backend"
```

Go to **github.com** → New Repository → Name: `oakley-coach-backend` → Create.

```bash
git remote add origin https://github.com/YOUR_USERNAME/oakley-coach-backend.git
git branch -M main
git push -u origin main
```

### Step 2 — Create Railway project
1. Go to **railway.app** → Sign up with GitHub
2. **New Project** → **Deploy from GitHub repo**
3. Select `oakley-coach-backend`
4. Click **Deploy Now**

### Step 3 — Add PostgreSQL database
1. In your Railway project → **+ New** → **Database** → **Add PostgreSQL**
2. Railway automatically adds `DATABASE_URL` to your environment

### Step 4 — Add environment variables
In Railway → your service → **Variables** tab → **+ New Variable**

Add each of these:
```
NODE_ENV=production
JWT_SECRET=<your generated 64-byte hex>
JWT_REFRESH_SECRET=<your different 64-byte hex>
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
OPENAI_API_KEY=sk-xxx
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_PRICE_PRO_MONTHLY=price_xxx
STRIPE_PRICE_PRO_YEARLY=price_xxx
FRONTEND_URL=*
```

Railway will restart your service automatically after each variable.

### Step 5 — Get your production URL
Railway → your service → **Settings** → **Generate Domain**

You get a URL like:
```
https://oakley-coach-backend-production.up.railway.app
```

Test it:
```bash
curl https://YOUR-URL.railway.app/health
# → {"status":"ok","ts":"..."}
```

### Step 6 — Update the mobile app URL
Open `src/services/api.js` and replace the placeholder:
```javascript
export const BASE_URL = __DEV__
  ? 'http://10.0.2.2:3000'
  : 'https://YOUR-URL.railway.app';   // ← paste your Railway URL here
```

---

## 6C — Set Up Stripe Webhook

### Local testing (while developing):
```bash
# Install Stripe CLI
# Windows: winget install Stripe.StripeCLI
# Mac: brew install stripe/stripe-cli/stripe

stripe login
stripe listen --forward-to localhost:3000/stripe/webhook
# Prints your local STRIPE_WEBHOOK_SECRET (whsec_xxx)
# Add this to your local .env
```

### Production webhook:
1. Stripe Dashboard → Developers → Webhooks → **Add endpoint**
2. URL: `https://YOUR-URL.railway.app/stripe/webhook`
3. Select events:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
4. Add endpoint → Copy signing secret
5. In Railway variables: add `STRIPE_WEBHOOK_SECRET=whsec_xxx`

---

## 6D — End-to-End Test

Run this checklist top to bottom:

```bash
# 1. Health check
curl https://YOUR-URL.railway.app/health
# Expected: {"status":"ok"}

# 2. Register a test user
curl -X POST https://YOUR-URL.railway.app/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test1234","name":"Test"}'
# Expected: {user: {...}, accessToken: "eyJ...", refreshToken: "uuid"}

# 3. Test login
curl -X POST https://YOUR-URL.railway.app/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test1234"}'
# Expected: same as register

# 4. Test protected route
curl https://YOUR-URL.railway.app/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
# Expected: {user: {id, email, name, plan: "free"}}
```

Then on your phone/emulator:
```bash
npx expo run:android
```

1. Register with your test email
2. You should land on the Coach screen
3. Press the "Hold to speak" button
4. Say something
5. You should hear a response

---

## YOUR COMPLETE STRUCTURE AFTER PHASE 6

```
OakleyCoach/                         ← Mobile App (runs on your phone)
├── App.js
├── android/                         ← Native Android code
│   └── app/src/main/
│       ├── assets/hey-coach_android.ppn
│       └── java/com/yourname/oakleycoach/
│           ├── BluetoothAudioModule.java
│           ├── BluetoothAudioPackage.java
│           └── MainApplication.java
└── src/
    ├── constants/prompts.js
    ├── context/AuthContext.js
    ├── navigation/AppNavigator.js
    ├── screens/
    │   ├── CoachScreen.js
    │   ├── KnowledgeScreen.js
    │   ├── PaywallScreen.js
    │   ├── LoginScreen.js
    │   ├── RegisterScreen.js
    │   └── SettingsScreen.js
    ├── services/
    │   ├── api.js         (BASE_URL → Railway URL)
    │   ├── billing.js
    │   ├── claude.js      (CLAUDE_API_KEY set)
    │   ├── storage.js
    │   ├── tts.js
    │   ├── whisper.js     (OPENAI_API_KEY set)
    │   └── wakeWord.js    (ACCESS_KEY set)
    └── theme/colors.js

OakleyCoachBackend/                  ← Backend (runs on Railway)
├── .env                             ← all secrets (never commit)
├── railway.toml
├── src/
│   ├── index.js
│   ├── db/index.js
│   ├── middleware/auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── stripe.js
│   │   └── knowledge.js
│   └── services/
│       ├── auth.js
│       ├── stripe.js
│       └── knowledge.js
└── scripts/
    ├── migrate.js
    ├── migrate-stripe.js
    └── migrate-knowledge.js
```

---

## Common Mistakes in Phase 6

❌ **Using sk_live_ keys while testing** — always use sk_test_ keys first
❌ **Not waiting for Railway to finish deploying** — check the deployment logs
❌ **Forgetting to redeploy after adding env vars** — Railway does this automatically
❌ **Testing on emulator with wrong BASE_URL** — emulator uses 10.0.2.2, not localhost
