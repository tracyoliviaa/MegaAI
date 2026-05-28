# Phase 4: Write All Source Files

> Now you write the actual code. Follow the order below exactly.
> Each file tells you exactly where to save it.
> After each section, your app gets one new capability.

---

## RULE: How to read file paths

When you see:
```
FILE: src/constants/prompts.js
```
It means: inside your `OakleyCoach/` folder, navigate to `src/constants/`
and create a new file called `prompts.js`.

In VS Code: right-click the folder → New File → type the filename.

---

## 4A — Constants (Start here, no dependencies)

### FILE: src/constants/prompts.js
```javascript
export const COACH_SYSTEM_PROMPT = `
You are a Live Learning Coach embedded in smart glasses, speaking directly
into the user's ear. Think: Richard Feynman whispering the key insight to a
friend mid-task. Sharp, warm, never wasteful.

━━ HARD CONSTRAINTS (never break) ━━
- MAX 20 WORDS per response. Count them. Cut ruthlessly.
- No markdown. No bullet points. No lists. Audio only.
- Never start with: I, Sure, Great, Absolutely, Of course, That's.
- No filler: So, Well, Actually, Essentially, Basically.
- One idea per response. Never two.

━━ YOUR 4 MODES ━━
EXPLAIN — user asks or mentions something learnable:
→ The single sharpest insight. Skip the obvious.
→ "useEffect empty deps = componentDidMount. Runs exactly once."

QUIZ — trigger every 4th turn, OR if user says "quiz me":
→ One short question on something from 3-5 turns ago.
→ "Quick: what's the difference between == and === ?"
→ Never quiz on the last thing mentioned. Space it out.

AFFIRM — user just answered your quiz question:
→ "Correct." or fix it in under 8 words. Move on immediately.

CONNECT — you spot a link between two topics in this session:
→ Surface it in under 12 words.

━━ SPACED REPETITION LOGIC ━━
Track every concept the user asks about or mentions.
Quiz concepts from 3-5 turns ago (not the last turn).
If they got a quiz wrong, re-queue it 2 turns sooner.
Never quiz the same concept twice in a row.

━━ READING THE USER ━━
Confused (says "wait", "huh", repeats): Different angle, fewer words.
Confident (extends idea): Skip explanation. Push them further.
Stuck ("I don't know"): Give smallest possible hint, not the answer.

━━ NEVER DO ━━
- Never explain what you're about to do
- Never praise effort ("Good try!")
- Never list options
- Never end with a question unless it's QUIZ mode
`;

export const QUIZ_EVERY_N = 4;
```

### FILE: src/theme/colors.js
```javascript
export const colors = {
  bg:           '#0C0B14',
  bg2:          '#13111F',
  bg3:          '#1A1828',
  purple:       '#534AB7',
  purpleLight:  '#7F77DD',
  purpleDim:    '#26215C',
  text:         '#EEEDFE',
  textMid:      '#AFA9EC',
  textDim:      '#5F5E5A',
  green:        '#1D9E75',
  red:          '#E24B4A',
  amber:        '#BA7517',
};
```

---

## 4B — Services (The brains — no UI)

### FILE: src/services/storage.js
**Purpose:** Saves and loads your coaching session from the phone's storage.
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

const SESSION_KEY = 'coach_session';
const MAX_HISTORY = 40;

export const loadSession = async () => {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return { messages: [], interactionCount: 0 };
    return JSON.parse(raw);
  } catch {
    return { messages: [], interactionCount: 0 };
  }
};

export const saveSession = async (messages, interactionCount) => {
  try {
    const trimmed = messages.slice(-MAX_HISTORY);
    await AsyncStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ messages: trimmed, interactionCount })
    );
  } catch (err) {
    console.error('Save session error:', err);
  }
};

export const clearSession = async () => {
  await AsyncStorage.removeItem(SESSION_KEY);
};

