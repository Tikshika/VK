"use client";

import type { ActionState } from "@/lib/types";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 5L8.5 19H11L16.5 5H13.8L9.75 15.6L5.7 5H3Z" fill="currentColor" />
      <path
        d="M17.5 5V19H20V13.2L22.5 19H24V16.8L21.2 11.4L24 5H21.6L20 9.4V5H17.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SubmitButton({
  children,
  icon,
  pending = false,
  className = "btn-primary",
}: {
  children: React.ReactNode;
  icon?: string;
  pending?: boolean;
  className?: string;
}) {
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending}>
      {icon && <Icon name={pending ? "progress_activity" : icon} className={pending ? "animate-spin" : ""} />}
      {pending ? "Please wait…" : children}
    </button>
  );
}

export function StatusMessage({ state }: { state: ActionState }) {
  if (!state) return null;
  return (
    <div
      role={state.ok ? "status" : "alert"}
      className={`flex items-start gap-2 rounded border px-3 py-2.5 text-sm ${
        state.ok
          ? "border-success/30 bg-success-container text-success"
          : "border-error/30 bg-error-container text-on-error-container"
      }`}
    >
      <Icon name={state.ok ? "check_circle" : "error"} className="mt-0.5 shrink-0" />
      <span>{state.message}</span>
    </div>
  );
}
