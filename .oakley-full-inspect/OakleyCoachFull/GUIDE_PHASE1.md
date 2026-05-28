# Oakley Coach — Complete Rebuild Guide
## Phase 1: Prerequisites & Environment Setup

> Read this entire phase before running a single command.
> Every step here exists for a reason. Skipping one breaks everything downstream.

---

## WHY YOU HAD NO `src` FOLDER

This is the most common beginner confusion. Here is what happened:

When you run `npx create-expo-app`, Expo creates a project with this structure:
```
MyApp/
├── App.js         ← entry point at ROOT level
├── app.json
├── package.json
└── node_modules/
```

There is NO `src` folder by default. The `src` folder is a professional convention
you create yourself to organize your code. Without it, all your files would be
dumped in the root — which becomes unmanageable.

The fix: YOU create `src/` and all its subfolders manually.
That is what this guide does from the start.

---

## PHASE 1A — Install Prerequisites (Do Once)

### Step 1 — Install Node.js

**Why:** Node.js runs JavaScript on your computer. npm (Node Package Manager)
comes with it and installs all your libraries.

Go to: https://nodejs.org → Download the LTS version (not Current).

Verify it works:
```bash
node --version
# Should print: v20.x.x or higher

npm --version
# Should print: 10.x.x or higher
```

---

### Step 2 — Install Android Studio

**Why:** Android Studio contains the Android SDK and emulator.
React Native needs this to compile your app into an Android APK.

1. Download from: https://developer.android.com/studio
2. Install with default settings
3. On first launch: accept all SDK licenses, install Android SDK

After install, add these to your system PATH.

**On Windows** — add to Environment Variables → System Variables → Path:
```
C:\Users\YOUR_NAME\AppData\Local\Android\Sdk\platform-tools
C:\Users\YOUR_NAME\AppData\Local\Android\Sdk\emulator
```

**On Mac/Linux** — add to `~/.zshrc` or `~/.bashrc`:
```bash
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/emulator
```

Verify:
```bash
adb --version
# Should print: Android Debug Bridge version 1.x.x
```

---

### Step 3 — Create an Android Virtual Device (Emulator)

**Why:** You need a virtual Android phone to test on if you don't have a physical device.

In Android Studio:
1. Open Android Studio → More Actions → Virtual Device Manager
2. Click **Create Device**
3. Choose **Pixel 7** → Next
4. Download **API Level 33** (Android 13) → Next → Finish
5. Press ▶ to start the emulator — wait until you see the lock screen

---

### Step 4 — Install Expo CLI

**Why:** Expo is the toolchain that manages React Native builds.

```bash
npm install -g expo-cli
```

Verify:
```bash
expo --version
# Should print: 6.x.x or higher
```

---

### Step 5 — Install Git

**Why:** You need Git to version control your code and deploy to Railway.

Download from: https://git-scm.com
During install, select "Git from the command line and also from 3rd-party software"

Verify:
```bash
git --version
# Should print: git version 2.x.x
```

---

### Step 6 — Install VS Code

**Why:** Your code editor. VS Code has the best React Native support.

Download from: https://code.visualstudio.com

Recommended extensions to install inside VS Code:
- **ES7+ React/Redux/React-Native snippets** (dsznajder)
- **Prettier** (esbenp)
- **ESLint** (microsoft)
- **GitLens** (gitkraken)

---

## PHASE 1B — Verify Everything Works

Run all of these. Every single one must succeed before continuing.

```bash
node --version          # v20+
npm --version           # 10+
expo --version          # 6+
git --version           # 2+
adb devices             # List of devices (emulator if running)
```

If any of these fail → fix it before moving on. Do not continue with broken tools.

---

## Common Beginner Mistakes in Phase 1

❌ **Installing Current Node.js instead of LTS** — Current has bugs, always use LTS
❌ **Forgetting to add Android SDK to PATH** — `adb` command will not work
❌ **Not starting the emulator before running the app** — build will fail
❌ **Installing Expo Go instead of Expo CLI** — Expo Go is the phone app, not the build tool
