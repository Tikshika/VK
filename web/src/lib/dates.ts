const IST = "Asia/Kolkata";

export function todayIST(now = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: IST });
}

export function formatTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleTimeString("en-IN", {
    timeZone: IST,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function parseDay(day: string): Date {
  return new Date(`${day}T00:00:00+05:30`);
}

export function formatDay(day: string, opts: Intl.DateTimeFormatOptions): string {
  return parseDay(day).toLocaleDateString("en-IN", { timeZone: IST, ...opts });
}

export function formatLongDate(now = new Date()): string {
  return now.toLocaleDateString("en-US", {
    timeZone: IST,
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatLeaveRange(start: string, end: string): string {
  const s = formatDay(start, { month: "short", day: "2-digit" });
  if (start === end) return s;
  return `${s} – ${formatDay(end, { month: "short", day: "2-digit" })}`;
}

export function inclusiveDays(start: string, end: string): number {
  return Math.round((parseDay(end).getTime() - parseDay(start).getTime()) / 86_400_000) + 1;
}

export function monthLabel(period: string): string {
  return formatDay(period, { month: "long", year: "numeric" });
}

export function formatINR(n: number): string {
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}
