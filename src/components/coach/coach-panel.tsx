"use client";

import { useState, type FormEvent } from "react";
import { Mic, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export function CoachPanel() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Ask one concept. I will keep it short."
    }
  ]);
  const [isThinking, setThinking] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const content = String(form.get("prompt") ?? "").trim();
    if (!content) return;

    event.currentTarget.reset();
    const nextMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setThinking(true);

    const response = await fetch("/api/coach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: nextMessages })
    });

    const body = await response.json().catch(() => null);
    setMessages([
      ...nextMessages,
      {
        role: "assistant",
        content: response.ok ? body.text : body?.error ?? "Coach unavailable."
      }
    ]);
    setThinking(false);
  }

  return (
    <section className="rounded-md border border-white/10 bg-slate-950/55 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-400">Coach session</p>
          <h1 className="mt-1 text-2xl font-semibold">Hands-free learning lab</h1>
        </div>
        <span className="flex items-center gap-2 rounded-md bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
          <span className="size-2 rounded-full bg-emerald-400" />
          Ready
        </span>
      </div>

      <div className="mt-6 h-[420px] overflow-y-auto rounded-md border border-white/10 bg-black/20 p-4">
        <div className="space-y-3">
          {messages.map((message, index) => (
            <div
              key={`${message.role}-${index}`}
              className={`rounded-md p-4 ${
                message.role === "assistant" ? "bg-indigo-500/14 text-indigo-50" : "bg-white/8 text-white"
              }`}
            >
              <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-wide text-slate-400">
                {message.role === "assistant" ? <Sparkles size={14} /> : <Mic size={14} />}
                {message.role === "assistant" ? "Coach" : "You"}
              </p>
              <p className="leading-7">{message.content}</p>
            </div>
          ))}
          {isThinking ? <p className="text-sm text-slate-400">Thinking...</p> : null}
        </div>
      </div>

      <form className="mt-4 flex gap-3" onSubmit={onSubmit}>
        <Input name="prompt" placeholder="Ask for a concise explanation or quiz..." />
        <Button className="shrink-0">
          <Send size={17} />
          Send
        </Button>
      </form>
    </section>
  );
}
