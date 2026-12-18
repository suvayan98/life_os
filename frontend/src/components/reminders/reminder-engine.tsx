"use client";

import { useEffect, useState } from "react";
import { BellRing, Check, Clock, X } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import {
  parseReminderDueDate,
  playReminderChime,
  sendBrowserNotification,
} from "@/lib/reminder-utils";
import type { ReminderItem } from "@/lib/types";
import { Button } from "@/components/ui/primitives";

export function ReminderEngine() {
  const { state, hydrated, toggleReminder, markReminderNotified, snoozeReminder } = useLifeOS();
  const [activeAlerts, setActiveAlerts] = useState<ReminderItem[]>([]);

  useEffect(() => {
    if (!hydrated) return;

    const checkDueReminders = () => {
      const now = Date.now();
      const due = state.reminders.filter((rem) => {
        if (rem.completed || rem.notifiedAt) return false;
        const parsed = parseReminderDueDate(rem.dueAt);
        if (!parsed) return false;
        return parsed.getTime() <= now;
      });

      if (due.length === 0) return;

      due.forEach((rem) => {
        markReminderNotified(rem.id);
        sendBrowserNotification("LifeOS Reminder", rem.title);
      });

      playReminderChime();
      setActiveAlerts((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const next = due.filter((d) => !existingIds.has(d.id));
        return next.length > 0 ? [...next, ...prev] : prev;
      });
    };

    checkDueReminders();
    const interval = window.setInterval(checkDueReminders, 5000);
    return () => window.clearInterval(interval);
  }, [hydrated, state.reminders, markReminderNotified]);

  if (activeAlerts.length === 0) return null;

  const dismiss = (id: string) => {
    setActiveAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-5 left-5 z-50 flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2.5"
    >
      {activeAlerts.map((alert) => (
        <div
          key={alert.id}
          className="rounded-xl border border-accent/40 bg-card p-4 shadow-lg animate-fade-in-up"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
              <BellRing className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-accent">
                Reminder Due
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">{alert.title}</p>
            </div>
            <button
              onClick={() => dismiss(alert.id)}
              aria-label="Dismiss reminder alert"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <Button
              size="sm"
              className="h-8 flex-1 text-xs"
              onClick={() => {
                toggleReminder(alert.id);
                dismiss(alert.id);
              }}
            >
              <Check className="h-3.5 w-3.5" />
              Mark done
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 flex-1 text-xs"
              onClick={() => {
                snoozeReminder(alert.id, 5);
                dismiss(alert.id);
              }}
            >
              <Clock className="h-3.5 w-3.5" />
              Snooze 5m
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
