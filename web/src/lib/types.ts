export type Shift = { code: string; label: string; start: string; end: string };

export type SpecRow = { label: string; value: string };

export type Category = { slug: string; name: string };

export type Product = {
  id: string;
  slug: string;
  partCode: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  material: string;
  tolerance: string | null;
  summary: string;
  description: string;
  specs: SpecRow[];
  minOrderQty: number;
  imageUrl: string | null;
};

export type Client = {
  id: string;
  name: string;
  logoUrl: string;
  bgColor: string | null;
  cover: boolean;
};

export type NewClient = {
  name: string;
  bgColor: string | null;
  cover: boolean;
  logo: File;
};

export type HeroSlide = {
  id: string;
  title: string;
  imageUrl: string;
};

export type NewProduct = {
  name: string;
  partCode: string;
  categorySlug: string;
  material: string;
  tolerance: string;
  description: string;
  image: File | null;
};

export type Employee = {
  id: string;
  code: string;
  name: string;
  roleTitle: string;
  department: string;
  shift: string;
  workstation: string | null;
  phone: string | null;
  joinedOn: string;
  status: "active" | "inactive";
  casualLeave: number;
  medicalLeave: number;
  certifications: string[];
};

export type EmployeeToday = Employee & {
  checkIn: string | null;
  checkOut: string | null;
};

export type NewEmployee = {
  name: string;
  roleTitle: string;
  shift: string;
  workstation: string;
  phone: string;
};

export type LeaveStatus = "pending" | "approved" | "declined";

export type LeaveRequest = {
  id: string;
  employeeId: string;
  empCode: string;
  name: string;
  shift: string;
  type: "Casual Leave" | "Medical Leave";
  start: string;
  end: string;
  days: number;
  status: LeaveStatus;
};

export type AttendanceRecord = {
  date: string;
  shift: string;
  workstation: string | null;
  checkIn: string | null;
  checkOut: string | null;
};

export type Payroll = {
  period: string;
  daysWorked: number;
  workingDays: number;
  basicWage: number;
  overtimeHours: number;
  overtimePay: number;
  shiftAllowance: number;
  epf: number;
  esi: number;
  netPay: number;
  paymentStatus: "pending" | "paid";
  paymentMode: string;
  payslipSentAt: string | null;
};

export type HrmsStats = {
  totalStaff: number;
  shopFloor: number;
  office: number;
  present: number;
  attendanceRate: number;
  pendingLeaves: number;
};

export type AttendanceAction = "in" | "out" | "leave";

export type SessionUser = {
  id: string;
  email: string | null;
  role: "admin" | "employee";
  employeeId: string | null;
  demo: boolean;
};

export type ActionState = { ok: boolean; message: string } | null;
