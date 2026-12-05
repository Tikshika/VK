import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { SHIFTS, demo } from "@/lib/demo-store";
import { inclusiveDays, todayIST } from "@/lib/dates";
import type {
  AttendanceRecord,
  Employee,
  EmployeeToday,
  HrmsStats,
  LeaveRequest,
  LeaveStatus,
  NewEmployee,
  Payroll,
  Shift,
} from "@/lib/types";

type EmployeeRow = {
  id: string;
  emp_code: string;
  full_name: string;
  role_title: string;
  department: string;
  shift_code: string;
  workstation: string | null;
  phone: string | null;
  joined_on: string;
  status: "active" | "inactive";
  casual_leave_balance: number;
  medical_leave_balance: number;
  employee_certifications?: { name: string }[];
};

const mapEmployee = (r: EmployeeRow): Employee => ({
  id: r.id,
  code: r.emp_code,
  name: r.full_name,
  roleTitle: r.role_title,
  department: r.department,
  shift: r.shift_code,
  workstation: r.workstation,
  phone: r.phone,
  joinedOn: r.joined_on,
  status: r.status,
  casualLeave: r.casual_leave_balance,
  medicalLeave: r.medical_leave_balance,
  certifications: (r.employee_certifications ?? []).map((c) => c.name),
});

type AttendanceRow = {
  employee_id: string;
  work_date: string;
  shift_code: string;
  workstation: string | null;
  check_in: string | null;
  check_out: string | null;
};

const mapAttendance = (r: AttendanceRow): AttendanceRecord => ({
  date: r.work_date,
  shift: r.shift_code,
  workstation: r.workstation,
  checkIn: r.check_in,
  checkOut: r.check_out,
});

type LeaveRow = {
  id: string;
  employee_id: string;
  leave_type: LeaveRequest["type"];
  start_date: string;
  end_date: string;
  status: LeaveStatus;
  employees: { emp_code: string; full_name: string; shift_code: string } | null;
};

const mapLeave = (r: LeaveRow): LeaveRequest => ({
  id: r.id,
  employeeId: r.employee_id,
  empCode: r.employees?.emp_code ?? "",
  name: r.employees?.full_name ?? "",
  shift: r.employees?.shift_code ?? "",
  type: r.leave_type,
  start: r.start_date,
  end: r.end_date,
  days: inclusiveDays(r.start_date, r.end_date),
  status: r.status,
});

type PayrollRow = {
  period: string;
  days_worked: number;
  working_days: number;
  basic_wage: number;
  overtime_hours: number;
  overtime_pay: number;
  shift_allowance: number;
  epf: number;
  esi: number;
  net_pay: number;
  payment_status: "pending" | "paid";
  payment_mode: string;
  payslip_sent_at: string | null;
};

const mapPayroll = (r: PayrollRow): Payroll => ({
  period: r.period,
  daysWorked: r.days_worked,
  workingDays: r.working_days,
  basicWage: Number(r.basic_wage),
  overtimeHours: Number(r.overtime_hours),
  overtimePay: Number(r.overtime_pay),
  shiftAllowance: Number(r.shift_allowance),
  epf: Number(r.epf),
  esi: Number(r.esi),
  netPay: Number(r.net_pay),
  paymentStatus: r.payment_status,
  paymentMode: r.payment_mode,
  payslipSentAt: r.payslip_sent_at,
});

const at = (day: string, hhmm: string) => `${day}T${hhmm}:00+05:30`;

function shiftDay(day: string, delta: number): string {
  const d = new Date(`${day}T12:00:00+05:30`);
  d.setDate(d.getDate() + delta);
  return todayIST(d);
}

function seedDemoAttendance() {
  const store = demo();
  if (store.attendance.size) return;
  const today = todayIST();
  const put = (id: string, rec: AttendanceRecord) => {
    const list = store.attendance.get(id) ?? [];
    list.push(rec);
    store.attendance.set(id, list);
  };
  const todayIn: Record<string, string> = { "VK-EMP-004": "05:54", "VK-EMP-009": "08:52", "VK-EMP-012": "05:58" };
  for (const e of store.employees) {
    if (todayIn[e.code]) {
      put(e.code, { date: today, shift: e.shift, workstation: e.workstation, checkIn: at(today, todayIn[e.code]), checkOut: null });
    }
  }
  [["05:56", "14:05"], ["05:52", "14:00"], ["05:58", "14:10"]].forEach(([i, o], n) => {
    const day = shiftDay(today, -(n + 1));
    put("VK-EMP-004", { date: day, shift: "A", workstation: "250T Power Press #2", checkIn: at(day, i), checkOut: at(day, o) });
  });
}

export const SHOP_FLOOR_SHIFTS = ["A", "B"];

