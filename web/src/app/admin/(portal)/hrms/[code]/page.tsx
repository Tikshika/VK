import Link from "next/link";
import { notFound } from "next/navigation";
import { PayrollPanel } from "@/components/payroll-panel";
import { formatDay } from "@/lib/dates";
import { getEmployeeByCode, listPayroll } from "@/lib/hrms";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props) {
  return { title: `Employee ${(await params).code}` };
}

export default async function EmployeePage({ params }: Props) {
  const { code } = await params;
  const employee = await getEmployeeByCode(code);
  if (!employee) notFound();
  const payroll = await listPayroll(employee.id);
  const latest = payroll[0];
  const initials = employee.name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2);

  return (
    <div className="space-y-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-on-surface-variant">
        <Link href="/admin/hrms" className="hover:text-primary">HRMS &amp; Attendance</Link>
        <span>/</span>
        <span className="mono text-primary">{employee.code}</span>
      </nav>

      <section className="card flex items-center gap-4 p-5">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary-container font-display text-xl font-bold text-on-primary-container">
          {initials}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-semibold text-primary">{employee.name}</h1>
            <span className="rounded-sm bg-success-container px-2 py-0.5 text-xs font-medium capitalize text-success">
              {employee.status} • {employee.shift === "General" ? "General" : `Shift ${employee.shift}`}
            </span>
          </div>
          <p className="text-sm text-on-surface-variant">{employee.roleTitle} • {employee.department}</p>
          <p className="mono text-xs text-on-surface-variant">
            EMP ID: {employee.code} • Joined {formatDay(employee.joinedOn, { day: "2-digit", month: "short", year: "numeric" })}
            {employee.phone ? ` • ${employee.phone}` : ""}
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PayrollPanel code={employee.code} payroll={payroll} />
        </div>
        <section className="space-y-4">
          <div className="card p-5">
            <h2 className="text-xl font-semibold text-primary">Attendance &amp; Leave Balance</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              {[
                ["Days Present", latest ? `${latest.daysWorked} / ${latest.workingDays}` : "—"],
                ["Overtime Hours", latest ? `${latest.overtimeHours} hrs` : "—"],
                ["Casual Leave", `${employee.casualLeave} Left`],
                ["Medical Leave", `${employee.medicalLeave} Left`],
              ].map(([l, v]) => (
                <div key={l} className="rounded bg-surface-low p-3">
                  <dt className="text-xs text-on-surface-variant">{l}</dt>
                  <dd className="mono text-base text-primary">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="card p-5">
            <h3 className="text-lg font-semibold text-primary">Machine &amp; Safety Certifications</h3>
            {employee.certifications.length ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {employee.certifications.map((c) => (
                  <li key={c} className="rounded-sm bg-secondary-container/50 px-2 py-1 text-xs font-medium text-secondary">{c}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-on-surface-variant">No certifications recorded.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
