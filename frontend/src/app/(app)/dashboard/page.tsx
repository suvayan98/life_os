"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clock,
  Inbox,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { RemindersCard } from "@/components/reminders/reminders-card";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatCurrency, formatRelativeDate, getGreeting } from "@/lib/utils";

export default function DashboardPage() {
  const { state, toggleTask, toggleHabitDate } = useLifeOS();
  const today = new Date().toISOString().slice(0, 10);
  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const todaysTasks = state.tasks.filter((t) => t.dueDate === today);
  const completedToday = todaysTasks.filter((t) => t.completed).length;
  const openTasksCount = state.tasks.filter((t) => !t.completed).length;

  const upcomingEvents = [...state.events]
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`))
    .slice(0, 4);

  const monthlyIncome = state.transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const monthlyExpenses = state.transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);
  const savingsRate =
    monthlyIncome > 0 ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : 0;

  const dailyHabits = state.habits.filter((h) => h.frequency === "daily");
  const habitsDoneToday = dailyHabits.filter((h) => h.completedDates.includes(today)).length;
  const pendingInbox = state.extractedEmailEvents.filter((e) => e.status === "pending").length;

  const firstName = state.user.fullName.split(" ")[0];

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header Greeting */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{formattedDate}</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {getGreeting()}, {firstName}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/snapplan">
            <Button variant="outline" size="sm">
              Scan screenshot
            </Button>
          </Link>
          <Link href="/assistant">
            <Button size="sm">
              <Sparkles className="h-3.5 w-3.5" />
              Ask LifeAI
            </Button>
          </Link>
        </div>
      </div>

      {/* LifeAI Contextual Suggestion */}
      <Card className="border-border bg-card">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">LifeAI Suggestion</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                You have <strong className="text-foreground">{openTasksCount} open tasks</strong>,{" "}
                <strong className="text-foreground">{pendingInbox} email events</strong> waiting in Smart Inbox,
                and your savings rate is <strong className="text-success tabular-nums">{savingsRate}%</strong> this month.
                Clearing your high-priority items before your 10:30 AM sync keeps your afternoon free.
              </p>
            </div>
          </div>
          <Link href="/inbox" className="shrink-0">
            <Button variant="outline" size="sm">
              <Inbox className="h-3.5 w-3.5" />
              Review Inbox ({pendingInbox})
            </Button>
          </Link>
        </div>
      </Card>

      {/* Summary KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Daily Productivity</span>
            <CheckCircle2 className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {completedToday}/{todaysTasks.length || 0}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Today&apos;s tasks completed</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Habit Progress</span>
            <Target className="h-4 w-4 text-success" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {habitsDoneToday}/{dailyHabits.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Daily routines checked in</p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Monthly Spending</span>
            <Wallet className="h-4 w-4 text-warning" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatCurrency(monthlyExpenses, state.user.currency)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            of {formatCurrency(monthlyIncome, state.user.currency)} income
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Upcoming Events</span>
            <CalendarDays className="h-4 w-4 text-accent" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{state.events.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Synced across Planner</p>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Today's Tasks */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold">Today&apos;s Tasks</h3>
              <p className="text-xs text-muted-foreground">Click a circle to mark complete.</p>
            </div>
            <Link href="/planner" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              Open Planner <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {state.tasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center gap-3 py-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className="text-muted-foreground hover:text-accent transition-colors"
                  aria-label={`Toggle ${task.title}`}
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-success" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm font-medium ${
                      task.completed ? "text-muted-foreground line-through" : "text-foreground"
                    }`}
                  >
                    {task.title}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {task.category} · {formatRelativeDate(task.dueDate)}
                    {task.scheduledTime ? ` at ${task.scheduledTime}` : ""}
                  </p>
                </div>
                <Badge
                  variant={
                    task.priority === "high"
                      ? "danger"
                      : task.priority === "medium"
                      ? "warning"
                      : "neutral"
                  }
                >
                  {task.priority}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Events */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Upcoming Events</h3>
            <Link href="/planner" className="text-xs font-medium text-accent hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingEvents.map((evt) => (
              <div key={evt.id} className="rounded-lg border border-border bg-background/60 p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-foreground">{evt.title}</p>
                  {evt.source !== "manual" && (
                    <Badge variant="accent">{evt.source}</Badge>
                  )}
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                  <Clock className="h-3 w-3" />
                  <span>
                    {formatRelativeDate(evt.date)} · {evt.endTime ? `${evt.startTime}–${evt.endTime}` : evt.startTime}
                  </span>
                </div>
                {evt.location && (
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{evt.location}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row: Habits, Reminders, Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Daily Habits</h3>
            <Link href="/habits" className="text-xs font-medium text-accent hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2.5">
            {dailyHabits.map((h) => {
              const done = h.completedDates.includes(today);
              return (
                <button
                  key={h.id}
                  onClick={() => toggleHabitDate(h.id, today)}
                  className="flex w-full items-center justify-between rounded-lg border border-border px-3 py-2.5 text-left hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="text-xs font-medium">{h.name}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground tabular-nums">{h.streak}d</span>
                </button>
              );
            })}
          </div>
        </Card>

        <RemindersCard />

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Activity</h3>
            <Link href="/money" className="text-xs font-medium text-accent hover:underline">
              Ledger
            </Link>
          </div>
          <div className="space-y-2.5 text-xs">
            {state.transactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between border-b border-border pb-2 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate font-medium">{tx.merchant}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {tx.category} · {tx.date}
                  </p>
                </div>
                <span
                  className={`font-medium tabular-nums ${
                    tx.type === "income" ? "text-success" : "text-foreground"
                  }`}
                >
                  {tx.type === "income" ? "+" : "-"}
                  {formatCurrency(tx.amount, state.user.currency)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
