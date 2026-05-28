# Quick Reference Card — Oakley Coach

## Most Used Commands

```bash
# Mobile app — start development
cd OakleyCoach
npx expo run:android          # ALWAYS use this, not expo start

# Backend — start development
cd OakleyCoachBackend
npm run dev

# Backend — run migrations
npm run db:migrate
npm run db:migrate:stripe
npm run db:migrate:knowledge

# Stripe webhook local testing
stripe listen --forward-to localhost:3000/stripe/webhook

# Deploy backend
git add . && git commit -m "update" && git push
# Railway auto-deploys on push
```

---

## File → What it does

| File | What it does |
|------|-------------|
| `App.js` | Entry point. Wraps everything in AuthProvider |
| `src/context/AuthContext.js` | Stores logged-in user globally |
| `src/navigation/AppNavigator.js` | Shows Login OR main tabs based on auth state |
| `src/constants/prompts.js` | The coach's personality and rules |
| `src/theme/colors.js` | All colors in one place |
| `src/services/api.js` | All backend API calls + token management |
| `src/services/claude.js` | Sends conversation to Claude AI |
| `src/services/whisper.js` | Records audio + converts to text |
| `src/services/tts.js` | Speaks text through glasses |
| `src/services/wakeWord.js` | Listens for "Hey Coach" |
| `src/services/storage.js` | Saves/loads session from phone |
| `src/services/billing.js` | Stripe checkout and billing portal |

---

## API Keys — Where to Put Them

| Key | File |
|-----|------|
| Anthropic (Claude) | `src/services/claude.js` → `CLAUDE_API_KEY` |
| OpenAI (Whisper) | `src/services/whisper.js` → `OPENAI_API_KEY` |
| Picovoice | `src/services/wakeWord.js` → `ACCESS_KEY` |
| All backend keys | `OakleyCoachBackend/.env` |

---

## When Something Breaks

```
App won't build
  → Check: npx expo run:android (not expo start)
  → Check: Android emulator is running

"BluetoothAudio is undefined"  
  → You used expo start. Use expo run:android.

Wake word not triggering
  → Check .ppn file is in android/app/src/main/assets/
  → Check ACCESS_KEY in wakeWord.js

Audio plays through phone instead of glasses
  → In Android Bluetooth settings: enable "Phone audio" for Vanguard

Backend 500 error
  → Check Railway logs
  → Check all env vars are set in Railway dashboard

"Cannot find module"
  → Run npm install again

Login fails
  → Check BASE_URL in api.js points to Railway URL
  → Test with curl first to isolate backend vs app issue
```

---

## The Full Pipeline (What Happens When You Speak)

```
1. Porcupine hears "Hey Coach"
        ↓
2. Porcupine stops (releases microphone)
        ↓
3. expo-av starts recording (grabs microphone)
        ↓
4. 8 seconds pass (or manual button release)
        ↓
5. expo-av stops recording → .m4a file saved to phone
        ↓
6. Whisper API converts .m4a to text ("What is a React hook?")
        ↓
7. Backend searched for relevant knowledge base chunks
        ↓
8. Claude API receives: system prompt + knowledge context + conversation history
        ↓
9. Claude responds: "Functions that let you use state inside functional components."
        ↓
10. BT SCO channel activated → audio routed to glasses
        ↓
11. react-native-tts speaks the response through glasses speakers
        ↓
12. SCO channel released
        ↓
13. Porcupine starts listening again
        ↓
    (Back to step 1)
```
