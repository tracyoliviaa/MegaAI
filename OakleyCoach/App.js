import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { colors } from "./src/theme/colors";
import { apiFetch, setAuthToken } from "./src/services/api";
import { loadSession, saveSession } from "./src/services/session";

const screens = {
  AUTH: "auth",
  COACH: "coach"
};

export default function App() {
  const [screen, setScreen] = useState(screens.AUTH);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("demo@example.com");
  const [password, setPassword] = useState("password123");
  const [name, setName] = useState("Demo Learner");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Ask one concept. I will keep it short." }
  ]);
  const [prompt, setPrompt] = useState("Explain vector search in one sentence.");

  const lastCoachText = useMemo(() => {
    return [...messages].reverse().find((message) => message.role === "assistant")?.content;
  }, [messages]);

  useEffect(() => {
    async function boot() {
      const session = await loadSession();
      if (session?.accessToken) {
        setAuthToken(session.accessToken);
        setScreen(screens.COACH);
      }
      setIsLoading(false);
    }

    boot();
  }, []);

  async function submitAuth() {
    setIsBusy(true);
    try {
      const body = authMode === "register" ? { email, password, name } : { email, password };
      const response = await apiFetch(`/auth/${authMode === "register" ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify(body)
      });

      setAuthToken(response.accessToken);
      await saveSession({ accessToken: response.accessToken, user: response.user });
      setScreen(screens.COACH);
    } catch (error) {
      Alert.alert("Sign in failed", error.message);
    } finally {
      setIsBusy(false);
    }
  }

  async function askCoach() {
    const content = prompt.trim();
    if (!content) return;

    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setPrompt("");
    setIsBusy(true);

    try {
      const response = await apiFetch("/coach", {
        method: "POST",
        body: JSON.stringify({ messages: nextMessages })
      });
      setMessages([...nextMessages, { role: "assistant", content: response.text }]);
    } catch (error) {
      setMessages([...nextMessages, { role: "assistant", content: error.message }]);
    } finally {
      setIsBusy(false);
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator color={colors.purpleLight} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      {screen === screens.AUTH ? (
        <View style={styles.authCard}>
          <Text style={styles.kicker}>Oakley Coach</Text>
          <Text style={styles.title}>{authMode === "register" ? "Create account" : "Welcome back"}</Text>
          <Text style={styles.subtitle}>This starter works in demo mode. Add API keys later for live AI.</Text>

          {authMode === "register" ? (
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.textDim} />
          ) : null}
          <TextInput
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textDim}
          />
          <TextInput
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            placeholderTextColor={colors.textDim}
          />

          <Pressable disabled={isBusy} style={styles.primaryButton} onPress={submitAuth}>
            <Text style={styles.primaryButtonText}>{isBusy ? "Working..." : authMode === "register" ? "Create account" : "Sign in"}</Text>
          </Pressable>
          <Pressable onPress={() => setAuthMode(authMode === "register" ? "login" : "register")}>
            <Text style={styles.linkText}>{authMode === "register" ? "Use existing account" : "Create a new account"}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.appLayout}>
          <View style={styles.header}>
            <View>
              <Text style={styles.kicker}>Live session</Text>
              <Text style={styles.title}>Coach</Text>
            </View>
            <View style={styles.statusPill}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Ready</Text>
            </View>
          </View>

          <View style={styles.replyCard}>
            <Text style={styles.kicker}>Last coach reply</Text>
            <Text style={styles.replyText}>{lastCoachText}</Text>
          </View>

          <ScrollView style={styles.messages} contentContainerStyle={styles.messagesInner}>
            {messages.map((message, index) => (
              <View key={`${message.role}-${index}`} style={message.role === "assistant" ? styles.assistantBubble : styles.userBubble}>
                <Text style={styles.bubbleLabel}>{message.role === "assistant" ? "Coach" : "You"}</Text>
                <Text style={styles.bubbleText}>{message.content}</Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.promptInput}
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Ask one concept..."
              placeholderTextColor={colors.textDim}
            />
            <Pressable disabled={isBusy} style={styles.sendButton} onPress={askCoach}>
              <Text style={styles.primaryButtonText}>{isBusy ? "..." : "Ask"}</Text>
            </Pressable>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.bg
  },
  authCard: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 14
  },
  appLayout: {
    flex: 1,
    padding: 18
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18
  },
  kicker: {
    color: colors.textMid,
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "700",
    marginTop: 4
  },
  subtitle: {
    color: colors.textMid,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8
  },
  input: {
    backgroundColor: colors.bg3,
    borderColor: colors.purpleDim,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.text,
    paddingHorizontal: 14,
    paddingVertical: 13
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderRadius: 12,
    paddingVertical: 15
  },
  primaryButtonText: {
    color: colors.text,
    fontWeight: "700"
  },
  linkText: {
    color: colors.purpleLight,
    fontWeight: "600",
    textAlign: "center"
  },
  statusPill: {
    alignItems: "center",
    backgroundColor: colors.greenDim,
    borderRadius: 999,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  statusDot: {
    backgroundColor: colors.green,
    borderRadius: 999,
    height: 8,
    width: 8
  },
  statusText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: "700"
  },
  replyCard: {
    backgroundColor: colors.bg2,
    borderColor: colors.purpleDim,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    padding: 16
  },
  replyText: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 25,
    marginTop: 8
  },
  messages: {
    flex: 1
  },
  messagesInner: {
    gap: 10,
    paddingBottom: 16
  },
  assistantBubble: {
    backgroundColor: colors.bg3,
    borderRadius: 14,
    padding: 14
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: colors.purpleDim,
    borderRadius: 14,
    maxWidth: "88%",
    padding: 14
  },
  bubbleLabel: {
    color: colors.textMid,
    fontSize: 12,
    marginBottom: 6
  },
  bubbleText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22
  },
  inputRow: {
    flexDirection: "row",
    gap: 10
  },
  promptInput: {
    backgroundColor: colors.bg3,
    borderColor: colors.purpleDim,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.text,
    flex: 1,
    paddingHorizontal: 14
  },
  sendButton: {
    alignItems: "center",
    backgroundColor: colors.purple,
    borderRadius: 12,
    justifyContent: "center",
    paddingHorizontal: 18
  }
});