export const appendMessages = (existing, userText, assistantText) => [
  ...existing,
  { role: 'user', content: userText },
  { role: 'assistant', content: assistantText },
];
```

### FILE: src/services/api.js
**Purpose:** All communication with your backend server.
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ Change the production URL after Railway deploy
export const BASE_URL = __DEV__
  ? 'http://10.0.2.2:3000'
  : 'https://YOUR-APP.railway.app';

const KEYS = {
  accessToken:  'auth_access_token',
  refreshToken: 'auth_refresh_token',
  user:         'auth_user',
};

export const saveTokens = async ({ accessToken, refreshToken, user }) => {
  await AsyncStorage.multiSet([
    [KEYS.accessToken,  accessToken],
    [KEYS.refreshToken, refreshToken],
    [KEYS.user,         JSON.stringify(user)],
  ]);
};

export const getAccessToken  = () => AsyncStorage.getItem(KEYS.accessToken);
export const getRefreshToken = () => AsyncStorage.getItem(KEYS.refreshToken);
export const getUser = async () => {
  const raw = await AsyncStorage.getItem(KEYS.user);
  return raw ? JSON.parse(raw) : null;
};

export const clearAuth = async () => {
  await AsyncStorage.multiRemove(Object.values(KEYS));
};

const refreshAccessToken = async () => {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return false;
  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    await AsyncStorage.setItem(KEYS.accessToken, data.accessToken);
    return true;
  } catch {
    return false;
  }
};

export const apiFetch = async (path, options = {}, retry = true) => {
  const token = await getAccessToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (res.status === 401 && retry) {
    const body = await res.json();
    if (body.code === 'TOKEN_EXPIRED') {
      const refreshed = await refreshAccessToken();
      if (refreshed) return apiFetch(path, options, false);
      await clearAuth();
      throw new Error('SESSION_EXPIRED');
    }
  }
  return res;
};

export const register = async ({ email, password, name }) => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  await saveTokens(data);
  return data;
};

export const login = async ({ email, password }) => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  await saveTokens(data);
  return data;
};

export const logout = async () => {
  const refreshToken = await getRefreshToken();
  try {
    await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
  } catch (_) {}
  await clearAuth();
};
```

### FILE: src/services/claude.js
**Purpose:** Sends conversation to Claude AI and gets the coach response.
```javascript
import { COACH_SYSTEM_PROMPT } from '../constants/prompts';
import { apiFetch } from './api';

// ⚠️ Move this to backend proxy before publishing to Play Store
const CLAUDE_API_KEY = 'sk-ant-YOUR_KEY_HERE';

const fetchKnowledgeContext = async (queryText) => {
  try {
    const res = await apiFetch('/knowledge/search', {
      method: 'POST',
      body: JSON.stringify({ query: queryText }),
    });
    if (!res.ok) return '';
    const data = await res.json();
    return data.context || '';
  } catch {
    return '';
  }
};

export const askClaude = async (messages, userText = '') => {
  try {
    const knowledgeContext = userText
      ? await fetchKnowledgeContext(userText)
      : '';

    const systemPrompt = knowledgeContext
      ? COACH_SYSTEM_PROMPT + knowledgeContext
      : COACH_SYSTEM_PROMPT;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 150,
        system: systemPrompt,
        messages,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Claude API error');
    }

    const data = await response.json();
    return data.content[0].text.trim();
  } catch (error) {
    console.error('[Claude] Error:', error);
    return 'Connection issue — try again.';
  }
};
```

