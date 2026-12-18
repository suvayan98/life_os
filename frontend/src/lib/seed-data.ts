import type { LifeOSState } from "./types";

export const INITIAL_LIFEOS_STATE: LifeOSState = {
  user: {
    id: "usr_local",
    fullName: "Guest",
    email: "",
    role: "Local Workspace",
    currency: "USD",
    timezone: "UTC",
    aiTrainingConsent: false,
  },
  tasks: [],
  events: [],
  reminders: [],
  habits: [],
  goals: [],
  transactions: [],
  budgets: [],
  savingsGoals: [],
  documents: [],
  notes: [],
  emailConnection: {
    connected: false,
    email: "",
    approvalMode: "manual",
    lastSyncedAt: null,
    calendarConnected: false,
  },
  extractedEmailEvents: [],
  aiMessages: [
    {
      id: "msg_welcome",
      role: "assistant",
      content: "Hi! I'm LifeAI. Add your tasks, events, habits, or expenses and ask me anything about your schedule.",
      timestamp: new Date().toISOString(),
    },
  ],
  notifications: [],
  notificationPrefs: {
    emailEnabled: false,
    pushEnabled: true,
    taskReminders: true,
    eventReminders: true,
    budgetAlerts: true,
    weeklyDigest: false,
  },
};
