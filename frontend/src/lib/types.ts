export type Priority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in_progress" | "done";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: string;
  currency: string;
  timezone: string;
  aiTrainingConsent: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  category: string;
  dueDate: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:MM
  recurrence?: "none" | "daily" | "weekly" | "monthly";
  completed: boolean;
  status: TaskStatus;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  category: "Work" | "Personal" | "Health" | "Travel" | "Finance";
  source: "manual" | "snapplan" | "gmail";
  confidence?: number;
}

export interface ReminderItem {
  id: string;
  title: string;
  dueAt: string; // ISO/datetime-local string or "YYYY-MM-DD · HH:MM"
  channel: "In-app" | "Email" | "Push";
  completed: boolean;
  notifiedAt?: string;
}

export interface HabitItem {
  id: string;
  name: string;
  description: string;
  frequency: "daily" | "weekly";
  targetPerPeriod: number;
  color: string;
  streak: number;
  bestStreak: number;
  completedDates: string[]; // YYYY-MM-DD
}

export interface GoalItem {
  id: string;
  title: string;
  category: string;
  current: number;
  target: number;
  unit: string;
  targetDate: string;
}

export interface TransactionItem {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  merchant: string;
  description?: string;
  account: string;
  date: string; // YYYY-MM-DD
}

export interface BudgetItem {
  id: string;
  category: string;
  limit: number;
  month: string; // YYYY-MM
}

export interface SavingsGoalItem {
  id: string;
  name: string;
  category: string;
  current: number;
  target: number;
  targetDate: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  tags: string[];
  summary: string;
  expiryDate?: string;
  uploadedAt: string;
}

export interface NoteItem {
  id: string;
  title: string;
  contentMd: string;
  folder: string;
  tags: string[];
  linkedNoteIds: string[];
  isPinned: boolean;
  updatedAt: string;
}

export interface ExtractedEmailEvent {
  id: string;
  emailSubject: string;
  sender: string;
  receivedAt: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  category: "Meeting" | "Travel" | "Appointment" | "Deadline";
  confidence: number;
  status: "pending" | "approved" | "rejected";
}

export interface EmailConnection {
  connected: boolean;
  email: string;
  approvalMode: "manual" | "auto";
  lastSyncedAt: string | null;
  calendarConnected: boolean;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  attachments?: { name: string; type: string }[];
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export interface NotificationPreferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  taskReminders: boolean;
  eventReminders: boolean;
  budgetAlerts: boolean;
  weeklyDigest: boolean;
}

export interface LifeOSState {
  user: UserProfile;
  tasks: TaskItem[];
  events: CalendarEvent[];
  reminders: ReminderItem[];
  habits: HabitItem[];
  goals: GoalItem[];
  transactions: TransactionItem[];
  budgets: BudgetItem[];
  savingsGoals: SavingsGoalItem[];
  documents: DocumentItem[];
  notes: NoteItem[];
  emailConnection: EmailConnection;
  extractedEmailEvents: ExtractedEmailEvent[];
  aiMessages: AIMessage[];
  notifications: NotificationItem[];
  notificationPrefs: NotificationPreferences;
}