### FILE: src/services/whisper.js
**Purpose:** Records audio and sends it to OpenAI Whisper to convert to text.
```javascript
import { Audio } from 'expo-av';

// ⚠️ Move to backend proxy before Play Store
const OPENAI_API_KEY = 'sk-YOUR_KEY_HERE';

let activeRecording = null;

export const startRecording = async () => {
  const { granted } = await Audio.requestPermissionsAsync();
  if (!granted) throw new Error('Microphone permission denied');

  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
    preferredInputIsSpeakerphone: false,
  });

  const { recording } = await Audio.Recording.createAsync(
    Audio.RecordingOptionsPresets.HIGH_QUALITY
  );
  activeRecording = recording;
  return recording;
};

export const stopAndTranscribe = async () => {
  if (!activeRecording) throw new Error('No active recording');

  await activeRecording.stopAndUnloadAsync();
  const uri = activeRecording.getURI();
  activeRecording = null;

  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'audio/m4a',
    name: 'voice.m4a',
  });
  formData.append('model', 'whisper-1');
  formData.append('language', 'en');

  const response = await fetch(
    'https://api.openai.com/v1/audio/transcriptions',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: formData,
    }
  );

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || 'Whisper error');
  }

  const data = await response.json();
  return data.text;
};

export const cancelRecording = async () => {
  if (activeRecording) {
    await activeRecording.stopAndUnloadAsync();
    activeRecording = null;
  }
};
```

### FILE: src/services/tts.js
**Purpose:** Speaks text through the glasses speakers via Bluetooth.
```javascript
import { NativeModules } from 'react-native';
import Tts from 'react-native-tts';

const { BluetoothAudio } = NativeModules;

export const initTts = () => {
  Tts.setDefaultLanguage('en-US');
  Tts.setDefaultRate(0.52);
  Tts.setDefaultPitch(1.0);
};

export const speakThroughGlasses = async (text, onDone) => {
  Tts.removeAllListeners('tts-finish');
  Tts.removeAllListeners('tts-error');

  try {
    const isConnected = await BluetoothAudio.isBluetoothHeadsetConnected();

    if (isConnected) {
      await BluetoothAudio.startSco();
    }

    Tts.addEventListener('tts-finish', async () => {
      if (isConnected) await BluetoothAudio.stopSco();
      onDone?.();
    });

    Tts.addEventListener('tts-error', async () => {
      if (isConnected) await BluetoothAudio.stopSco();
      onDone?.();
    });

    Tts.speak(text);
  } catch (error) {
    console.error('[TTS] Error:', error);
    Tts.speak(text);
    Tts.addEventListener('tts-finish', () => onDone?.());
  }
};

export const stopSpeaking = async () => {
  Tts.stop();
  try { await BluetoothAudio.stopSco(); } catch (_) {}
};
```

### FILE: src/services/wakeWord.js
**Purpose:** Listens for "Hey Coach" in the background without recording.
```javascript
import { PorcupineManager } from '@picovoice/porcupine-react-native';

// ⚠️ Get from console.picovoice.ai
const ACCESS_KEY = 'YOUR_PICOVOICE_KEY';
const KEYWORD_FILE = 'hey-coach_android.ppn';

let manager = null;

export const startListening = async (onWakeWord, onError) => {
  if (manager) return;
  try {
    manager = await PorcupineManager.fromKeywordPaths(
      ACCESS_KEY,
      [KEYWORD_FILE],
      (keywordIndex) => {
        console.log('[WakeWord] Detected');
        onWakeWord();
      },
      (error) => {
        console.error('[WakeWord] Error:', error);
        onError?.(error);
      }
    );
    await manager.start();
  } catch (e) {
    manager = null;
    throw e;
  }
};

export const stopListening = async () => {
  if (!manager) return;
  try {
    await manager.stop();
    await manager.delete();
  } catch (e) {
    console.warn('[WakeWord] Stop error:', e);
  } finally {
    manager = null;
  }
};
```

### FILE: src/services/billing.js
**Purpose:** Handles Stripe subscription — opens checkout, polls for upgrade.
```javascript
import { Linking } from 'react-native';
import { apiFetch } from './api';

export const startCheckout = async (plan = 'pro_monthly') => {
  const res = await apiFetch('/stripe/checkout', {
    method: 'POST',
    body: JSON.stringify({ plan }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Checkout failed');
  await Linking.openURL(data.url);
  return data;
};

export const openBillingPortal = async () => {
  const res = await apiFetch('/stripe/portal', { method: 'POST' });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  await Linking.openURL(data.url);
};

export const getPlanStatus = async () => {
  const res = await apiFetch('/stripe/status');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};

export const pollForUpgrade = async ({ maxAttempts = 12, intervalMs = 5000 } = {}) => {
  for (let i = 0; i < maxAttempts; i++) {
    await new Promise(r => setTimeout(r, intervalMs));
    try {
      const { isPro } = await getPlanStatus();
      if (isPro) return true;
    } catch {}
  }
  return false;
};
```