export async function listShifts(): Promise<Shift[]> {
  if (!isSupabaseConfigured()) return SHIFTS;
  const supabase = await createClient();
  const { data } = await supabase.from("shifts").select("code, label, start_time, end_time").order("start_time");
  return (data ?? []).map((s) => ({
    code: s.code,
    label: s.label,
    start: String(s.start_time).slice(0, 5),
    end: String(s.end_time).slice(0, 5),
  }));
}

export async function listEmployeesToday(): Promise<EmployeeToday[]> {
  if (!isSupabaseConfigured()) {
    seedDemoAttendance();
    const today = todayIST();
    return demo().employees.map((e) => {
      const rec = demo().attendance.get(e.id)?.find((a) => a.date === today);
      return { ...e, checkIn: rec?.checkIn ?? null, checkOut: rec?.checkOut ?? null };
    });
  }
  const supabase = await createClient();
  const [emps, att] = await Promise.all([
    supabase.from("employees").select("*, employee_certifications(name)").eq("status", "active").order("emp_code"),
    supabase.from("attendance_records").select("employee_id, check_in, check_out").eq("work_date", todayIST()),
  ]);
  const byEmp = new Map((att.data ?? []).map((a) => [a.employee_id, a]));
  return ((emps.data ?? []) as EmployeeRow[]).map((r) => {
    const a = byEmp.get(r.id);
    return { ...mapEmployee(r), checkIn: a?.check_in ?? null, checkOut: a?.check_out ?? null };
  });
}

export function computeStats(list: EmployeeToday[], pendingLeaves: number): HrmsStats {
  const shopFloor = list.filter((e) => SHOP_FLOOR_SHIFTS.includes(e.shift)).length;
  const present = list.filter((e) => e.checkIn).length;
  return {
    totalStaff: list.length,
    shopFloor,
    office: list.length - shopFloor,
    present,
    attendanceRate: list.length ? Math.round((present / list.length) * 1000) / 10 : 0,
    pendingLeaves,
  };
}

export async function listPendingLeaves(): Promise<LeaveRequest[]> {
  if (!isSupabaseConfigured()) return demo().leaves.filter((l) => l.status === "pending");
  const supabase = await createClient();
  const { data } = await supabase
    .from("leave_requests")
    .select("id, employee_id, leave_type, start_date, end_date, status, employees(emp_code, full_name, shift_code)")
    .eq("status", "pending")
    .order("created_at");
  return ((data ?? []) as unknown as LeaveRow[]).map(mapLeave);
}

