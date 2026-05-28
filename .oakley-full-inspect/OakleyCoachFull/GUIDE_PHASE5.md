# Phase 5: Native Android Bridge + Backend + First Build

---

## 5A — Bluetooth Audio Native Bridge

**Why this exists:** React Native's JavaScript cannot directly control Android's
Bluetooth audio routing. You need to write a small Java file that bridges
JavaScript to Android's AudioManager.

### FILE: android/app/src/main/java/com/yourname/oakleycoach/BluetoothAudioModule.java

⚠️ Replace `com.yourname.oakleycoach` with YOUR actual package name.
Find it at the top of `MainApplication.java`.

```java
package com.yourname.oakleycoach;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothProfile;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioManager;
import android.util.Log;
import com.facebook.react.bridge.*;

public class BluetoothAudioModule extends ReactContextBaseJavaModule {
    private static final String TAG = "BluetoothAudio";
    private final AudioManager audioManager;
    private final ReactApplicationContext reactContext;
    private BroadcastReceiver scoReceiver;

    BluetoothAudioModule(ReactApplicationContext context) {
        super(context);
        this.reactContext = context;
        this.audioManager = (AudioManager) context.getSystemService(Context.AUDIO_SERVICE);
    }

    @Override public String getName() { return "BluetoothAudio"; }

    @ReactMethod
    public void startSco(final Promise promise) {
        try {
            audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
            scoReceiver = new BroadcastReceiver() {
                @Override
                public void onReceive(Context context, Intent intent) {
                    int state = intent.getIntExtra(AudioManager.EXTRA_SCO_AUDIO_STATE, -1);
                    if (state == AudioManager.SCO_AUDIO_STATE_CONNECTED) {
                        audioManager.setBluetoothScoOn(true);
                        promise.resolve("connected");
                        try { reactContext.unregisterReceiver(scoReceiver); } catch (Exception ignored) {}
                    }
                }
            };
            reactContext.registerReceiver(scoReceiver,
                new IntentFilter(AudioManager.ACTION_SCO_AUDIO_STATE_UPDATED));
            audioManager.startBluetoothSco();
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                try { reactContext.unregisterReceiver(scoReceiver); } catch (Exception ignored) {}
                promise.resolve("timeout");
            }, 3000);
        } catch (Exception e) {
            promise.reject("SCO_ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void stopSco(Promise promise) {
        try {
            audioManager.setBluetoothScoOn(false);
            audioManager.stopBluetoothSco();
            audioManager.setMode(AudioManager.MODE_NORMAL);
            promise.resolve("stopped");
        } catch (Exception e) {
            promise.reject("SCO_STOP_ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void isBluetoothHeadsetConnected(Promise promise) {
        try {
            BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
            if (adapter == null || !adapter.isEnabled()) { promise.resolve(false); return; }
            boolean connected = adapter.getProfileConnectionState(BluetoothProfile.HEADSET)
                == BluetoothProfile.STATE_CONNECTED;
            promise.resolve(connected);
        } catch (Exception e) { promise.resolve(false); }
    }
}
```

### FILE: android/app/src/main/java/com/yourname/oakleycoach/BluetoothAudioPackage.java

```java
package com.yourname.oakleycoach;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class BluetoothAudioPackage implements ReactPackage {
    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
        List<NativeModule> modules = new ArrayList<>();
        modules.add(new BluetoothAudioModule(reactContext));
        return modules;
    }
    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return Collections.emptyList();
    }
}
```

### EDIT: android/app/src/main/java/com/yourname/oakleycoach/MainApplication.java

Find the `getPackages()` method and add ONE line:

```java
@Override
protected List<ReactPackage> getPackages() {
  List<ReactPackage> packages = new PackageList(this).getPackages();
  packages.add(new BluetoothAudioPackage());  // ← ADD THIS LINE
  return packages;
}
```

### EDIT: android/app/src/main/AndroidManifest.xml

Find the `<manifest>` tag and add these lines BEFORE `<application>`:

```xml
<uses-permission android:name="android.permission.BLUETOOTH" />
<uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

---

## 5B — Picovoice Wake Word File

1. Go to **console.picovoice.ai** → Create free account
2. Copy your **AccessKey** (top of dashboard)
3. Paste it in `src/services/wakeWord.js` replacing `YOUR_PICOVOICE_KEY`
4. Click **Wake Word** → **Train a custom keyword**
5. Type: `Hey Coach` → Select **Android** → Download `.ppn` file
6. Copy the downloaded file into:
   ```
   android/app/src/main/assets/hey-coach_android.ppn
   ```
   Create the `assets` folder if it doesn't exist.

---

## 5C — Backend Files

### FILE: OakleyCoachBackend/src/db/index.js
```javascript
import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10,
});

export const query = async (text, params) => {
  const res = await pool.query(text, params);
  return res;
};

export const getClient = () => pool.connect();
export default pool;
```

### FILE: OakleyCoachBackend/src/middleware/auth.js
```javascript
import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';

export const requireAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    const token = header.slice(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const result = await query('SELECT id, email, name, plan FROM users WHERE id = $1', [payload.userId]);
    if (!result.rows[0]) return res.status(401).json({ error: 'User not found' });
    req.user = result.rows[0];
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
};

export const requirePro = (req, res, next) => {
  if (req.user?.plan !== 'pro') {
    return res.status(403).json({ error: 'Pro plan required', code: 'UPGRADE_REQUIRED' });
  }
  next();
};
```

### FILE: OakleyCoachBackend/src/services/auth.js
```javascript
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query } from '../db/index.js';