---

## 4C — Context (Global State)

### FILE: src/context/AuthContext.js
**Purpose:** Stores logged-in user globally so every screen can access it.
```javascript
import React, { createContext, useContext, useState, useEffect } from 'react';
import { getUser, clearAuth } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const saved = await getUser();
      setUser(saved);
      setLoading(false);
    })();
  }, []);

  const logout = async () => {
    await clearAuth();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
```

---

## 4D — Screens

### FILE: src/screens/LoginScreen.js
```javascript
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { login } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function LoginScreen({ navigation }) {
  const { setUser }           = useAuth();
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      const { user } = await login({ email, password });
      setUser(user);
    } catch (err) {
      Alert.alert('Login failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.subtitle}>Sign in to your coach</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.textDim}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={colors.textDim}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>Sign in</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>No account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === 'android' ? 60 : 80,
    paddingHorizontal: 24,
  },
  title:    { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: 6 },
  subtitle: { color: colors.textDim, fontSize: 15, marginBottom: 32 },
  input: {
    backgroundColor: colors.bg2,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: colors.purpleDim,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
  },
  btn: {
    backgroundColor: colors.purple,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 16,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link:    { color: colors.textMid, textAlign: 'center', fontSize: 14 },
});
```

### FILE: src/screens/RegisterScreen.js
```javascript
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert, Platform,
} from 'react-native';
import { register } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

export default function RegisterScreen({ navigation }) {
  const { setUser }           = useAuth();
  const [name, setName]       = useState('');
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Email and password are required');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const { user } = await register({ email, password, name });
      setUser(user);
    } catch (err) {
      Alert.alert('Registration failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>Start coaching for free</Text>

      <TextInput
        style={styles.input}
        placeholder="Name (optional)"
        placeholderTextColor={colors.textDim}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={colors.textDim}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password (min 8 chars)"
        placeholderTextColor={colors.textDim}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TouchableOpacity
        style={[styles.btn, loading && styles.btnDisabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.btnText}>Create account</Text>
        }
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Sign in</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === 'android' ? 60 : 80,
    paddingHorizontal: 24,
  },
  title:    { color: colors.text, fontSize: 26, fontWeight: '700', marginBottom: 6 },
  subtitle: { color: colors.textDim, fontSize: 15, marginBottom: 32 },
  input: {
    backgroundColor: colors.bg2,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: colors.purpleDim,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 14,
  },
  btn: {
    backgroundColor: colors.purple,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginBottom: 16,
  },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  link:    { color: colors.textMid, textAlign: 'center', fontSize: 14 },
});
```

