"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Bell, Menu, Moon, Plus, Search, Sun } from "lucide-react";
import { NAV_ITEMS } from "./sidebar";
import { useLifeOS } from "@/lib/store";
import { Button, Input, Modal, Select } from "@/components/ui/primitives";

export function Topbar({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { state, addTask, addReminder, markAllNotificationsRead } = useLifeOS();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [quickOpen, setQuickOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [quickType, setQuickType] = useState<"task" | "reminder">("task");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickPriority, setQuickPriority] = useState<"low" | "medium" | "high">("medium");

  const currentNav = NAV_ITEMS.find((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const filteredTasks = searchQuery
    ? state.tasks.filter((t) => t.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 4)
    : [];
  const filteredNotes = searchQuery
    ? state.notes.filter((n) => n.title.toLowerCase().includes(searchQuery.toLowerCase())).slice(0, 4)
    : [];

  const handleQuickCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    if (quickType === "task") {
      addTask({
        title: quickTitle.trim(),
        priority: quickPriority,
        category: "Personal",
        dueDate: new Date().toISOString().slice(0, 10),
        recurrence: "none",
      });
    } else {
      addReminder({
        title: quickTitle.trim(),
        dueAt: "Tomorrow · 09:00",
        channel: "In-app",
      });
    }
    setQuickTitle("");
    setQuickOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted md:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-[15px] font-semibold tracking-tight text-foreground">
          {currentNav?.label || "LifeOS"}
        </h1>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setSearchOpen(true)}
          className="hidden h-9 w-56 items-center gap-2 rounded-lg border border-border bg-background px-3 text-xs text-muted-foreground hover:border-accent/40 sm:flex"
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search LifeOS…</span>
          <kbd className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px]">⌘K</kbd>
        </button>
        <Button variant="ghost" size="icon" className="sm:hidden" onClick={() => setSearchOpen(true)} aria-label="Search">
          <Search className="h-4 w-4" />
        </Button>

        <Button size="sm" onClick={() => setQuickOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Quick create</span>
        </Button>

        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
            )}
          </Button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-3 animate-fade-in-up">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Notifications</span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-[11px] font-medium text-accent hover:underline"
                >
                  Mark all read
                </button>
              </div>
              <div className="space-y-2">
                {state.notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-lg border border-border bg-background/60 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">{n.title}</span>
                      <span className="text-[10px] text-muted-foreground">{n.time}</span>
                    </div>
                    <p className="mt-0.5 text-muted-foreground">{n.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 dark:hidden" />
          <Moon className="hidden h-4 w-4 dark:block" />
        </Button>

        <button
          onClick={() => router.push("/settings")}
          className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent/15 text-xs font-semibold text-accent hover:bg-accent/25"
          title={state.user.fullName}
          aria-label="User settings"
        >
          {state.user.fullName
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)}
        </button>
      </div>

      {/* Global Search Modal */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search LifeOS"
        description="Jump to pages, tasks, or knowledge notes."
      >
        <Input
          autoFocus
          placeholder="Type a page, task, or note…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="mt-4 space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Pages
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {NAV_ITEMS.filter((i) =>
                i.label.toLowerCase().includes(searchQuery.toLowerCase())
              )
                .slice(0, 6)
                .map((item) => (
                  <button
                    key={item.href}
                    onClick={() => {
                      router.push(item.href);
                      setSearchOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-left text-xs font-medium hover:bg-muted"
                  >
                    <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                    {item.label}
                  </button>
                ))}
            </div>
          </div>
          {filteredTasks.length > 0 && (
            <div>
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Tasks
              </p>
              {filteredTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    router.push("/planner");
                    setSearchOpen(false);
                  }}
                  className="block w-full rounded-lg px-2 py-1.5 text-left text-xs hover:bg-muted"
                >
                  {t.title}
                </button>
              ))}
            </div>
          )}
          {filteredNotes.length > 0 && (
            <div>
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Notes
              </p>
              {filteredNotes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    router.push("/notes");
                    setSearchOpen(false);
                  }}
                  className="block w-full rounded-lg px-2 py-1.5 text-left text-xs hover:bg-muted"
                >
                  {n.title}
                </button>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Quick Create Modal */}
      <Modal
        open={quickOpen}
        onClose={() => setQuickOpen(false)}
        title="Quick Create"
        description="Capture a task or reminder without leaving your current view."
      >
        <form onSubmit={handleQuickCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setQuickType("task")}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                quickType === "task" ? "border-accent bg-accent/10 text-accent" : "border-border"
              }`}
            >
              New Task
            </button>
            <button
              type="button"
              onClick={() => setQuickType("reminder")}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                quickType === "reminder" ? "border-accent bg-accent/10 text-accent" : "border-border"
              }`}
            >
              New Reminder
            </button>
          </div>
          <Input
            autoFocus
            placeholder={quickType === "task" ? "What needs to get done?" : "What should I remind you about?"}
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            required
          />
          {quickType === "task" && (
            <Select
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as "low" | "medium" | "high")}
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </Select>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setQuickOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </header>
  );
}
