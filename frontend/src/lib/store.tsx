"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { INITIAL_LIFEOS_STATE } from "./seed-data";
import type {
  AIMessage,
  CalendarEvent,
  DocumentItem,
  GoalItem,
  HabitItem,
  LifeOSState,
  NoteItem,
  NotificationPreferences,
  ReminderItem,
  SavingsGoalItem,
  TaskItem,
  TransactionItem,
  UserProfile,
} from "./types";
import { generateId } from "./utils";

const STORAGE_KEY = "lifeos_workspace_v2";

interface LifeOSContextValue {
  state: LifeOSState;
  hydrated: boolean;
  toast: string | null;
  notify: (message: string) => void;
  updateUser: (patch: Partial<UserProfile>) => void;
  addTask: (task: Omit<TaskItem, "id" | "completed" | "status">) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTaskDate: (id: string, dueDate: string) => void;
  addEvent: (event: Omit<CalendarEvent, "id">) => void;
  deleteEvent: (id: string) => void;
  addReminder: (reminder: Omit<ReminderItem, "id" | "completed">) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  markReminderNotified: (id: string) => void;
  snoozeReminder: (id: string, minutes: number) => void;
  addHabit: (habit: Omit<HabitItem, "id" | "streak" | "bestStreak" | "completedDates">) => void;
  toggleHabitDate: (id: string, dateStr: string) => void;
  addGoal: (goal: Omit<GoalItem, "id">) => void;
  updateGoalProgress: (id: string, delta: number) => void;
  addTransaction: (tx: Omit<TransactionItem, "id">) => void;
  deleteTransaction: (id: string) => void;
  upsertBudget: (category: string, limit: number) => void;
  addSavingsGoal: (goal: Omit<SavingsGoalItem, "id">) => void;
  contributeSavings: (id: string, amount: number) => void;
  addDocument: (doc: Omit<DocumentItem, "id">) => void;
  deleteDocument: (id: string) => void;
  addNote: (note: Omit<NoteItem, "id" | "updatedAt">) => NoteItem;
  updateNote: (id: string, patch: Partial<NoteItem>) => void;
  deleteNote: (id: string) => void;
  reviewEmailEvent: (id: string, status: "approved" | "rejected", edited?: Partial<CalendarEvent>) => void;
  setEmailApprovalMode: (mode: "manual" | "auto") => void;
  toggleEmailConnection: (connected: boolean) => void;
  syncSmartInbox: () => void;
  addAIMessage: (msg: Omit<AIMessage, "id" | "timestamp">) => void;
  clearAIMessages: () => void;
  markAllNotificationsRead: () => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;
  resetDemoData: () => void;
}

const LifeOSContext = createContext<LifeOSContextValue | null>(null);