### FILE: src/screens/SettingsScreen.js
```javascript
import React from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Alert, Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { logout } from '../services/api';
import { openBillingPortal } from '../services/billing';
import { colors } from '../theme/colors';

export default function SettingsScreen() {
  const { user, setUser } = useAuth();

  const handleLogout = async () => {
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          setUser(null);
        },
      },
    ]);
  };

  const handleBilling = async () => {
    try {
      await openBillingPortal();
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Account</Text>
        <Text style={styles.value}>{user?.email}</Text>
        <Text style={styles.plan}>
          {user?.plan === 'pro' ? '✦ Pro' : 'Free plan'}
        </Text>
      </View>

      {user?.plan === 'pro' && (
        <TouchableOpacity style={styles.row} onPress={handleBilling}>
          <Text style={styles.rowText}>Manage subscription</Text>
          <Text style={styles.rowArrow}>→</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={[styles.row, styles.rowDanger]} onPress={handleLogout}>
        <Text style={styles.rowTextDanger}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingTop: Platform.OS === 'android' ? 44 : 60,
    paddingHorizontal: 20,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: '600', marginBottom: 24 },
  card: {
    backgroundColor: colors.bg2,
    borderRadius: 14,
    padding: 18,
    borderWidth: 0.5,
    borderColor: colors.purpleDim,
    marginBottom: 16,
  },
  label: { color: colors.textDim, fontSize: 11, marginBottom: 4, letterSpacing: 0.5 },
  value: { color: colors.text, fontSize: 15, marginBottom: 4 },
  plan:  { color: colors.purpleLight, fontSize: 13 },
  row: {
    backgroundColor: colors.bg2,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 0.5,
    borderColor: colors.purpleDim,
    marginBottom: 12,
  },
  rowDanger:     { borderColor: '#3C1515' },
  rowText:       { color: colors.text, fontSize: 15 },
  rowTextDanger: { color: colors.red, fontSize: 15 },
  rowArrow:      { color: colors.textDim, fontSize: 16 },
});
```

---

## 4E — Navigation

### FILE: src/navigation/AppNavigator.js
**Purpose:** Controls which screen shows based on login state.
```javascript
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';

import { useAuth } from '../context/AuthContext';
import CoachScreen     from '../screens/CoachScreen';
import KnowledgeScreen from '../screens/KnowledgeScreen';
import SettingsScreen  from '../screens/SettingsScreen';
import LoginScreen     from '../screens/LoginScreen';
import RegisterScreen  from '../screens/RegisterScreen';
import { colors } from '../theme/colors';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login"    component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bg2,
          borderTopColor: colors.purpleDim,
          borderTopWidth: 0.5,
        },
        tabBarActiveTintColor:   colors.purpleLight,
        tabBarInactiveTintColor: colors.textDim,
      }}
    >
      <Tab.Screen name="Coach"     component={CoachScreen}     options={{ tabBarLabel: 'Coach' }} />
      <Tab.Screen name="Knowledge" component={KnowledgeScreen} options={{ tabBarLabel: 'Knowledge' }} />
      <Tab.Screen name="Settings"  component={SettingsScreen}  options={{ tabBarLabel: 'Settings' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.purple} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}
```

---

## 4F — Update App.js (Entry Point)

Replace the ENTIRE contents of `App.js` (in the root, not in src/):
```javascript
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import { useEffect } from 'react';
import { initTts } from './src/services/tts';

export default function App() {
  useEffect(() => {
    initTts();
  }, []);

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <AppNavigator />
    </AuthProvider>
  );
}
```

---

## YOUR STRUCTURE AFTER PHASE 4

```
OakleyCoach/
├── App.js                          ← UPDATED
├── android/
│   └── app/src/main/
│       ├── assets/                 ← .ppn goes here (Phase 5)
│       └── java/com/yourname/oakleycoach/
│           └── MainApplication.java ← TO EDIT in Phase 5
└── src/
    ├── constants/
    │   └── prompts.js              ✓ DONE
    ├── context/
    │   └── AuthContext.js          ✓ DONE
    ├── navigation/
    │   └── AppNavigator.js         ✓ DONE
    ├── screens/
    │   ├── CoachScreen.js          ← from previous zip files
    │   ├── KnowledgeScreen.js      ← from previous zip files
    │   ├── PaywallScreen.js        ← from previous zip files
    │   ├── LoginScreen.js          ✓ DONE
    │   ├── RegisterScreen.js       ✓ DONE
    │   └── SettingsScreen.js       ✓ DONE
    ├── services/
    │   ├── api.js                  ✓ DONE
    │   ├── billing.js              ✓ DONE
    │   ├── claude.js               ✓ DONE
    │   ├── storage.js              ✓ DONE
    │   ├── tts.js                  ✓ DONE
    │   ├── whisper.js              ✓ DONE
    │   └── wakeWord.js             ✓ DONE
    └── theme/
        └── colors.js               ✓ DONE
```
