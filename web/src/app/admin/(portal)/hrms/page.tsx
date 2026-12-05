import { AddEmployee, EmployeeTable, LeavePanel } from "@/components/hrms-board";
import { WORKSTATIONS } from "@/lib/demo-store";
import { computeStats, listEmployeesToday, listPendingLeaves, listShifts } from "@/lib/hrms";

export const metadata = { title: "HRMS & Attendance" };

export default async function HrmsPage() {
  const [employees, leaves, shifts] = await Promise.all([listEmployeesToday(), listPendingLeaves(), listShifts()]);
  const stats = computeStats(employees, leaves.length);
  const active = shifts.find((s) => {
    const h = Number(new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hour12: false }));
    return s.code !== "General" && h >= Number(s.start.slice(0, 2)) && h < Number(s.end.slice(0, 2));
  });

  const cards = [
    { label: "Total Staff", value: String(stats.totalStaff), sub: `${stats.shopFloor} Shop Floor • ${stats.office} Admin` },
    { label: "Present Today", value: String(stats.present), sub: `${stats.attendanceRate}% attendance rate` },
    { label: "Active Shift", value: active?.label ?? "Off-shift", sub: active ? `${active.start} – ${active.end} IST` : "General shift only" },
    { label: "Leave Requests", value: String(stats.pendingLeaves), sub: "Awaiting approval" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">HRMS &amp; Plant Attendance</h1>
          <p className="text-on-surface-variant">Daily shop-floor shift roster, check-ins, and leave approvals for Melrosapuram Unit.</p>
        </div>
        <AddEmployee shifts={shifts} workstations={WORKSTATIONS} />
      </div>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card p-4">
            <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">{c.label}</span>
            <span className="mono mt-1 block text-2xl text-primary">{c.value}</span>
            <span className="text-xs text-on-surface-variant">{c.sub}</span>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EmployeeTable employees={employees} />
        </div>
        <LeavePanel leaves={leaves} />
      </div>
    </div>
  );
}
