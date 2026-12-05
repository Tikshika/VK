import Link from "next/link";
import type { Metadata } from "next";
import { AdminNav } from "@/components/admin-nav";
import { AttendanceForm } from "@/components/attendance-form";
import { Icon, Logo } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { formatDay, formatLongDate, formatTime, todayIST } from "@/lib/dates";
import { WORKSTATIONS } from "@/lib/demo-store";
import { getEmployeeById, getTodayRecord, listRecentAttendance, listShifts } from "@/lib/hrms";

export const metadata: Metadata = { title: "Daily Attendance", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const user = await requireUser();
  const employee = user.employeeId ? await getEmployeeById(user.employeeId) : null;
  const isAdmin = user.role === "admin";
  const [shifts, recent, todayRec] = await Promise.all([
    listShifts(),
    employee ? listRecentAttendance(employee.id) : Promise.resolve([]),
    employee ? getTodayRecord(employee.id) : Promise.resolve(null),
  ]);
  const status = todayRec?.checkOut ? "Clocked Out" : todayRec?.checkIn ? "Logged In" : "Not Logged In";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface-lowest">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-md bg-brand-navy text-on-primary"><Logo /></span>
            <span className="flex flex-col leading-tight">
              <span className="font-display text-base font-bold text-primary sm:text-lg">VK INDUSTRIES • Employee</span>
              <span className="hidden text-xs text-on-surface-variant sm:block">Daily Attendance Check-In</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="mono hidden text-xs text-on-surface-variant sm:block">{formatLongDate()}</span>
            {isAdmin && (
              <Link href="/admin/hrms" className="btn-secondary !min-h-10 !px-3">
                <Icon name="dashboard" /> <span className="hidden sm:inline">HRMS Dashboard</span>
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">Submit Daily Attendance</h1>
                <p className="text-on-surface-variant">Log your daily shift check-in or check-out for the Melrosapuram plant.</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-outline-variant bg-secondary-container/40 px-2.5 py-1 text-xs font-semibold text-primary">
                <Icon name="schedule" className="!text-base" /> {status}
              </span>
            </div>
            <AttendanceForm
              key={employee?.id ?? "none"}
              employee={employee}
              shifts={shifts}
              workstations={WORKSTATIONS}
              canEditEmployee={isAdmin}
              today={todayIST()}
            />
          </section>
          <aside>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-primary">Your Recent Check-Ins</h2>
              {employee && <span className="mono text-xs text-on-surface-variant">{employee.code}</span>}
            </div>
            {recent.length === 0 ? (
              <p className="card p-4 text-sm text-on-surface-variant">No earlier check-ins yet. Your last three shifts will appear here.</p>
            ) : (
              <ul className="space-y-3">
                {recent.map((r) => (
                  <li key={r.date} className="card flex items-center justify-between gap-3 p-4">
                    <div>
                      <span className="block font-semibold text-primary">{formatDay(r.date, { weekday: "short", month: "short", day: "2-digit" })}</span>
                      <span className="text-xs text-on-surface-variant">{r.shift === "General" ? "General" : `Shift ${r.shift}`}{r.workstation ? ` • ${r.workstation}` : ""}</span>
                    </div>
                    <div className="text-right">
                      <span className="mono block text-xs">{formatTime(r.checkIn)} – {formatTime(r.checkOut)}</span>
                      <span className="text-xs text-success">Logged</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </main>
      {isAdmin && <div className="h-16 md:hidden"><AdminNav /></div>}
    </>
  );
}