export function LifeOSProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LifeOSState>(INITIAL_LIFEOS_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LifeOSState;
        if (parsed && parsed.tasks && parsed.events) {
          setState(parsed);
        }
      }
    } catch {
      // ignore corrupted local storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  const value = useMemo<LifeOSContextValue>(
    () => ({
      state,
      hydrated,
      toast,
      notify,
      updateUser: (patch) => {
        setState((s) => ({ ...s, user: { ...s.user, ...patch } }));
        notify("Profile preferences updated.");
      },
      addTask: (task) => {
        const newTask: TaskItem = {
          ...task,
          id: generateId("tsk"),
          completed: false,
          status: "todo",
        };
        setState((s) => ({ ...s, tasks: [newTask, ...s.tasks] }));
        notify("Task added to your planner.");
      },
      toggleTask: (id) => {
        setState((s) => ({
          ...s,
          tasks: s.tasks.map((t) =>
            t.id === id
              ? { ...t, completed: !t.completed, status: !t.completed ? "done" : "todo" }
              : t
          ),
        }));
      },
      deleteTask: (id) => {
        setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }));
        notify("Task removed.");
      },
      updateTaskDate: (id, dueDate) => {
        setState((s) => ({
          ...s,
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, dueDate } : t)),
        }));
        notify(`Task rescheduled to ${dueDate}.`);
      },
      addEvent: (event) => {
        const newEvent: CalendarEvent = { ...event, id: generateId("evt") };
        setState((s) => ({ ...s, events: [...s.events, newEvent] }));
        notify(`Added "${event.title}" to calendar.`);
      },
      deleteEvent: (id) => {
        setState((s) => ({ ...s, events: s.events.filter((e) => e.id !== id) }));
        notify("Event removed.");
      },
      addReminder: (reminder) => {
        setState((s) => ({
          ...s,
          reminders: [
            { ...reminder, id: generateId("rem"), completed: false },
            ...s.reminders,
          ],
        }));
        notify("Reminder created.");
      },
      toggleReminder: (id) => {
        setState((s) => ({
          ...s,
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, completed: !r.completed } : r
          ),
        }));
      },
      deleteReminder: (id) => {
        setState((s) => ({
          ...s,
          reminders: s.reminders.filter((r) => r.id !== id),
        }));
        notify("Reminder removed.");
      },
      markReminderNotified: (id) => {
        const nowIso = new Date().toISOString();
        setState((s) => {
          const target = s.reminders.find((r) => r.id === id);
          if (!target || target.notifiedAt) return s;
          return {
            ...s,
            reminders: s.reminders.map((r) =>
              r.id === id ? { ...r, notifiedAt: nowIso } : r
            ),
            notifications: [
              {
                id: generateId("ntf"),
                title: "Reminder due",
                body: target.title,
                time: "Just now",
                read: false,
              },
              ...s.notifications,
            ],
          };
        });
      },
      snoozeReminder: (id, minutes) => {
        const next = new Date(Date.now() + minutes * 60_000);
        const pad = (n: number) => String(n).padStart(2, "0");
        const formatted = `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}T${pad(next.getHours())}:${pad(next.getMinutes())}`;
        setState((s) => ({
          ...s,
          reminders: s.reminders.map((r) =>
            r.id === id
              ? { ...r, dueAt: formatted, completed: false, notifiedAt: undefined }
              : r
          ),
        }));
        notify(`Reminder snoozed for ${minutes} min.`);
      },
      addHabit: (habit) => {
        setState((s) => ({
          ...s,
          habits: [
            ...s.habits,
            { ...habit, id: generateId("hab"), streak: 0, bestStreak: 0, completedDates: [] },
          ],
        }));
        notify("Habit created.");
      },
      toggleHabitDate: (id, dateStr) => {
        setState((s) => ({
          ...s,
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const exists = h.completedDates.includes(dateStr);
            const completedDates = exists
              ? h.completedDates.filter((d) => d !== dateStr)
              : [...h.completedDates, dateStr];
            const streak = exists ? Math.max(0, h.streak - 1) : h.streak + 1;
            return { ...h, completedDates, streak, bestStreak: Math.max(h.bestStreak, streak) };
          }),
        }));
      },
      addGoal: (goal) => {
        setState((s) => ({ ...s, goals: [...s.goals, { ...goal, id: generateId("gol") }] }));
        notify("Goal added.");
      },
      updateGoalProgress: (id, delta) => {
        setState((s) => ({
          ...s,
          goals: s.goals.map((g) =>
            g.id === id ? { ...g, current: Math.max(0, Math.min(g.target, g.current + delta)) } : g
          ),
        }));
      },
      addTransaction: (tx) => {
        setState((s) => ({
          ...s,
          transactions: [{ ...tx, id: generateId("tx") }, ...s.transactions],
        }));
        notify("Transaction recorded.");
      },
      deleteTransaction: (id) => {
        setState((s) => ({
          ...s,
          transactions: s.transactions.filter((t) => t.id !== id),
        }));
        notify("Transaction deleted.");
      },
      upsertBudget: (category, limit) => {
        const month = new Date().toISOString().slice(0, 7);
        setState((s) => {
          const exists = s.budgets.some((b) => b.category === category);
          const budgets = exists
            ? s.budgets.map((b) => (b.category === category ? { ...b, limit } : b))
            : [...s.budgets, { id: generateId("b"), category, limit, month }];
          return { ...s, budgets };
        });
        notify(`Budget updated for ${category}.`);
      },
      addSavingsGoal: (goal) => {
        setState((s) => ({
          ...s,
          savingsGoals: [...s.savingsGoals, { ...goal, id: generateId("sg") }],
        }));
        notify("Savings goal created.");
      },
      contributeSavings: (id, amount) => {
        setState((s) => ({
          ...s,
          savingsGoals: s.savingsGoals.map((g) =>
            g.id === id ? { ...g, current: Math.min(g.target, g.current + amount) } : g
          ),
        }));
        notify(`Added $${amount} to savings goal.`);
      },
      addDocument: (doc) => {
        setState((s) => ({
          ...s,
          documents: [{ ...doc, id: generateId("doc") }, ...s.documents],
        }));
        notify("Document uploaded.");
      },
      deleteDocument: (id) => {
        setState((s) => ({ ...s, documents: s.documents.filter((d) => d.id !== id) }));
        notify("Document removed.");
      },
      addNote: (note) => {
        const created: NoteItem = {
          ...note,
          id: generateId("note"),
          updatedAt: new Date().toISOString().slice(0, 10),
        };
        setState((s) => ({ ...s, notes: [created, ...s.notes] }));
        notify("Note created.");
        return created;
      },
      updateNote: (id, patch) => {
        setState((s) => ({
          ...s,
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : n
          ),
        }));
      },
      deleteNote: (id) => {
        setState((s) => ({ ...s, notes: s.notes.filter((n) => n.id !== id) }));
        notify("Note deleted.");
      },
      reviewEmailEvent: (id, status, edited) => {
        setState((s) => {
          const item = s.extractedEmailEvents.find((e) => e.id === id);
          if (!item) return s;
          const nextQueue = s.extractedEmailEvents.map((e) =>
            e.id === id ? { ...e, status } : e
          );
          if (status === "approved") {
            const newEvt: CalendarEvent = {
              id: generateId("evt"),
              title: edited?.title || item.title,
              date: edited?.date || item.date,
              startTime: edited?.startTime || item.startTime,
              endTime: edited?.endTime || item.endTime,
              location: edited?.location || item.location,
              description: `Extracted from email: "${item.emailSubject}" (${item.sender})`,
              category: item.category === "Travel" ? "Travel" : item.category === "Deadline" ? "Finance" : "Work",
              source: "gmail",
              confidence: item.confidence,
            };
            return {
              ...s,
              extractedEmailEvents: nextQueue,
              events: [...s.events, newEvt],
            };
          }
          return { ...s, extractedEmailEvents: nextQueue };
        });
        notify(status === "approved" ? "Event approved & added to calendar." : "Extracted event dismissed.");
      },
      setEmailApprovalMode: (approvalMode) => {
        setState((s) => ({
          ...s,
          emailConnection: { ...s.emailConnection, approvalMode },
        }));
        notify(`Approval mode set to ${approvalMode}.`);
      },
      toggleEmailConnection: (connected) => {
        setState((s) => ({
          ...s,
          emailConnection: {
            ...s.emailConnection,
            connected,
            lastSyncedAt: connected ? new Date().toISOString() : null,
          },
        }));
        notify(connected ? "Gmail connected via OAuth 2.0." : "Gmail disconnected.");
      },
      syncSmartInbox: () => {
        setState((s) => ({
          ...s,
          emailConnection: { ...s.emailConnection, lastSyncedAt: new Date().toISOString() },
        }));
        notify("Inbox synced. Review queue is up to date.");
      },
      addAIMessage: (msg) => {
        setState((s) => ({
          ...s,
          aiMessages: [
            ...s.aiMessages,
            { ...msg, id: generateId("msg"), timestamp: new Date().toISOString() },
          ],
        }));
      },
      clearAIMessages: () => {
        setState((s) => ({
          ...s,
          aiMessages: [
            {
              id: generateId("msg"),
              role: "assistant",
              content: "Conversation cleared. How can I help organize your day?",
              timestamp: new Date().toISOString(),
            },
          ],
        }));
        notify("Conversation cleared.");
      },
      markAllNotificationsRead: () => {
        setState((s) => ({
          ...s,
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        }));
      },
      updateNotificationPrefs: (patch) => {
        setState((s) => ({
          ...s,
          notificationPrefs: { ...s.notificationPrefs, ...patch },
        }));
        notify("Notification preferences saved.");
      },
      resetDemoData: () => {
        setState(INITIAL_LIFEOS_STATE);
        notify("Workspace reset to initial demo data.");
      },
    }),
    [state, hydrated, toast]
  );

  return (
    <LifeOSContext.Provider value={value}>
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-sm animate-fade-in-up"
        >
          {toast}
        </div>
      )}
    </LifeOSContext.Provider>
  );
}

export function useLifeOS() {
  const ctx = useContext(LifeOSContext);
  if (!ctx) throw new Error("useLifeOS must be used inside LifeOSProvider");
  return ctx;
}
