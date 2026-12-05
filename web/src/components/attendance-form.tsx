"use client";

import { useState } from "react";
import { submitAttendance } from "@/app/actions/attendance";
import { StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";
import type { Employee, Shift } from "@/lib/types";

const ACTIONS = [
  ["in", "Clock In"],
  ["out", "Clock Out"],
  ["leave", "Apply Leave"],
] as const;

export function AttendanceForm({
  employee,
  shifts,
  workstations,
  canEditEmployee,
  today,
}: {
  employee: Employee | null;
  shifts: Shift[];
  workstations: string[];
  canEditEmployee: boolean;
  today: string;
}) {
  const { state, pending, ref, onSubmit } = useServerForm(submitAttendance, { resetOnSuccess: false });
  const [action, setAction] = useState<(typeof ACTIONS)[number][0]>("in");

  return (
    <form ref={ref} onSubmit={onSubmit} className="card space-y-5 p-5">
      <input type="hidden" name="action" value={action} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Employee ID</span>
          <input name="empId" required defaultValue={employee?.code ?? ""} readOnly={!canEditEmployee} placeholder="e.g. VK-EMP-004" className="field mono read-only:bg-surface-low" />
        </label>
        <label>
          <span className="field-label">Employee Name</span>
          <input value={employee?.name ?? ""} readOnly placeholder="Shown after submit" className="field read-only:bg-surface-low" />
        </label>
      </div>

      {action === "in" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="field-label">Assigned Shift</span>
            <select name="shift" defaultValue={employee?.shift} className="field">
              {shifts.map((s) => <option key={s.code} value={s.code}>{s.label} ({s.start} – {s.end})</option>)}
            </select>
          </label>
          <label>
            <span className="field-label">Workstation / Line</span>
            <select name="workstation" defaultValue={employee?.workstation ?? ""} className="field">
              <option value="">Not assigned</option>
              {workstations.map((w) => <option key={w}>{w}</option>)}
            </select>
          </label>
        </div>
      )}

      <div>
        <span className="field-label">Attendance Action</span>
        <div role="radiogroup" aria-label="Attendance action" className="grid grid-cols-3 gap-2">
          {ACTIONS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={action === key}
              onClick={() => setAction(key)}
              className={`btn border ${action === key ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest text-on-surface hover:border-brand-navy"} !px-2`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {action === "leave" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <label>
            <span className="field-label">Leave type</span>
            <select name="leaveType" className="field">
              <option>Casual Leave</option>
              <option>Medical Leave</option>
            </select>
          </label>
          <label>
            <span className="field-label">From</span>
            <input type="date" name="leaveStart" min={today} required className="field" />
          </label>
          <label>
            <span className="field-label">To</span>
            <input type="date" name="leaveEnd" min={today} className="field" />
          </label>
        </div>
      )}

      <label className="block">
        <span className="field-label">{action === "leave" ? "Reason (optional)" : "Shift Note (Optional)"}</span>
        <input name="note" maxLength={500} className="field" placeholder="e.g. Starting batch VK-PR-402 on Press #2" />
      </label>

      <SubmitButton pending={pending} className="btn-primary w-full">
        {action === "leave" ? "Submit Leave Request" : "Submit Daily Attendance"}
      </SubmitButton>
      <StatusMessage state={state} />
    </form>
  );
}
