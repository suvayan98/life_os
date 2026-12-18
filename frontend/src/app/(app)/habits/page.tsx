"use client";

import { useState } from "react";
import { Check, Flame, Plus } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card, Input, Modal, Select } from "@/components/ui/primitives";

function lastNDays(n: number): string[] {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d.toISOString().slice(0, 10);
  });
}

export default function HabitsPage() {
  const { state, addHabit, toggleHabitDate, addGoal, updateGoalProgress } = useLifeOS();
  const [habitModal, setHabitModal] = useState(false);
  const [goalModal, setGoalModal] = useState(false);

  const [hName, setHName] = useState("");
  const [hDesc, setHDesc] = useState("");
  const [hFreq, setHFreq] = useState<"daily" | "weekly">("daily");

  const [gTitle, setGTitle] = useState("");
  const [gTarget, setGTarget] = useState("10");
  const [gUnit, setGUnit] = useState("sessions");

  const days = lastNDays(14);
  const today = new Date().toISOString().slice(0, 10);

  const totalPossible = state.habits.length * 7;
  const completedLast7 = state.habits.reduce(
    (sum, h) => sum + days.slice(-7).filter((d) => h.completedDates.includes(d)).length,
    0
  );
  const weeklyRate = totalPossible > 0 ? Math.round((completedLast7 / totalPossible) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Habits &amp; Goals</h2>
          <p className="text-xs text-muted-foreground">Consistent routines with calm, distraction-free tracking.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setGoalModal(true)}>
            <Plus className="h-3.5 w-3.5" /> New goal
          </Button>
          <Button size="sm" onClick={() => setHabitModal(true)}>
            <Plus className="h-3.5 w-3.5" /> New habit
          </Button>
        </div>
      </div>

      {/* Weekly Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs text-muted-foreground">Active Habits</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{state.habits.length}</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">7-Day Consistency</p>
          <p className="mt-2 text-2xl font-semibold text-success tabular-nums">{weeklyRate}%</p>
        </Card>
        <Card>
          <p className="text-xs text-muted-foreground">Longest Active Streak</p>
          <p className="mt-2 flex items-center gap-1.5 text-2xl font-semibold tabular-nums">
            <Flame className="h-5 w-5 text-warning" />
            {Math.max(0, ...state.habits.map((h) => h.streak))} days
          </p>
        </Card>
      </div>

      {/* Completion Calendar Matrix */}
      <Card>
        <h3 className="mb-4 text-sm font-semibold">14-Day Completion Calendar</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-xs">
            <thead>
              <tr className="text-muted-foreground">
                <th className="pb-3 text-left font-medium">Habit</th>
                {days.map((d) => (
                  <th key={d} className="pb-3 text-center font-normal tabular-nums">
                    <div className={d === today ? "font-semibold text-accent" : ""}>{Number(d.slice(8, 10))}</div>
                  </th>
                ))}
                <th className="pb-3 pl-3 text-right font-medium">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.habits.map((habit) => (
                <tr key={habit.id}>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-foreground">{habit.name}</p>
                    <p className="text-[11px] text-muted-foreground">{habit.frequency} · best {habit.bestStreak}d</p>
                  </td>
                  {days.map((d) => {
                    const done = habit.completedDates.includes(d);
                    return (
                      <td key={d} className="py-3 text-center">
                        <button
                          onClick={() => toggleHabitDate(habit.id, d)}
                          aria-label={`Toggle ${habit.name} on ${d}`}
                          className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md border transition-colors ${
                            done
                              ? "border-transparent text-white"
                              : "border-border bg-background hover:border-accent/50"
                          }`}
                          style={done ? { backgroundColor: habit.color } : undefined}
                        >
                          {done && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3 pl-3 text-right">
                    <Badge variant="neutral" className="tabular-nums">{habit.streak}d</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Goals */}
      <div>
        <h3 className="mb-3 text-sm font-semibold">Goals</h3>
        <div className="grid gap-4 md:grid-cols-2">
          {state.goals.map((g) => {
            const pct = Math.min(100, Math.round((g.current / g.target) * 100));
            return (
              <Card key={g.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant="accent">{g.category}</Badge>
                    <h4 className="mt-2 text-sm font-semibold">{g.title}</h4>
                    <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                      {g.current} / {g.target} {g.unit} · Target {g.targetDate}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" onClick={() => updateGoalProgress(g.id, -1)}>-</Button>
                    <Button size="sm" variant="outline" onClick={() => updateGoalProgress(g.id, 1)}>+</Button>
                  </div>
                </div>
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Add Habit Modal */}
      <Modal open={habitModal} onClose={() => setHabitModal(false)} title="Create Habit">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!hName.trim()) return;
            addHabit({
              name: hName.trim(),
              description: hDesc.trim(),
              frequency: hFreq,
              targetPerPeriod: 1,
              color: "#6366F1",
            });
            setHName("");
            setHDesc("");
            setHabitModal(false);
          }}
          className="space-y-3"
        >
          <Input placeholder="Habit name (e.g. Morning walk)" value={hName} onChange={(e) => setHName(e.target.value)} required />
          <Input placeholder="Short description" value={hDesc} onChange={(e) => setHDesc(e.target.value)} />
          <Select value={hFreq} onChange={(e) => setHFreq(e.target.value as "daily" | "weekly")}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setHabitModal(false)}>Cancel</Button>
            <Button type="submit">Create habit</Button>
          </div>
        </form>
      </Modal>

      {/* Add Goal Modal */}
      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Create Goal">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!gTitle.trim()) return;
            addGoal({
              title: gTitle.trim(),
              category: "Personal",
              current: 0,
              target: Math.max(1, Number(gTarget) || 10),
              unit: gUnit || "steps",
              targetDate: `${new Date().getFullYear()}-12-31`,
            });
            setGTitle("");
            setGoalModal(false);
          }}
          className="space-y-3"
        >
          <Input placeholder="Goal title" value={gTitle} onChange={(e) => setGTitle(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input type="number" min="1" placeholder="Target" value={gTarget} onChange={(e) => setGTarget(e.target.value)} />
            <Input placeholder="Unit (books, km, hrs)" value={gUnit} onChange={(e) => setGUnit(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setGoalModal(false)}>Cancel</Button>
            <Button type="submit">Create goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
