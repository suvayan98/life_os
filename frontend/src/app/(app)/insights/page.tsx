"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Sparkles } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Card } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";

export default function InsightsPage() {
  const { state } = useLifeOS();

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const taskCompletionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const income = state.transactions.filter((t) => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const expenses = state.transactions.filter((t) => t.type === "expense").reduce((a, b) => a + b.amount, 0);
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

  const avgStreak =
    state.habits.length > 0
      ? (state.habits.reduce((a, h) => a + h.streak, 0) / state.habits.length).toFixed(1)
      : "0";

  const chartData = [
    { metric: "Tasks Done", value: completedTasks },
    { metric: "Open Tasks", value: totalTasks - completedTasks },
    { metric: "Events", value: state.events.length },
    { metric: "Habits", value: state.habits.length },
    { metric: "Documents", value: state.documents.length },
  ];

  // Grounded observations strictly derived from real workspace state
  const topCategory = (() => {
    const map = new Map<string, number>();
    state.transactions
      .filter((t) => t.type === "expense")
      .forEach((t) => map.set(t.category, (map.get(t.category) || 0) + t.amount));
    const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
    return sorted[0];
  })();

  const observations = [
    `Your task completion rate is currently ${taskCompletionPct}% (${completedTasks} of ${totalTasks} tasks completed).`,
    income > 0
      ? `Based on recorded transactions, your net cashflow is ${formatCurrency(income - expenses, state.user.currency)} (${savingsRate.toFixed(1)}% savings rate).`
      : "Add an income transaction in Money Manager to compute your real savings rate.",
    topCategory
      ? `Your highest recorded expense category is ${topCategory[0]} at ${formatCurrency(topCategory[1], state.user.currency)}.`
      : "No expense transactions recorded yet.",
    `Across ${state.habits.length} active habits, your average current streak is ${avgStreak} days.`,
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Personal Insights</h2>
        <p className="text-xs text-muted-foreground">
          Metrics and observations computed strictly from your actual LifeOS data — never fabricated.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-xs text-muted-foreground">Task Completion</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{taskCompletionPct}%</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Savings Rate</p>
          <p className="mt-2 text-2xl font-semibold text-success tabular-nums">{savingsRate.toFixed(1)}%</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Avg Habit Streak</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{avgStreak}d</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Upcoming Workload</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {totalTasks - completedTasks + state.events.length} items
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-sm font-semibold">Workspace Activity Breakdown</h3>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="metric" tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" fill="#6366F1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="h-4 w-4 text-accent" /> Data-Backed Observations
          </h3>
          <ul className="space-y-3 text-sm leading-relaxed">
            {observations.map((obs, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-border bg-background/60 p-3 text-xs text-foreground"
              >
                {obs}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
