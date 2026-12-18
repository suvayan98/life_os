"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { Download, RotateCcw, Shield, Trash2 } from "lucide-react";
import { useLifeOS } from "@/lib/store";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const {
    state,
    updateUser,
    updateNotificationPrefs,
    toggleEmailConnection,
    resetDemoData,
    notify,
  } = useLifeOS();

  const [fullName, setFullName] = useState(state.user.fullName);
  const [email, setEmail] = useState(state.user.email);
  const [currency, setCurrency] = useState(state.user.currency);

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lifeos-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Workspace exported as JSON.");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-in-up">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">Settings</h2>
        <p className="text-xs text-muted-foreground">Manage your profile, appearance, notifications, privacy, and connected accounts.</p>
      </div>

      {/* Profile */}
      <Card>
        <h3 className="mb-4 text-sm font-semibold">Profile &amp; Preferences</h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateUser({ fullName, email, currency });
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Full name</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Currency</label>
              <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Theme</label>
              <Select value={theme || "system"} onChange={(e) => setTheme(e.target.value)}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="sm">Save profile</Button>
          </div>
        </form>
      </Card>

      {/* Connected Accounts */}
      <Card>
        <h3 className="mb-4 text-sm font-semibold">Connected Accounts</h3>
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="font-semibold">Gmail (OAuth 2.0)</p>
              <p className="text-muted-foreground">
                {state.emailConnection.connected ? state.emailConnection.email : "Not connected"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={state.emailConnection.connected ? "success" : "neutral"}>
                {state.emailConnection.connected ? "Active" : "Off"}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toggleEmailConnection(!state.emailConnection.connected)}
              >
                {state.emailConnection.connected ? "Disconnect" : "Connect"}
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <h3 className="mb-4 text-sm font-semibold">Notifications</h3>
        <div className="space-y-3 text-xs">
          {(
            [
              ["emailEnabled", "Email notifications"],
              ["pushEnabled", "Push notifications"],
              ["taskReminders", "Task due reminders"],
              ["eventReminders", "Upcoming event alerts"],
              ["budgetAlerts", "Budget threshold alerts"],
              ["weeklyDigest", "Weekly summary digest"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center justify-between rounded-lg border border-border p-3">
              <span className="font-medium">{label}</span>
              <input
                type="checkbox"
                checked={state.notificationPrefs[key]}
                onChange={(e) => updateNotificationPrefs({ [key]: e.target.checked })}
                className="h-4 w-4 accent-[#6366F1]"
              />
            </label>
          ))}
        </div>
      </Card>

      {/* Privacy & Data Controls */}
      <Card>
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <Shield className="h-4 w-4 text-success" /> Privacy &amp; Data Controls
        </h3>
        <label className="mb-4 flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-border p-3 text-xs">
          <div>
            <p className="font-medium">Allow private data for AI model training</p>
            <p className="mt-0.5 text-muted-foreground">
              Off by default. Your emails and documents are never used to train models without explicit consent.
            </p>
          </div>
          <input
            type="checkbox"
            checked={state.user.aiTrainingConsent}
            onChange={(e) => updateUser({ aiTrainingConsent: e.target.checked })}
            className="mt-1 h-4 w-4 accent-[#6366F1]"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" /> Export data (JSON)
          </Button>
          <Button variant="outline" size="sm" onClick={resetDemoData}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset demo data
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => notify("Account deletion requires confirmation on a connected backend.")}
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete account
          </Button>
        </div>
      </Card>
    </div>
  );
}
