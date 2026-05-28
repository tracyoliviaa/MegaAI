import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { env } from "@/server/config/env";
import { searchKnowledgeContext } from "@/server/knowledge/service";

const anthropic = env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }) : null;

export type CoachMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function createCoachReply(userId: string, messages: CoachMessage[]) {
  const latest = messages.at(-1)?.content ?? "";
  const context = await searchKnowledgeContext(userId, latest).catch(() => "");

  if (!anthropic) {
    return {
      text: context
        ? "I found related knowledge. Ask one narrow question and I will coach from it."
        : "Coach API is not configured yet. Add ANTHROPIC_API_KEY to enable live coaching."
    };
  }

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 150,
    system: [
      "You are Oakley Coach, a voice-first learning coach for smart glasses.",
      "Give concise responses. Prefer one sharp insight in 20 words or fewer.",
      "Every fourth meaningful interaction may quiz earlier concepts.",
      context ? `Knowledge context:\n${context}` : ""
    ]
      .filter(Boolean)
      .join("\n\n"),
    messages: messages.slice(-40).map((message) => ({
      role: message.role,
      content: message.content
    }))
  });

  const text = response.content
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join(" ")
    .trim();

  return { text: text || "Try asking that again in one sentence." };
}
