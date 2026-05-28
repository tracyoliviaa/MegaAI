import AsyncStorage from "@react-native-async-storage/async-storage";

const sessionKey = "oakley_coach_session";

export async function saveSession(session) {
  await AsyncStorage.setItem(sessionKey, JSON.stringify(session));
}

export async function loadSession() {
  const raw = await AsyncStorage.getItem(sessionKey);
  return raw ? JSON.parse(raw) : null;
}

export async function clearSession() {
  await AsyncStorage.removeItem(sessionKey);
}
