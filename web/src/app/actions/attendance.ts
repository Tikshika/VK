"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import {
  applyLeave,
  clockIn,
  clockOut,
  getEmployeeByCode,
  listShifts,
} from "@/lib/hrms";
import { formatTime, todayIST } from "@/lib/dates";
import type { ActionState } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fail = (message: string): ActionState => ({ ok: false, message });

export async function submitAttendance(_: ActionState, fd: FormData): Promise<ActionState> {
  const user = await requireUser();
  const code = str(fd, "empId").toUpperCase();
  const action = str(fd, "action");
  const shift = str(fd, "shift");
  const workstation = str(fd, "workstation");
  const note = str(fd, "note");

  const employee = await getEmployeeByCode(code);
  if (!employee) return fail(`No employee found with ID ${code || "(blank)"}.`);
  // Non-admins may only submit for their own linked employee record.
  if (user.role !== "admin" && user.employeeId !== employee.id) return fail("You can only submit your own attendance.");
  if (note.length > 500) return fail("Shift note must be under 500 characters.");

  try {
    if (action === "in") {
      if (!(await listShifts()).some((s) => s.code === shift)) return fail("Select a valid shift.");
      const at = await clockIn(employee, shift, workstation, note);
      revalidatePath("/admin/hrms");
      return { ok: true, message: `Clock In recorded for ${employee.code} (${employee.name}) at ${formatTime(at)} IST.` };
    }
    if (action === "out") {
      const at = await clockOut(employee);
      revalidatePath("/admin/hrms");
      return { ok: true, message: `Clock Out recorded for ${employee.code} (${employee.name}) at ${formatTime(at)} IST.` };
    }
    if (action === "leave") {
      const type = str(fd, "leaveType") === "Medical Leave" ? "Medical Leave" : "Casual Leave";
      const start = str(fd, "leaveStart");
      const end = str(fd, "leaveEnd") || start;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) return fail("Choose the leave start and end dates.");
      if (start < todayIST() || end < start) return fail("Leave dates must be today or later, and the end date cannot precede the start date.");
      await applyLeave(employee, type, start, end, note);
      revalidatePath("/admin/hrms");
      return { ok: true, message: `${type} request submitted for ${employee.code} (${employee.name}). Awaiting approval.` };
    }
    return fail("Choose Clock In, Clock Out or Apply Leave.");
  } catch (e) {
    return fail(e instanceof Error ? e.message : "Could not record attendance.");
  }
}
