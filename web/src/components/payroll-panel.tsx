"use client";

import { useState, useTransition } from "react";
import { sendPayslipAction } from "@/app/actions/actions";
import { StatusMessage } from "@/components/ui";
import { Icon } from "@/components/ui";
import { formatINR, monthLabel } from "@/lib/dates";
import type { ActionState, Payroll } from "@/lib/types";

export function PayrollPanel({ code, payroll }: { code: string; payroll: Payroll[] }) {
  const [period, setPeriod] = useState(payroll[0]?.period ?? "");
  const [toast, setToast] = useState<ActionState>(null);
  const [pending, start] = useTransition();
  const p = payroll.find((x) => x.period === period);

  if (!p) {
    return <p className="card p-6 text-on-surface-variant">No payroll has been generated for this employee yet.</p>;
  }

  const send = () => start(async () => setToast(await sendPayslipAction(code, p.period)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <label>
          <span className="sr-only">Payroll month</span>
          <select
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value);
              setToast(null);
            }}
            className="field sm:w-48"
          >
            {payroll.map((x) => (
              <option key={x.period} value={x.period}>{monthLabel(x.period)}</option>
            ))}
          </select>
        </label>
        <button type="button" className="btn-primary" disabled={pending} onClick={send}>
          <Icon name="send" /> {pending ? "Sending…" : "Send Payslip"}
        </button>
      </div>
      <StatusMessage state={toast} />

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold text-primary">Payroll Summary — {monthLabel(p.period)}</h2>
          <span className="rounded-sm bg-success-container px-2 py-0.5 text-xs font-medium text-success">
            {p.paymentStatus === "paid" ? "Paid" : "Pending"} • {p.paymentMode}
          </span>
        </div>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <Block title="Earnings" rows={[
            [`Basic Wage (${p.workingDays} days)`, formatINR(p.basicWage)],
            [`Overtime (${p.overtimeHours} hrs)`, formatINR(p.overtimePay)],
            ["Shift Allowance", formatINR(p.shiftAllowance)],
          ]} />
          <Block title="Deductions" rows={[
            ["EPF Contribution", `-${formatINR(p.epf)}`],
            ["ESI Statutory", `-${formatINR(p.esi)}`],
          ]} />
        </div>
        <div className="mt-5 flex items-center justify-between rounded-lg bg-primary px-4 py-3 text-on-primary">
          <span className="font-semibold">Net Payable</span>
          <span className="mono text-xl">{formatINR(p.netPay)}</span>
        </div>
        {p.payslipSentAt && (
          <p className="mt-2 text-xs text-on-surface-variant">Payslip last sent {new Date(p.payslipSentAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}.</p>
        )}
      </section>
    </div>
  );
}

function Block({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div>
      <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{title}</span>
      <dl className="mt-2 divide-y divide-outline-variant">
        {rows.map(([l, v]) => (
          <div key={l} className="flex justify-between gap-3 py-2 text-sm">
            <dt>{l}</dt>
            <dd className="mono text-[13px]">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