export async function decideLeave(id: string, status: Exclude<LeaveStatus, "pending">, userId: string) {
  if (!isSupabaseConfigured()) {
    const leave = demo().leaves.find((l) => l.id === id && l.status === "pending");
    if (!leave) throw new Error("This leave request was already decided.");
    leave.status = status;
    if (status === "approved") {
      const e = demo().employees.find((x) => x.id === leave.employeeId);
      if (e) {
        const key = leave.type === "Casual Leave" ? "casualLeave" : "medicalLeave";
        e[key] = Math.max(0, e[key] - leave.days);
      }
    }
    return;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leave_requests")
    .update({ status, decided_by: userId, decided_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending")
    .select("employee_id, leave_type, start_date, end_date")
    .maybeSingle();
  if (error || !data) throw new Error("This leave request was already decided.");
  if (status === "approved") {
    const col = data.leave_type === "Casual Leave" ? "casual_leave_balance" : "medical_leave_balance";
    const { data: e } = await supabase.from("employees").select(col).eq("id", data.employee_id).single();
    const current = Number((e as unknown as Record<string, number> | null)?.[col] ?? 0);
    await supabase
      .from("employees")
      .update({ [col]: Math.max(0, current - inclusiveDays(data.start_date, data.end_date)) })
      .eq("id", data.employee_id);
  }
}

export async function getEmployeeByCode(code: string): Promise<Employee | null> {
  if (!isSupabaseConfigured()) return demo().employees.find((e) => e.code === code) ?? null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("employees")
    .select("*, employee_certifications(name)")
    .eq("emp_code", code)
    .maybeSingle();
  return data ? mapEmployee(data as EmployeeRow) : null;
}

export async function getEmployeeById(id: string): Promise<Employee | null> {
  if (!isSupabaseConfigured()) return demo().employees.find((e) => e.id === id) ?? null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("employees")
    .select("*, employee_certifications(name)")
    .eq("id", id)
    .maybeSingle();
  return data ? mapEmployee(data as EmployeeRow) : null;
}

export async function listPayroll(employeeId: string): Promise<Payroll[]> {
  if (!isSupabaseConfigured()) return demo().payroll.get(employeeId) ?? [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("payroll_records")
    .select("*")
    .eq("employee_id", employeeId)
    .order("period", { ascending: false })
    .limit(12);
  return ((data ?? []) as PayrollRow[]).map(mapPayroll);
}

export async function markPayslipSent(employeeId: string, period: string) {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    const rec = demo().payroll.get(employeeId)?.find((p) => p.period === period);
    if (!rec) throw new Error("No payroll record exists for this month.");
    rec.payslipSentAt = now;
    return;
  }
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payroll_records")
    .update({ payslip_sent_at: now })
    .eq("employee_id", employeeId)
    .eq("period", period)
    .select("period");
  if (error || !data?.length) throw new Error("No payroll record exists for this month.");
}

export async function listRecentAttendance(employeeId: string, limit = 3): Promise<AttendanceRecord[]> {
  if (!isSupabaseConfigured()) {
    seedDemoAttendance();
    return [...(demo().attendance.get(employeeId) ?? [])]
      .filter((a) => a.date < todayIST())
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, limit);
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("attendance_records")
    .select("employee_id, work_date, shift_code, workstation, check_in, check_out")
    .eq("employee_id", employeeId)
    .lt("work_date", todayIST())
    .order("work_date", { ascending: false })
    .limit(limit);
  return ((data ?? []) as AttendanceRow[]).map(mapAttendance);
}

export async function getTodayRecord(employeeId: string): Promise<AttendanceRecord | null> {
  const today = todayIST();
  if (!isSupabaseConfigured()) {
    seedDemoAttendance();
    return demo().attendance.get(employeeId)?.find((a) => a.date === today) ?? null;
  }
  const supabase = await createClient();
  const { data } = await supabase
    .from("attendance_records")
    .select("employee_id, work_date, shift_code, workstation, check_in, check_out")
    .eq("employee_id", employeeId)
    .eq("work_date", today)
    .maybeSingle();
  return data ? mapAttendance(data as AttendanceRow) : null;
}

export async function clockIn(e: Employee, shift: string, workstation: string, note: string): Promise<string> {
  const today = todayIST();
  const now = new Date().toISOString();
  if (await getTodayRecord(e.id)) throw new Error(`${e.code} is already clocked in today.`);
  if (!isSupabaseConfigured()) {
    const list = demo().attendance.get(e.id) ?? [];
    list.push({ date: today, shift, workstation, checkIn: now, checkOut: null });
    demo().attendance.set(e.id, list);
    return now;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("attendance_records").insert({
    employee_id: e.id,
    work_date: today,
    shift_code: shift,
    workstation,
    check_in: now,
    note: note || null,
  });
  if (error) throw new Error("Could not record attendance.");
  return now;
}

export async function clockOut(e: Employee): Promise<string> {
  const rec = await getTodayRecord(e.id);
  if (!rec?.checkIn) throw new Error(`${e.code} has not clocked in today.`);
  if (rec.checkOut) throw new Error(`${e.code} is already clocked out today.`);
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    rec.checkOut = now;
    return now;
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("attendance_records")
    .update({ check_out: now })
    .eq("employee_id", e.id)
    .eq("work_date", todayIST());
  if (error) throw new Error("Could not record attendance.");
  return now;
}

export async function applyLeave(e: Employee, type: LeaveRequest["type"], start: string, end: string, reason: string) {
  if (!isSupabaseConfigured()) {
    demo().leaves.push({
      id: `l${demo().leaves.length + 1}`,
      employeeId: e.id,
      empCode: e.code,
      name: e.name,
      shift: e.shift,
      type,
      start,
      end,
      days: inclusiveDays(start, end),
      status: "pending",
    });
    return;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("leave_requests").insert({
    employee_id: e.id,
    leave_type: type,
    start_date: start,
    end_date: end,
    reason: reason || null,
  });
  if (error) throw new Error("Could not submit the leave request.");
}

export async function createEmployee(input: NewEmployee): Promise<string> {
  if (!isSupabaseConfigured()) {
    const store = demo();
    const max = Math.max(0, ...store.employees.map((e) => Number(e.code.slice(-3))));
    const code = `VK-EMP-${String(max + 1).padStart(3, "0")}`;
    store.employees.push({
      id: code,
      code,
      name: input.name,
      roleTitle: input.roleTitle,
      department: "Sheet Metal Pressing Unit",
      shift: input.shift,
      workstation: input.workstation || null,
      phone: input.phone || null,
      joinedOn: todayIST(),
      status: "active",
      casualLeave: 12,
      medicalLeave: 6,
      certifications: [],
    });
    return code;
  }
  const supabase = await createClient();
  const { data: last } = await supabase
    .from("employees")
    .select("emp_code")
    .order("emp_code", { ascending: false })
    .limit(1)
    .maybeSingle();
  const next = Number(last?.emp_code?.slice(-3) ?? 0) + 1;
  const code = `VK-EMP-${String(next).padStart(3, "0")}`;
  const { error } = await supabase.from("employees").insert({
    emp_code: code,
    full_name: input.name,
    role_title: input.roleTitle,
    shift_code: input.shift,
    workstation: input.workstation || null,
    phone: input.phone || null,
  });
  if (error) throw new Error("Could not add the employee.");
  return code;
}
