"use client";

import { useRef, useState } from "react";
import { Paperclip, Send, Sparkles, Trash2 } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

const SUGGESTED_PROMPTS = [
  "Plan my day.",
  "How much did I spend this month?",
  "Summarize my upcoming events.",
  "Create a reminder for tomorrow.",
  "Find important dates in this screenshot.",
];

export default function AssistantPage() {
  const { state, addAIMessage, clearAIMessages, addReminder } = useLifeOS();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<{ name: string; type: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const generateReply = (prompt: string): string => {
    const q = prompt.toLowerCase();
    const income = state.transactions.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
    const expenses = state.transactions.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);
    const openTasks = state.tasks.filter((t) => !t.completed);

    if (q.includes("spend") || q.includes("money") || q.includes("budget")) {
      return `This month you've spent ${formatCurrency(expenses, state.user.currency)} against ${formatCurrency(income, state.user.currency)} in income (net cashflow: ${formatCurrency(income - expenses, state.user.currency)}). Your largest category is Housing.`;
    }
    if (q.includes("event") || q.includes("upcoming") || q.includes("schedule")) {
      const lines = state.events
        .slice(0, 4)
        .map((e) => `• ${e.title} — ${e.date} at ${e.startTime}${e.location ? ` (${e.location})` : ""}`)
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
    if (q.includes("screenshot") || q.includes("image")) {
      return "For OCR & structured screenshot-to-calendar extraction, head to SnapPlan in the sidebar. LifeOS will show extracted fields, flag anything missing or uncertain, and ask before adding to your calendar.";
    }
    if (q.includes("plan")) {
      const top = openTasks
        .slice(0, 4)
        .map((t) => `• [${t.priority.toUpperCase()}] ${t.title}`)
        .join("\n");
      return `You have ${openTasks.length} open tasks. Here is a calm focus order for today:\n${top}`;
    }
    return `I'm synced with your ${openTasks.length} open tasks, ${state.events.length} calendar events, and ${state.habits.length} habits. Try asking me to plan your day, summarize upcoming events, or review this month's spending.`;
  };

  const handleSend = (text?: string) => {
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

    window.setTimeout(() => {
      addAIMessage({
        role: "assistant",
        content: generateReply(prompt),
      });
      setLoading(false);
    }, 550);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8.5rem)] max-w-4xl flex-col gap-4 animate-fade-in-up">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">LifeAI Assistant</h2>
          <p className="text-xs text-muted-foreground">Ask anything across your tasks, schedule, money, and habits.</p>
        </div>
        <Button variant="outline" size="sm" onClick={clearAIMessages}>
          <Trash2 className="h-3.5 w-3.5" /> Clear chat
        </Button>
      </div>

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
            onClick={() => handleSend(p)}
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
          handleSend();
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
