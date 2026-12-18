"use client";

import { Check, Mail, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function SmartInboxPage() {
  const {
    state,
    reviewEmailEvent,
    setEmailApprovalMode,
    toggleEmailConnection,
    syncSmartInbox,
  } = useLifeOS();

  const pending = state.extractedEmailEvents.filter((e) => e.status === "pending");
  const reviewed = state.extractedEmailEvents.filter((e) => e.status !== "pending");
  const conn = state.emailConnection;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Smart Inbox — Email to Calendar</h2>
          <p className="text-xs text-muted-foreground">
            Automatically detect meetings, flights, hotels, interviews, and deadlines via Google OAuth 2.0.
          </p>
        </div>
        {conn.connected && (
          <Button size="sm" variant="outline" onClick={syncSmartInbox}>
            <RefreshCw className="h-3.5 w-3.5" /> Sync now
          </Button>
        )}
      </div>

      {/* Gmail OAuth Connection Card */}
      <Card className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <Mail className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold">Gmail Account</p>
              <Badge variant={conn.connected ? "success" : "neutral"}>
                {conn.connected ? "Connected via OAuth 2.0" : "Disconnected"}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {conn.connected
                ? `${conn.email} · Last synced ${conn.lastSyncedAt ? new Date(conn.lastSyncedAt).toLocaleTimeString() : "just now"}`
                : "Connect Gmail using Google OAuth. We never request or store your password."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-lg border border-border bg-background p-0.5 text-xs">
            {(["manual", "auto"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setEmailApprovalMode(mode)}
                className={`rounded-md px-3 py-1 font-medium capitalize ${
                  conn.approvalMode === mode ? "bg-muted text-foreground" : "text-muted-foreground"
                }`}
              >
                {mode} review
              </button>
            ))}
          </div>
          <Button
            size="sm"
            variant={conn.connected ? "outline" : "primary"}
            onClick={() => toggleEmailConnection(!conn.connected)}
          >
            {conn.connected ? "Disconnect" : "Connect Gmail"}
          </Button>
        </div>
      </Card>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4 text-success" />
        Read-only OAuth scope · Encrypted tokens · No passwords stored · Manual review enabled by default
      </div>

      {/* Review Queue */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold">Pending Review Queue ({pending.length})</h3>
        {pending.length === 0 ? (
          <Card className="py-10 text-center text-xs text-muted-foreground">
            You&apos;re all caught up. No extracted email events awaiting review.
          </Card>
        ) : (
          pending.map((item) => (
            <Card key={item.id} className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{item.category}</Badge>
                  <Badge variant={item.confidence >= 0.9 ? "success" : "warning"}>
                    {Math.round(item.confidence * 100)}% confidence
                  </Badge>
                </div>
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {item.date} · {item.startTime}–{item.endTime} · {item.location}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  From <span className="text-foreground">{item.sender}</span> — &ldquo;{item.emailSubject}&rdquo;
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="sm" onClick={() => reviewEmailEvent(item.id, "approved")}>
                  <Check className="h-3.5 w-3.5" /> Approve &amp; Add
                </Button>
                <Button size="sm" variant="outline" onClick={() => reviewEmailEvent(item.id, "rejected")}>
                  <X className="h-3.5 w-3.5" /> Reject
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {reviewed.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-muted-foreground">Recently Reviewed</h3>
          <div className="space-y-2">
            {reviewed.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-xs"
              >
                <span>{item.title}</span>
                <Badge variant={item.status === "approved" ? "success" : "neutral"}>
                  {item.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
