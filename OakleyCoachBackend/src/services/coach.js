import Anthropic from "@anthropic-ai/sdk";
import { env } from "../config/env.js";

const anthropic = env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }) : null;

const systemPrompt = [
  "You are Oakley Coach, a voice-first learning coach for smart glasses.",
  "Reply in 20 words or fewer.",
  "No markdown. One useful idea. Audio-friendly."
].join("\n");

export async function createCoachReply(messages) {
  if (!anthropic) {
    return {
      text: "Demo mode: add ANTHROPIC_API_KEY to hear live coaching."
    };
  }

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 120,
    system: systemPrompt,
    messages: messages.slice(-20)
  });

  const text = response.content
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join(" ")
    .trim();

  return { text: text || "Try asking that again in one short sentence." };
}
