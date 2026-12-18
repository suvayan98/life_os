"use client";

import { useState } from "react";
import { CalendarDays, CheckCircle2, Circle, Clock, GripVertical, Plus, Trash2 } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card, Input, Modal, Select, Textarea } from "@/components/ui/primitives";
import type { Priority } from "@/lib/types";

function getWeekDates(): string[] {
  const today = new Date();
  const monday = new Date(today);
  const diff = (today.getDay() + 6) % 7;
  monday.setDate(today.getDate() - diff);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().slice(0, 10);
  });
}

function getMonthDates(): { date: string; inMonth: boolean }[] {
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOffset = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - startOffset);
  return Array.from({ length: 35 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { date: d.toISOString().slice(0, 10), inMonth: d.getMonth() === now.getMonth() };
  });
}

export default function PlannerPage() {
  const { state, addTask, toggleTask, deleteTask, updateTaskDate, addEvent, deleteEvent } = useLifeOS();
  const [view, setView] = useState<"day" | "week" | "month">("week");
  const [taskModal, setTaskModal] = useState(false);
  const [eventModal, setEventModal] = useState(false);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);
  const weekDates = getWeekDates();
  const monthDates = getMonthDates();

  // Task form state
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tPriority, setTPriority] = useState<Priority>("medium");
  const [tCategory, setTCategory] = useState("Work");
  const [tDue, setTDue] = useState(today);
  const [tRecur, setTRecur] = useState<"none" | "daily" | "weekly" | "monthly">("none");

  // Event form state
  const [eTitle, setETitle] = useState("");
  const [eDate, setEDate] = useState(today);
  const [eStart, setEStart] = useState("10:00");
  const [eEnd, setEEnd] = useState("11:00");
  const [eLocation, setELocation] = useState("");
  const [eCategory, setECategory] = useState<"Work" | "Personal" | "Health" | "Travel" | "Finance">("Work");

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    addTask({
      title: tTitle.trim(),
      description: tDesc.trim() || undefined,
      priority: tPriority,
      category: tCategory,
      dueDate: tDue,
      recurrence: tRecur,
    });
    setTTitle("");
    setTDesc("");
    setTaskModal(false);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eTitle.trim()) return;
    addEvent({
      title: eTitle.trim(),
      date: eDate,
      startTime: eStart,
      endTime: eEnd,
      location: eLocation.trim() || undefined,
      category: eCategory,
      source: "manual",
    });
    setETitle("");
    setELocation("");
    setEventModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-lg border border-border bg-card p-1">
          {(["day", "week", "month"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                view === v ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {v}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setEventModal(true)}>
            <CalendarDays className="h-3.5 w-3.5" />
            New event
          </Button>
          <Button size="sm" onClick={() => setTaskModal(true)}>
            <Plus className="h-3.5 w-3.5" />
            New task
          </Button>
        </div>
      </div>

      {/* Calendar View */}
      {view === "day" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 text-sm font-semibold">Today&apos;s Schedule ({today})</h3>
            <div className="space-y-2.5">
              {state.events
                .filter((e) => e.date === today)
                .map((evt) => (
                  <div key={evt.id} className="flex items-center justify-between rounded-lg border border-border bg-background/60 p-3">
                    <div>
                      <p className="text-sm font-medium">{evt.title}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                        <Clock className="h-3 w-3" /> {evt.startTime}–{evt.endTime}
                        {evt.location && ` · ${evt.location}`}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteEvent(evt.id)}
                      className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-danger"
                      aria-label="Delete event"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              {state.events.filter((e) => e.date === today).length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">No events scheduled for today.</p>
              )}
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 text-sm font-semibold">Tasks Due Today</h3>
            <div className="space-y-2">
              {state.tasks
                .filter((t) => t.dueDate === today)
                .map((t) => (
                  <div key={t.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
                    <button onClick={() => toggleTask(t.id)}>
                      {t.completed ? (
                        <CheckCircle2 className="h-4 w-4 text-success" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground" />
                      )}
                    </button>
                    <span className={`flex-1 text-sm ${t.completed ? "line-through text-muted-foreground" : ""}`}>
                      {t.title}
                    </span>
                    <Badge variant={t.priority === "high" ? "danger" : t.priority === "medium" ? "warning" : "neutral"}>
                      {t.priority}
                    </Badge>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      )}

      {view === "week" && (
        <div>
          <p className="mb-2 text-xs text-muted-foreground">
            Tip: Drag and drop tasks between day columns to reschedule.
          </p>
          <div className="grid gap-3 md:grid-cols-7">
            {weekDates.map((d) => {
              const dt = new Date(`${d}T12:00:00`);
              const isToday = d === today;
              const dayEvents = state.events.filter((e) => e.date === d);
              const dayTasks = state.tasks.filter((t) => t.dueDate === d);

              return (
                <div
                  key={d}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragTaskId) {
                      updateTaskDate(dragTaskId, d);
                      setDragTaskId(null);
                    }
                  }}
                  className={`min-h-[240px] rounded-xl border bg-card p-3 transition-colors ${
                    isToday ? "border-accent" : "border-border"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between border-b border-border pb-2">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {dt.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold tabular-nums ${
                        isToday ? "bg-accent text-accent-foreground" : "text-foreground"
                      }`}
                    >
                      {dt.getDate()}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {dayEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="rounded-lg bg-accent/10 px-2 py-1.5 text-[11px] text-accent"
                      >
                        <p className="font-medium leading-tight">{evt.title}</p>
                        <p className="mt-0.5 opacity-80 tabular-nums">{evt.startTime}</p>
                      </div>
                    ))}
                    {dayTasks.map((t) => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={() => setDragTaskId(t.id)}
                        className="flex cursor-grab items-start gap-1.5 rounded-lg border border-border bg-background px-2 py-1.5 text-[11px] active:cursor-grabbing"
                      >
                        <GripVertical className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
                        <span className={t.completed ? "line-through text-muted-foreground" : "text-foreground"}>
                          {t.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {view === "month" && (
        <div className="surface-card overflow-hidden">
          <div className="grid grid-cols-7 border-b border-border bg-muted/40 text-center text-[11px] font-medium text-muted-foreground">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div key={day} className="py-2">{day}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {monthDates.map(({ date, inMonth }) => {
              const eventsOnDay = state.events.filter((e) => e.date === date);
              const tasksOnDay = state.tasks.filter((t) => t.dueDate === date);
              return (
                <div
                  key={date}
                  className={`min-h-[88px] border-b border-r border-border p-2 ${
                    inMonth ? "bg-card" : "bg-muted/20 text-muted-foreground"
                  }`}
                >
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-medium tabular-nums ${
                      date === today ? "bg-accent text-accent-foreground" : ""
                    }`}
                  >
                    {Number(date.slice(8, 10))}
                  </span>
                  <div className="mt-1 space-y-1">
                    {eventsOnDay.slice(0, 2).map((e) => (
                      <div key={e.id} className="truncate rounded bg-accent/10 px-1.5 py-0.5 text-[10px] font-medium text-accent">
                        {e.title}
                      </div>
                    ))}
                    {tasksOnDay.slice(0, 1).map((t) => (
                      <div key={t.id} className="truncate rounded bg-muted px-1.5 py-0.5 text-[10px]">
                        • {t.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full Task Backlog */}
      <Card>
        <h3 className="mb-3 text-sm font-semibold">All Tasks</h3>
        <div className="divide-y divide-border">
          {state.tasks.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 py-3">
              <button onClick={() => toggleTask(t.id)} aria-label={`Toggle ${t.title}`}>
                {t.completed ? (
                  <CheckCircle2 className="h-4 w-4 text-success" />
                ) : (
                  <Circle className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-medium ${t.completed ? "line-through text-muted-foreground" : ""}`}>
                  {t.title}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {t.category} · Due {t.dueDate}
                  {t.recurrence && t.recurrence !== "none" ? ` · Repeats ${t.recurrence}` : ""}
                </p>
              </div>
              <Badge variant={t.priority === "high" ? "danger" : t.priority === "medium" ? "warning" : "neutral"}>
                {t.priority}
              </Badge>
              <button
                onClick={() => deleteTask(t.id)}
                className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-danger"
                aria-label="Delete task"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Create Task Modal */}
      <Modal open={taskModal} onClose={() => setTaskModal(false)} title="Create Task">
        <form onSubmit={handleCreateTask} className="space-y-3">
          <Input placeholder="Task title" value={tTitle} onChange={(e) => setTTitle(e.target.value)} required />
          <Textarea placeholder="Description (optional)" rows={2} value={tDesc} onChange={(e) => setTDesc(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select value={tPriority} onChange={(e) => setTPriority(e.target.value as Priority)}>
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </Select>
            <Select value={tCategory} onChange={(e) => setTCategory(e.target.value)}>
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Finance">Finance</option>
              <option value="Health">Health</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input type="date" value={tDue} onChange={(e) => setTDue(e.target.value)} />
            <Select value={tRecur} onChange={(e) => setTRecur(e.target.value as "none" | "daily" | "weekly" | "monthly")}>
              <option value="none">No repeat</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setTaskModal(false)}>Cancel</Button>
            <Button type="submit">Add task</Button>
          </div>
        </form>
      </Modal>

      {/* Create Event Modal */}
      <Modal open={eventModal} onClose={() => setEventModal(false)} title="Schedule Event">
        <form onSubmit={handleCreateEvent} className="space-y-3">
          <Input placeholder="Event title" value={eTitle} onChange={(e) => setETitle(e.target.value)} required />
          <Input type="date" value={eDate} onChange={(e) => setEDate(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <Input type="time" value={eStart} onChange={(e) => setEStart(e.target.value)} required />
            <Input type="time" value={eEnd} onChange={(e) => setEEnd(e.target.value)} required />
          </div>
          <Input placeholder="Location or meeting link" value={eLocation} onChange={(e) => setELocation(e.target.value)} />
          <Select value={eCategory} onChange={(e) => setECategory(e.target.value as typeof eCategory)}>
            <option value="Work">Work</option>
            <option value="Personal">Personal</option>
            <option value="Health">Health</option>
            <option value="Travel">Travel</option>
            <option value="Finance">Finance</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setEventModal(false)}>Cancel</Button>
            <Button type="submit">Add event</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
