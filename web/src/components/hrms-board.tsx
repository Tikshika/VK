"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { addEmployee, decideLeaveAction } from "@/app/actions/actions";
import { Icon, StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";
import { formatLeaveRange, formatTime } from "@/lib/dates";
import type { EmployeeToday, LeaveRequest, Shift } from "@/lib/types";

type Tab = "all" | "in" | "out";

export function EmployeeTable({ employees }: { employees: EmployeeToday[] }) {
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const loggedIn = employees.filter((e) => e.checkIn).length;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter(
      (e) =>
        (tab === "all" || (tab === "in" ? e.checkIn : !e.checkIn)) &&
        (!q || `${e.code} ${e.name} ${e.roleTitle}`.toLowerCase().includes(q)),
    );
  }, [employees, tab, query]);

  const tabs: [Tab, string][] = [
    ["all", `All (${employees.length})`],
    ["in", `Logged In (${loggedIn})`],
    ["out", `Not Logged In (${employees.length - loggedIn})`],
  ];

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-outline-variant p-4 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Login status" className="-mx-1 flex gap-2 overflow-x-auto px-1">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className="chip shrink-0">
              {label}
            </button>
          ))}
        </div>
        <label className="relative block lg:w-72">
          <span className="sr-only">Search employee</span>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or ID..." className="field pl-10" />
        </label>
      </div>

      {rows.length === 0 ? (
        <p className="p-8 text-center text-on-surface-variant">No employees match this filter. Clear the search to view all staff.</p>
      ) : (
        <>
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="bg-surface-container text-xs uppercase tracking-wide text-on-surface-variant">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Emp ID</th>
                <th className="px-4 py-2.5 font-semibold">Employee &amp; Role</th>
                <th className="px-4 py-2.5 font-semibold">Shift</th>
                <th className="px-4 py-2.5 font-semibold">Check-In</th>
                <th className="px-4 py-2.5 font-semibold">Login Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {rows.map((e) => (
                <tr key={e.id} className="transition-colors duration-100 hover:bg-surface-low">
                  <td className="mono px-4 py-3 text-[13px]">
                    <Link href={`/admin/hrms/${e.code}`} className="text-brand-navy hover:underline">{e.code}</Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block font-semibold text-primary">{e.name}</span>
                    <span className="text-xs text-on-surface-variant">{e.roleTitle}</span>
                  </td>
                  <td className="px-4 py-3">{e.shift === "General" ? "General" : `Shift ${e.shift}`}</td>
                  <td className="mono px-4 py-3 text-[13px]">{formatTime(e.checkIn)}</td>
                  <td className="px-4 py-3"><LoginBadge loggedIn={!!e.checkIn} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y divide-outline-variant md:hidden">
            {rows.map((e) => (
              <li key={e.id}>
                <Link href={`/admin/hrms/${e.code}`} className="flex items-center justify-between gap-3 p-4">
                  <span className="min-w-0">
                    <span className="block font-semibold text-primary">{e.name}</span>
                    <span className="block truncate text-xs text-on-surface-variant">
                      {e.roleTitle} • {e.shift === "General" ? "General" : `Shift ${e.shift}`}
                    </span>
                    <span className="mono text-xs text-on-surface-variant">{e.code} • {formatTime(e.checkIn)}</span>
                  </span>
                  <LoginBadge loggedIn={!!e.checkIn} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function LoginBadge({ loggedIn }: { loggedIn: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-sm px-2 py-0.5 text-xs font-medium ${
        loggedIn ? "bg-success-container text-success" : "bg-surface-high text-on-surface-variant"
      }`}
    >
      <span className={`size-1.5 rounded-full ${loggedIn ? "bg-success" : "bg-outline"}`} />
      {loggedIn ? "Logged In" : "Not Logged In"}
    </span>
  );
}

export function LeavePanel({ leaves }: { leaves: LeaveRequest[] }) {
  return (
    <aside>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-primary">Leave Requests</h2>
        <span className="mono rounded-sm bg-secondary-container px-2 py-0.5 text-xs text-on-secondary-container">{leaves.length}</span>
      </div>
      {leaves.length === 0 ? (
        <p className="card p-4 text-sm text-on-surface-variant">No leave requests are awaiting approval.</p>
      ) : (
        <ul className="space-y-3">
          {leaves.map((l) => (
            <LeaveCard key={l.id} leave={l} />
          ))}
        </ul>
      )}
    </aside>
  );
}

function LeaveCard({ leave }: { leave: LeaveRequest }) {
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const decide = (s: "approved" | "declined") =>
    start(async () => setResult(await decideLeaveAction(leave.id, s)));

  return (
    <li className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="block font-semibold text-primary">{leave.name}</span>
          <span className="mono text-xs text-on-surface-variant">
            {leave.empCode} • {leave.shift === "General" ? "General" : `Shift ${leave.shift}`}
          </span>
        </div>
        <span
          className={`rounded-sm px-2 py-0.5 text-xs font-medium ${
            !result ? "bg-tertiary-container text-on-tertiary-container" : result.ok && result.message === "Approved" ? "bg-secondary-container text-primary" : "bg-error-container text-on-error-container"
          }`}
        >
          {result?.ok ? result.message : "Pending"}
        </span>
      </div>
      <p className="mt-2 text-sm text-on-surface-variant">
        {leave.type} • {formatLeaveRange(leave.start, leave.end)} ({leave.days} {leave.days === 1 ? "day" : "days"})
      </p>
      {result && !result.ok && <p role="alert" className="mt-2 text-sm text-error">{result.message}</p>}
      {!result?.ok && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" disabled={pending} onClick={() => decide("approved")} className="btn-primary !min-h-10">Approve</button>
          <button type="button" disabled={pending} onClick={() => decide("declined")} className="btn-secondary !min-h-10">Decline</button>
        </div>
      )}
    </li>
  );
}

export function AddEmployee({ shifts, workstations }: { shifts: Shift[]; workstations: string[] }) {
  const [open, setOpen] = useState(false);
  const { state, pending, ref, onSubmit } = useServerForm(addEmployee);

  return (
    <>
      <button type="button" className="btn-primary" onClick={() => setOpen(true)}>
        <Icon name="person_add" /> Add Employee
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Add employee">
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-xl bg-surface-lowest p-5 shadow-overlay sm:rounded-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-primary">Add Employee</h2>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="flex size-10 items-center justify-center rounded-md hover:bg-surface-container">
                <Icon name="close" />
              </button>
            </div>
            <form ref={ref} onSubmit={onSubmit} className="space-y-4">
              <label className="block">
                <span className="field-label">Full name</span>
                <input name="name" required maxLength={120} className="field" placeholder="e.g. R. Murugan" />
              </label>
              <label className="block">
                <span className="field-label">Role</span>
                <input name="roleTitle" required maxLength={120} className="field" placeholder="e.g. Power Press Operator (250T)" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="field-label">Shift</span>
                  <select name="shift" className="field">
                    {shifts.map((s) => <option key={s.code} value={s.code}>{s.label} ({s.start}–{s.end})</option>)}
                  </select>
                </label>
                <label>
                  <span className="field-label">Workstation</span>
                  <select name="workstation" className="field">
                    <option value="">Not assigned</option>
                    {workstations.map((w) => <option key={w}>{w}</option>)}
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="field-label">Phone</span>
                <input name="phone" type="tel" maxLength={30} inputMode="tel" className="field mono" placeholder="+91 98400 00000" />
              </label>
              <StatusMessage state={state} />
              <div className="flex justify-end gap-2">
                <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>Close</button>
                <SubmitButton pending={pending}>Add Employee</SubmitButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
