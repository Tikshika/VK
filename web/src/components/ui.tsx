"use client";

import type { ActionState } from "@/lib/types";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}

// VKI monogram with the oval swoosh, as printed on the VK Industries card.
export function Logo({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 64" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M2 36a58 26 0 1 0 116 0a58 26 0 1 0 -116 0ZM8 31a52 21 0 1 0 104 0a52 21 0 1 0 -104 0Z"
      />
      <path d="M10 12H28V14.5H25.5L35 40L43.5 14.5H40.5V12H53V14.5H50L38.5 48H31.5L18 14.5H10Z" />
      <path d="M57 12H73V14.5H69V28L80 14.5H77V12H91V14.5H87L76 26L90 45.5H93V48H78V45.5H80L71 32L69 34V45.5H73V48H57V45.5H60V14.5H57Z" />
      <path d="M98 12H112V14.5H108V45.5H112V48H98V45.5H102V14.5H98Z" />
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
