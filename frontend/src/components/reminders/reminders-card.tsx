"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, CheckCircle2, Circle, Plus, Trash2, Volume2 } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import {
  formatReminderDue,
  playReminderChime,
  sendBrowserNotification,
  toLocalDateTimeInputValue,
} from "@/lib/reminder-utils";
import type { ReminderItem } from "@/lib/types";
import { Badge, Button, Card } from "@/components/ui/primitives";

type PermState = NotificationPermission | "unsupported";

export function RemindersCard() {
  const { state, addReminder, toggleReminder, deleteReminder, notify } = useLifeOS();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [dueAt, setDueAt] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 5 * 60_000))
  );
  const [channel, setChannel] = useState<ReminderItem["channel"]>("Push");
  const [permission, setPermission] = useState<PermState>("default");

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);
  }, []);

  const requestAlerts = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      notify("Browser notifications are not supported here. In-app alerts & sound still work.");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === "granted") {
        playReminderChime();
        sendBrowserNotification("LifeOS Alerts Enabled", "You'll be notified when reminders are due.");
        notify("Browser alerts enabled.");
      } else {
        notify("Browser notifications blocked. In-app alerts & sound will still trigger.");
      }
    } catch {
      notify("Could not request notification permission.");
    }
  };

  const applyOffset = (minutes: number) => {
    setDueAt(toLocalDateTimeInputValue(new Date(Date.now() + minutes * 60_000)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    addReminder({
      title: trimmed,
      dueAt: dueAt || toLocalDateTimeInputValue(new Date(Date.now() + 5 * 60_000)),
      channel,
    });
    setTitle("");
    setDueAt(toLocalDateTimeInputValue(new Date(Date.now() + 5 * 60_000)));
    setShowForm(false);
  };

  const testAlert = () => {
    playReminderChime();
    const sent = sendBrowserNotification("LifeOS Test Reminder", "Your reminder alerts are working!");
    notify(sent ? "Test sound + browser alert sent." : "Test sound played. Click Enable alerts for desktop popups.");
  };

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold">Upcoming Reminders</h3>
          {permission === "granted" && <Badge variant="success">Alerts on</Badge>}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={testAlert}
            title="Test reminder sound & notification"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Test reminder alert"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
          <Button
            variant={showForm ? "outline" : "secondary"}
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={() => setShowForm((v) => !v)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
        </div>
      </div>

      {permission !== "granted" && permission !== "unsupported" && (
        <button
          type="button"
          onClick={requestAlerts}
          className="mb-3 flex w-full items-center justify-between rounded-lg border border-accent/25 bg-accent/[0.04] px-3 py-2 text-left text-xs text-foreground hover:bg-accent/[0.08] transition-colors"
        >
          <span className="flex items-center gap-2">
            <BellRing className="h-3.5 w-3.5 text-accent" />
            <span>
              {permission === "denied"
                ? "Notifications blocked (in-app alerts active)"
                : "Enable browser alerts for reminders"}
            </span>
          </span>
          {permission === "default" && (
            <span className="font-medium text-accent">Enable</span>
          )}
        </button>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-3 space-y-2.5 rounded-lg border border-border bg-background/60 p-3"
        >
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Remind me to..."
            required
            className="w-full rounded-md border border-border bg-card px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyOffset(1)}
              className="rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:border-accent hover:text-foreground transition-colors"
            >
              +1 min
            </button>
            <button
              type="button"
              onClick={() => applyOffset(5)}
              className="rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:border-accent hover:text-foreground transition-colors"
            >
              +5 min
            </button>
            <button
              type="button"
              onClick={() => applyOffset(60)}
              className="rounded-md border border-border bg-card px-2 py-1 text-[11px] text-muted-foreground hover:border-accent hover:text-foreground transition-colors"
            >
              +1 hour
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="datetime-local"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="w-full rounded-md border border-border bg-card px-2 py-1.5 text-[11px] text-foreground focus:border-accent focus:outline-none"
            />
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value as ReminderItem["channel"])}
              className="w-full rounded-md border border-border bg-card px-2 py-1.5 text-[11px] text-foreground focus:border-accent focus:outline-none"
            >
              <option value="Push">Browser + In-app</option>
              <option value="In-app">In-app only</option>
              <option value="Email">Email (demo)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" className="h-7 px-3 text-xs">
              Save reminder
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {state.reminders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-6 text-center">
            <Bell className="h-5 w-5 text-muted-foreground/60" />
            <p className="mt-1.5 text-xs text-muted-foreground">No reminders yet.</p>
          </div>
        ) : (
          state.reminders.map((rem) => (
            <div
              key={rem.id}
              className={`group flex items-start gap-2.5 rounded-lg border p-2.5 transition-colors ${
                rem.notifiedAt && !rem.completed
                  ? "border-accent/40 bg-accent/[0.04]"
                  : "border-border"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleReminder(rem.id)}
                className="mt-0.5 text-muted-foreground hover:text-accent transition-colors"
                aria-label={`Toggle ${rem.title}`}
              >
                {rem.completed ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                ) : (
                  <Circle className="h-3.5 w-3.5" />
                )}
              </button>
              <div className="min-w-0 flex-1 text-xs">
                <p className={rem.completed ? "text-muted-foreground line-through" : "font-medium"}>
                  {rem.title}
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span>{formatReminderDue(rem.dueAt)}</span>
                  <span>·</span>
                  <span>{rem.channel}</span>
                  {rem.notifiedAt && !rem.completed && (
                    <Badge variant="accent">Due</Badge>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteReminder(rem.id)}
                aria-label={`Delete ${rem.title}`}
                className="opacity-0 group-hover:opacity-100 mt-0.5 text-muted-foreground hover:text-danger transition-all"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
