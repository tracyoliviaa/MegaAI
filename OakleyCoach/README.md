# Oakley Coach Mobile Starter

This is the Android/mobile starter for Oakley Coach. It is intentionally usable before API keys are added.

## What works now

- Login/register UI
- In-memory backend auth
- Coach chat screen
- Demo coach response when `ANTHROPIC_API_KEY` is missing
- Session token saved with AsyncStorage

## What comes next

- Add real PostgreSQL auth storage
- Add Whisper recording/transcription
- Add TTS playback
- Add Bluetooth SCO native bridge
- Add Picovoice wake word
- Add PDF knowledge processing

## Commands

```bash
npm install
npm run start
```

For Android native features later:

```bash
npm run android
```
