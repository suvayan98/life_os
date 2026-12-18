"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  Inbox,
  LayoutDashboard,
  ScanLine,
  Settings,
  Sparkles,
  Target,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLifeOS } from "@/lib/store";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/assistant", label: "AI Assistant", icon: Sparkles },
  { href: "/planner", label: "Smart Planner", icon: CalendarDays },
  { href: "/snapplan", label: "SnapPlan", icon: ScanLine },
  { href: "/inbox", label: "Smart Inbox", icon: Inbox },
  { href: "/money", label: "Money Manager", icon: Wallet },
  { href: "/habits", label: "Habits & Goals", icon: Target },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/notes", label: "Notes & Knowledge", icon: BookOpen },
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const pathname = usePathname();
  const { state } = useLifeOS();
  const pendingInbox = state.extractedEmailEvents.filter((e) => e.status === "pending").length;

  const content = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className={cn("flex h-14 items-center border-b border-border px-4", collapsed && "justify-center px-2")}>
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground">
              L
            </div>
            {!collapsed && (
              <span className="text-[15px] font-semibold tracking-tight text-foreground">
                LifeOS
              </span>
            )}
          </Link>
        </div>

        <nav className="mt-3 space-y-0.5 px-2.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const showBadge = item.href === "/inbox" && pendingInbox > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                  collapsed && "justify-center px-2"
                )}
              >
                <Icon className={cn("h-4 w-4 shrink-0", active && "text-accent")} />
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {showBadge && (
                      <span className="rounded-md bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold text-accent tabular-nums">
                        {pendingInbox}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-border p-2.5">
        <button
          onClick={onToggle}
          className={cn(
            "hidden w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground md:flex",
            collapsed && "justify-center px-2"
          )}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden shrink-0 border-r border-border bg-background transition-[width] duration-200 md:block",
          collapsed ? "w-[64px]" : "w-[228px]"
        )}
      >
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onMobileClose} />
          <aside className="relative z-10 h-full w-[250px] border-r border-border bg-card">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
