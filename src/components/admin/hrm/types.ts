export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  department: string | null;
  position: string | null;
  reportingTo: string | null;
  hireDate: string;
  terminationDate: string | null;
  status: string;
  salary: number;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  breakMinutes: number;
  workHours: number;
  status: string;
  notes: string | null;
  employee?: { id: string; firstName: string; lastName: string; employeeId: string };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string | null;
  status: string;
  approvedBy: string | null;
  approvedAt: string | null;
  employee?: { id: string; firstName: string; lastName: string; employeeId: string };
}

export interface PayrollRun {
  id: string;
  period: string;
  status: string;
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  processedAt: string | null;
  _count?: { items: number };
}

export interface PayrollItem {
  id: string;
  payrollRunId: string;
  employeeId: string;
  basicSalary: number;
  overtime: number;
  bonus: number;
  deductions: number;
  tax: number;
  netPay: number;
  employee?: { id: string; firstName: string; lastName: string; employeeId: string };
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewerId: string | null;
  period: string;
  rating: number;
  goals: string | null;
  feedback: string | null;
  status: string;
  employee?: { id: string; firstName: string; lastName: string; employeeId: string };
}

export interface Department {
  id: string;
  name: string;
  code: string | null;
  headId: string | null;
  parentId: string | null;
  budget: number;
  _count?: { employees: number };
}

export const EMPLOYEE_STATUS_COLORS: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  on_leave: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  terminated: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

export const LEAVE_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  approved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
};

export const ATTENDANCE_STATUS_COLORS: Record<string, string> = {
  present: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
  absent: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  late: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  half_day: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-300',
  holiday: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
};

export const PAYROLL_STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
};

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', minimumFractionDigits: 0 }).format(amount);
}