const SALT_ROUNDS = 12;

const generateTokens = async (userId) => {
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
  const refreshToken = uuidv4();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  await query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)', [userId, refreshToken, expiresAt]);
  return { accessToken, refreshToken };
};

export const register = async ({ email, password, name }) => {
  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase().trim()]);
  if (existing.rows.length > 0) throw new Error('EMAIL_TAKEN');
  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const result = await query(
    'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name, plan',
    [email.toLowerCase().trim(), hashed, name?.trim() || null]
  );
  const user = result.rows[0];
  const tokens = await generateTokens(user.id);
  return { user, ...tokens };
};

export const login = async ({ email, password }) => {
  const result = await query('SELECT id, email, name, plan, password FROM users WHERE email = $1', [email.toLowerCase().trim()]);
  if (!result.rows[0]) throw new Error('INVALID_CREDENTIALS');
  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error('INVALID_CREDENTIALS');
  const tokens = await generateTokens(user.id);
  const { password: _, ...safeUser } = user;
  return { user: safeUser, ...tokens };
};

export const refreshAccessToken = async (refreshToken) => {
  const result = await query(
    'SELECT rt.user_id, rt.expires_at, u.email, u.name, u.plan FROM refresh_tokens rt JOIN users u ON u.id = rt.user_id WHERE rt.token = $1',
    [refreshToken]
  );
  if (!result.rows[0]) throw new Error('INVALID_REFRESH_TOKEN');
  const row = result.rows[0];
  if (new Date(row.expires_at) < new Date()) {
    await query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
    throw new Error('REFRESH_TOKEN_EXPIRED');
  }
  const accessToken = jwt.sign({ userId: row.user_id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
  return { accessToken, user: { id: row.user_id, email: row.email, name: row.name, plan: row.plan } };
};

export const logout = async (refreshToken) => {
  await query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
};
```

### FILE: OakleyCoachBackend/src/routes/auth.js
```javascript
import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import * as authService from '../services/auth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

const loginLimiter    = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: { error: 'Too many attempts' } });
const registerLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5,  message: { error: 'Too many registrations' } });

const registerSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(8),
  name:     z.string().min(1).max(100).optional(),
});

router.post('/register', registerLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Validation failed', details: parsed.error.flatten().fieldErrors });
  try {
    const result = await authService.register(parsed.data);
    return res.status(201).json(result);
  } catch (err) {
    if (err.message === 'EMAIL_TAKEN') return res.status(409).json({ error: 'Email already registered' });
    return res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', loginLimiter, async (req, res) => {
  try {
    const result = await authService.login(req.body);
    return res.json(result);
  } catch (err) {
    if (err.message === 'INVALID_CREDENTIALS') return res.status(401).json({ error: 'Invalid email or password' });
    return res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: 'Refresh token required' });
  try {
    const result = await authService.refreshAccessToken(refreshToken);
    return res.json(result);
  } catch (err) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
});

router.post('/logout', async (req, res) => {
  if (req.body.refreshToken) await authService.logout(req.body.refreshToken);
  return res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

export default router;
```

### FILE: OakleyCoachBackend/src/index.js
```javascript
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes    from './routes/auth.js';
import stripeRoutes  from './routes/stripe.js';
import knowledgeRoutes from './routes/knowledge.js';

dotenv.config();

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));

// ⚠️ Stripe webhook MUST be before express.json() — needs raw body
app.use('/stripe', stripeRoutes);

app.use(express.json({ limit: '10kb' }));
app.use('/auth',      authRoutes);
app.use('/knowledge', knowledgeRoutes);

app.get('/health', (_, res) => res.json({ status: 'ok', ts: new Date() }));
app.use((_, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, _next) => {
  console.error('[Server] Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
```

### FILE: OakleyCoachBackend/scripts/migrate.js
```javascript
import { query } from '../src/db/index.js';

const migrations = [
  `CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT,
    plan TEXT NOT NULL DEFAULT 'free',
    stripe_customer_id TEXT UNIQUE,
    stripe_subscription_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`,
];

async function migrate() {
  console.log('Running migrations...');
  for (const sql of migrations) {
    try {
      await query(sql);
      console.log('✓', sql.slice(0, 50).replace(/\n/g, ' ').trim());
    } catch (err) {
      console.error('✗ Failed:', err.message);
      process.exit(1);
    }
  }
  console.log('Done.');
  process.exit(0);
}
migrate();
```

### FILE: OakleyCoachBackend/railway.toml
```toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "npm run db:migrate && npm start"
healthcheckPath = "/health"
healthcheckTimeout = 30
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 3
```

---

## 5D — First Build and Test

### Test the backend first:
```bash
cd OakleyCoachBackend

# Install PostgreSQL locally or use Railway (see Phase 6)
# For quick local test, skip DB and just check server starts:
npm run dev
# Should print: Backend running on port 3000
```

```bash
# In a new terminal:
curl http://localhost:3000/health
# Should return: {"status":"ok","ts":"..."}
```

### Test the mobile app:
```bash
cd OakleyCoach

# Make sure Android emulator is running in Android Studio
npx expo run:android
```

This takes 3-5 minutes the first time. You should see the login screen.

---

## CHECKLIST AFTER PHASE 5

- [ ] Both Java files created in the right package folder
- [ ] One line added to MainApplication.java
- [ ] Permissions added to AndroidManifest.xml
- [ ] Picovoice key added to wakeWord.js
- [ ] .ppn file in android/app/src/main/assets/
- [ ] Backend health check returns 200
- [ ] Mobile app builds and shows Login screen
