export function parseReminderDueDate(dueAt: string): Date | null {
  if (!dueAt) return null;

  // Handle seed format: "YYYY-MM-DD · HH:MM"
  const dotMatch = dueAt.match(/^(\d{4}-\d{2}-\d{2})\s*[·•-]\s*(\d{2}:\d{2})$/);
  if (dotMatch) {
    const d = new Date(`${dotMatch[1]}T${dotMatch[2]}:00`);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // Handle standard ISO / datetime-local strings ("YYYY-MM-DDTHH:MM")
  const d = new Date(dueAt);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatReminderDue(dueAt: string): string {
  const parsed = parseReminderDueDate(dueAt);
  if (!parsed) return dueAt;

  const now = new Date();
  const isToday =
    parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate();

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow =
    parsed.getFullYear() === tomorrow.getFullYear() &&
    parsed.getMonth() === tomorrow.getMonth() &&
    parsed.getDate() === tomorrow.getDate();

  const timeStr = parsed.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Today · ${timeStr}`;
  if (isTomorrow) return `Tomorrow · ${timeStr}`;

  const dateStr = parsed.toLocaleDateString([], { month: "short", day: "numeric" });
  return `${dateStr} · ${timeStr}`;
}

export function playReminderChime(): void {
  if (typeof window === "undefined") return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 gentle triad
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.38);
    });
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1200);
  } catch {
    // Autoplay policy may block sound before user interaction
  }
}

export function sendBrowserNotification(title: string, body: string): boolean {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;
  try {
    new Notification(title, { body, tag: `lifeos-rem-${title}` });
    return true;
  } catch {
    return false;
  }
}
