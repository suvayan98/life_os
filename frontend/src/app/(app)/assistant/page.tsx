"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, Paperclip, Send, Sparkles, Trash2 } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { chatWithGemini, getSavedGeminiKey, saveGeminiKey } from "@/lib/gemini-client";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

const SUGGESTED_PROMPTS = [
  "Plan my day.",
  "How much did I spend this month?",
  "Summarize my upcoming events.",
  "Create a reminder for tomorrow.",
];

export default function AssistantPage() {
  const { state, addAIMessage, clearAIMessages, addReminder, notify } = useLifeOS();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<{ name: string; type: string } | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [showKeyBox, setShowKeyBox] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const existing = getSavedGeminiKey();
    setHasKey(Boolean(existing));
    setKeyInput(existing);
  }, []);

  const handleSaveKey = () => {
    saveGeminiKey(keyInput);
    const saved = Boolean(keyInput.trim());
    setHasKey(saved);
    setShowKeyBox(false);
    notify(saved ? "Gemini key saved locally — LifeAI is now live." : "Gemini key cleared.");
  };

  const generateFallbackReply = (prompt: string): string => {
    const q = prompt.toLowerCase();
    const income = state.transactions.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
    const expenses = state.transactions.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);
    const openTasks = state.tasks.filter((t) => !t.completed);

    if (q.includes("spend") || q.includes("money") || q.includes("budget")) {
      return `This month you've spent ${formatCurrency(expenses, state.user.currency)} against ${formatCurrency(income, state.user.currency)} in income (net cashflow: ${formatCurrency(income - expenses, state.user.currency)}).`;
    }
    if (q.includes("event") || q.includes("upcoming") || q.includes("schedule")) {
      if (state.events.length === 0) {
        return "You have no upcoming events scheduled yet. Add one in Smart Planner or scan a ticket in SnapPlan.";
      }
      const lines = state.events
        .slice(0, 4)
        .map((e) => `• ${e.title} — ${e.date} (${e.endTime ? `${e.startTime}–${e.endTime}` : e.startTime})${e.location ? ` · ${e.location}` : ""}`)
        .join("\n");
      return `Here are your upcoming calendar events:\n${lines}`;
    }
    if (q.includes("reminder")) {
      addReminder({
        title: prompt.replace(/create a reminder for tomorrow/i, "").trim() || "Follow up on priority tasks",
        dueAt: "Tomorrow · 09:00",
        channel: "In-app",
      });
      return "Done — I added a reminder for tomorrow at 9:00 AM to your dashboard.";
    }
    if (q.includes("plan")) {
      if (openTasks.length === 0) {
        return "You have no open tasks right now. Add a task in Smart Planner to build your focus list.";
      }
      const top = openTasks
        .slice(0, 4)
        .map((t) => `• [${t.priority.toUpperCase()}] ${t.title}`)
        .join("\n");
      return `You have ${openTasks.length} open tasks. Here is a calm focus order for today:\n${top}`;
    }
    return `I'm synced with your ${openTasks.length} open tasks, ${state.events.length} calendar events, and ${state.habits.length} habits. Connect your Gemini API key (top-right) to enable full AI chat responses.`;
  };

  const handleSend = async (text?: string) => {
    const prompt = (text ?? input).trim();
    if (!prompt || loading) return;
    addAIMessage({
      role: "user",
      content: prompt,
      attachments: attachment ? [attachment] : undefined,
    });
    setInput("");
    setAttachment(null);
    setLoading(true);

    const context = {
      currency: state.user.currency,
      open_tasks: state.tasks.filter((t) => !t.completed).slice(0, 15).map((t) => ({
        title: t.title,
        priority: t.priority,
        dueDate: t.dueDate,
      })),
      upcoming_events: state.events.slice(0, 10).map((e) => ({
        title: e.title,
        date: e.date,
        time: e.endTime ? `${e.startTime}-${e.endTime}` : e.startTime,
        location: e.location,
      })),
      reminders: state.reminders.filter((r) => !r.completed).slice(0, 10).map((r) => ({
        title: r.title,
        dueAt: r.dueAt,
      })),
      habits: state.habits.map((h) => ({ name: h.name, streak: h.streak })),
      monthly_income: state.transactions.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0),
      monthly_expenses: state.transactions.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0),
    };

    const { reply, source, error } = await chatWithGemini(prompt, context);
    if (reply) {
      addAIMessage({ role: "assistant", content: reply });
    } else if (source === "gemini-direct" && error) {
      addAIMessage({ role: "assistant", content: `Could not reach Gemini: ${error}` });
    } else {
      addAIMessage({ role: "assistant", content: generateFallbackReply(prompt) });
    }

    setLoading(false);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8.5rem)] max-w-4xl flex-col gap-4 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">LifeAI Assistant</h2>
          <p className="text-xs text-muted-foreground">Ask anything across your tasks, schedule, money, and habits.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowKeyBox((v) => !v)}>
            <KeyRound className="h-3.5 w-3.5" />
            {hasKey ? "Gemini Key: Connected" : "Connect Gemini Key"}
          </Button>
          <Button variant="outline" size="sm" onClick={clearAIMessages}>
            <Trash2 className="h-3.5 w-3.5" /> Clear chat
          </Button>
        </div>
      </div>

      {showKeyBox && (
        <Card className="border-border bg-card p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">
                Your Gemini API Key (browser-local)
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Stored only in this browser&apos;s <code className="text-foreground">localStorage</code> — powers both LifeAI Assistant and SnapPlan.
              </p>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <Input
                type="password"
                placeholder="Paste GEMINI_API_KEY…"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                className="sm:w-64"
              />
              <Button size="sm" onClick={handleSaveKey}>
                Save
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Messages */}
      <Card className="flex-1 space-y-4 overflow-y-auto p-5">
        {state.aiMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-accent text-accent-foreground"
                  : "border border-border bg-background text-foreground"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-accent">
                  <Sparkles className="h-3 w-3" /> LifeAI
                </div>
              )}
              {msg.content}
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {msg.attachments.map((a) => (
                    <Badge key={a.name} variant="neutral">{a.name}</Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-border bg-background px-4 py-3 text-xs text-muted-foreground">
              Thinking…
            </div>
          </div>
        )}
      </Card>

      {/* Suggested Prompts */}
      <div className="flex flex-wrap gap-2">
        {SUGGESTED_PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => void handleSend(p)}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground hover:border-accent/40 hover:text-foreground transition-colors"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        className="surface-card flex items-center gap-2 p-2.5"
      >
        <input
          ref={fileRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setAttachment({ name: f.name, type: f.type });
          }}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileRef.current?.click()}
          aria-label="Attach file"
        >
          <Paperclip className="h-4 w-4" />
        </Button>
        {attachment && (
          <Badge variant="accent">{attachment.name}</Badge>
        )}
        <Input
          className="flex-1 border-0 bg-transparent focus:ring-0"
          placeholder="Ask LifeAI to plan, summarize, or check your finances…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button type="submit" size="sm" disabled={loading || !input.trim()}>
          <Send className="h-3.5 w-3.5" />
          Send
        </Button>
      </form>
    </div>
  );
}
