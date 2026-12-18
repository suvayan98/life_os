"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronDown,
  Lock,
  Mail,
  Moon,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Wallet,
} from "lucide-react";
import { Button, Badge } from "@/components/ui/primitives";

const FAQS = [
  {
    q: "How does LifeOS protect my emails and documents?",
    a: "We use Google OAuth 2.0 (never your password), encrypt OAuth tokens at rest, isolate every user's data server-side, and never use private emails or documents to train AI models without explicit opt-in consent.",
  },
  {
    q: "Will SnapPlan or Smart Inbox create calendar events without asking?",
    a: "Never by default. SnapPlan always shows a structured preview with confidence indicators and asks for confirmation. Smart Inbox defaults to manual review mode and lets you switch to automatic mode whenever you want.",
  },
  {
    q: "Can I export or delete my data?",
    a: "Yes. You can export your workspace as JSON or disconnect accounts and delete your data directly from Settings at any time.",
  },
  {
    q: "Who is LifeOS designed for?",
    a: "Anyone juggling schedules, finances, habits, and documents — students, professionals, freelancers, founders, and families.",
  },
];

export default function LandingPage() {
  const { theme, setTheme } = useTheme();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-xs font-bold text-accent-foreground">
              L
            </div>
            <span className="text-[15px] font-semibold tracking-tight">LifeOS</span>
          </Link>

          <nav className="hidden items-center gap-6 text-[13px] font-medium text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#automation" className="hover:text-foreground transition-colors">SnapPlan</a>
            <a href="#security" className="hover:text-foreground transition-colors">Security</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 dark:hidden" />
              <Moon className="hidden h-4 w-4 dark:block" />
            </Button>
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:px-6 md:pt-24">
        <div className="mx-auto max-w-3xl animate-fade-in-up">
          <Badge variant="accent" className="mb-5">
            Everything in your life, intelligently organized.
          </Badge>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl sm:leading-[1.08]">
            Your life, finally in sync.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
            One intelligent space to organize your tasks, money, schedule, and everyday life.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup">
              <Button size="lg">
                Get Started <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg">
                Explore LifeOS
              </Button>
            </Link>
          </div>
        </div>

        {/* Product Dashboard Preview */}
        <div className="mx-auto mt-14 max-w-5xl rounded-2xl border border-border bg-card p-3 sm:p-4 animate-fade-in-up">
          <div className="flex items-center gap-1.5 border-b border-border pb-3">
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-border" />
            <span className="ml-3 text-[11px] text-muted-foreground">app.lifeos.ai / overview</span>
          </div>
          <div className="mt-4 grid gap-4 text-left md:grid-cols-3">
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Today&apos;s Focus</span>
                <CalendarCheck className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums">5 tasks · 3 events</p>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  <span>Design Sync with Maya & Leo</span>
                  <span className="ml-auto text-muted-foreground tabular-nums">10:30</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-warning" />
                  <span>Quarterly tax voucher</span>
                  <span className="ml-auto text-muted-foreground tabular-nums">13:00</span>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Monthly Cashflow</span>
                <Wallet className="h-4 w-4 text-success" />
              </div>
              <p className="mt-2 text-2xl font-semibold tabular-nums">+$7,066</p>
              <p className="mt-1 text-xs text-muted-foreground">
                $10,250 income · $3,184 spent · 68.9% saved
              </p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted">
                <div className="h-full w-[68%] rounded-full bg-accent" />
              </div>
            </div>
            <div className="rounded-xl border border-border bg-background/60 p-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>LifeAI Suggestion</span>
                <Sparkles className="h-4 w-4 text-accent" />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-foreground">
                You have a 90-minute open block after 2 PM today. Move your roadmap deck review there
                and clear 3 pending Smart Inbox events before your flight on Friday.
              </p>
              <p className="mt-3 text-[11px] font-medium text-accent">Open Assistant →</p>
            </div>
          </div>
        </div>
      </section>

      {/* 1. Everything in one place */}
      <section id="features" className="border-t border-border bg-card/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">Unified OS</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Everything in one place</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Replace fragmented calendars, spreadsheets, note apps, and sticky reminders with one calm workspace.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Sparkles, title: "LifeAI Assistant", desc: "Ask about your schedule, spending, or open tasks with grounded, distraction-free replies." },
              { icon: ScanLine, title: "SnapPlan OCR", desc: "Upload screenshots, invitations, or boarding passes and turn them into verified calendar events." },
              { icon: Mail, title: "Smart Inbox", desc: "Connect Gmail via OAuth to surface meetings, flights, hotels, and deadlines for review." },
              { icon: Wallet, title: "Money Manager", desc: "Track income, expenses, budgets, and savings goals with crisp, readable visualizations." },
              { icon: Target, title: "Habits & Goals", desc: "Build lasting routines with streaks, completion grids, and minimal progress indicators." },
              { icon: ShieldCheck, title: "Documents & Notes", desc: "Store important files with expiry reminders alongside Markdown notes linked together." },
            ].map((item) => (
              <div key={item.title} className="surface-card p-5 transition-colors hover:border-accent/40">
                <item.icon className="h-5 w-5 text-accent" />
                <h3 className="mt-4 text-sm font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Meet your personal AI assistant */}
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">LifeAI</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">Meet your personal AI assistant</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Context-aware help across your day. Plan priorities, check monthly budgets, summarize
              upcoming commitments, or extract important dates from an uploaded image.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> &ldquo;Plan my day.&rdquo;</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> &ldquo;How much did I spend this month?&rdquo;</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-success" /> &ldquo;Summarize my upcoming events.&rdquo;</li>
            </ul>
          </div>
          <div className="surface-card space-y-3 p-5">
            <div className="ml-auto max-w-[85%] rounded-xl bg-accent px-4 py-2.5 text-xs text-accent-foreground">
              How much did I spend on groceries this month?
            </div>
            <div className="max-w-[90%] rounded-xl border border-border bg-background px-4 py-3 text-xs leading-relaxed">
              You&apos;ve spent <strong className="tabular-nums">$267.50</strong> on Groceries across 2
              transactions (Whole Foods &amp; Trader Joe&apos;s), which is <strong>44.6%</strong> of your
              $600 monthly budget.
            </div>
          </div>
        </div>
      </section>

      {/* 3. Turn emails and screenshots into calendar events */}
      <section id="automation" className="border-t border-border bg-card/40 py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-2">
          <div className="surface-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold">Extracted Event Preview</span>
              <Badge variant="success">94% confidence</Badge>
            </div>
            <div className="rounded-xl border border-border bg-background p-4 text-xs space-y-1.5">
              <p className="font-semibold text-sm text-foreground">Design Leadership Roundtable</p>
              <p className="text-muted-foreground">Date: Dec 23 · 16:00 – 17:30</p>
              <p className="text-muted-foreground">Location: SoHo Loft, New York</p>
              <p className="text-muted-foreground">Source: events@figma.com</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" className="flex-1">Approve &amp; Add</Button>
              <Button size="sm" variant="outline" className="flex-1">Dismiss</Button>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">SnapPlan &amp; Smart Inbox</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Turn emails and screenshots into calendar events
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Drop in an invitation, flight confirmation, timetable, or let Smart Inbox scan incoming
              bookings. LifeOS flags uncertain fields and never invents missing dates or times.
            </p>
          </div>
        </div>
      </section>

      {/* 4 & 5. Understand finances & Build better habits */}
      <section className="py-20">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:grid-cols-2">
          <div className="surface-card p-6">
            <Wallet className="h-5 w-5 text-accent" />
            <h3 className="mt-4 text-xl font-semibold tracking-tight">Understand your finances</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              See your balance, monthly savings rate, category budgets, and spending comparisons at a
              glance with clean, readable Recharts visualizations.
            </p>
          </div>
          <div className="surface-card p-6">
            <Target className="h-5 w-5 text-success" />
            <h3 className="mt-4 text-xl font-semibold tracking-tight">Build better habits</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Track daily and weekly routines with quiet visual streaks, completion calendars, and
              annual goals — no gamified clutter.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Privacy and security */}
      <section id="security" className="border-t border-border bg-card/40 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">Trust &amp; Privacy</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">Built for private, personal data</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Your emails, finances, and documents belong solely to you. Zero password storage,
                encrypted OAuth tokens, signed file URLs, and full export/delete controls.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {["OAuth 2.0 only", "Fernet encryption", "User data isolation", "No silent AI training"].map(
                (label) => (
                  <div key={label} className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 font-medium">
                    <Lock className="h-3.5 w-3.5 text-success" />
                    {label}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Pricing */}
      <section id="pricing" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Simple, transparent pricing</h2>
            <p className="mt-2 text-sm text-muted-foreground">Start free. Upgrade when you want unlimited automation.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                name: "Personal",
                price: "$0",
                desc: "Everything you need to organize daily tasks, habits, and notes.",
                features: ["Smart Planner & tasks", "Money Manager basics", "Habits & goals", "10 SnapPlan scans / mo"],
                cta: "Start Free",
                highlighted: false,
              },
              {
                name: "Pro",
                price: "$12",
                desc: "For professionals and founders who want full AI & inbox automation.",
                features: ["Unlimited LifeAI assistant", "Unlimited SnapPlan OCR", "Smart Inbox Gmail sync", "Document AI summaries"],
                cta: "Get Started",
                highlighted: true,
              },
              {
                name: "Family",
                price: "$24",
                desc: "Coordinate shared schedules, budgets, and documents for up to 5 members.",
                features: ["Up to 5 private workspaces", "Shared calendars & reminders", "Household budgets", "Priority support"],
                cta: "Try Family",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`surface-card flex flex-col justify-between p-6 ${
                  plan.highlighted ? "border-accent ring-1 ring-accent/20" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{plan.name}</h3>
                    {plan.highlighted && <Badge variant="accent">Popular</Badge>}
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-semibold tabular-nums">{plan.price}</span>
                    <span className="text-xs text-muted-foreground">/ month</span>
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">{plan.desc}</p>
                  <ul className="mt-5 space-y-2 text-xs">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-success" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/signup" className="mt-6">
                  <Button variant={plan.highlighted ? "primary" : "outline"} className="w-full">
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section id="faq" className="border-t border-border bg-card/40 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-semibold tracking-tight">Frequently asked questions</h2>
          <div className="mt-8 space-y-2.5">
            {FAQS.map((item, idx) => (
              <div key={item.q} className="surface-card overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-muted-foreground transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="border-t border-border px-5 py-3.5 text-xs leading-relaxed text-muted-foreground">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Footer */}
      <footer className="border-t border-border py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-accent text-[11px] font-bold text-accent-foreground">
              L
            </div>
            <span className="font-semibold text-foreground">LifeOS</span>
            <span>· Everything in your life, intelligently organized.</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <Link href="/login" className="hover:text-foreground">Sign in</Link>
            <a href="#security" className="hover:text-foreground">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
