import axios from 'axios';
import type { Employee, LeaveRequest } from '../types/portal.types';

const api = axios.create({ baseURL: '/api/v1' });

// ─── Mock Data ────────────────────────────────────────────────

// FIX: Typed as Employee so profilePhotoUrl is `string | null`, not literal `null`
const MOCK_EMPLOYEE: Employee & { id: string } = {
  id:               'emp-001',
  employeeId:       'TW-1042',
  fullName:         'Saishree',
  department:       'Engineering',
  designation:      'React & Python Developer',
  salaryBand:       'L3',
  dateOfJoining:    '2023-06-15',
  managerName:      'Abi',
  workEmail:        'saishree@tendworks.com',
  phoneNumber:      '+91 9123456789',
  emergencyContact: 'Raju — +91 9987654321',
  currentAddress:   '123, 2nd Street, Nehru Nagar, Chennai, Tamil Nadu, India',
  profilePhotoUrl:  null,   // now `string | null` — no longer a literal `null`
};

const MOCK_LEAVE_BALANCES = [
  { leaveType: 'CL', used: 3, total: 12 },
  { leaveType: 'SL', used: 1, total: 6  },
  { leaveType: 'EL', used: 5, total: 15 },
];

let MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 'lr-001', leaveType: 'CL', startDate: '2025-04-14', endDate: '2025-04-15', numberOfDays: 2, reason: 'Personal work',    status: 'Approved', managerNote: 'Approved. Enjoy!',           appliedOn: '2025-04-08' },
  { id: 'lr-002', leaveType: 'SL', startDate: '2025-04-05', endDate: '2025-04-05', numberOfDays: 1, reason: 'Not feeling well', status: 'Rejected', managerNote: 'Team sprint — critical week', appliedOn: '2025-04-04' },
  { id: 'lr-003', leaveType: 'EL', startDate: '2025-05-10', endDate: '2025-05-14', numberOfDays: 5, reason: 'Family trip',      status: 'Pending',  managerNote: null,                          appliedOn: '2025-04-10' },
  { id: 'lr-004', leaveType: 'CL', startDate: '2025-03-20', endDate: '2025-03-21', numberOfDays: 2, reason: 'Festival',        status: 'Approved', managerNote: 'Approved',                    appliedOn: '2025-03-15' },
  { id: 'lr-005', leaveType: 'SL', startDate: '2025-04-22', endDate: '2025-04-22', numberOfDays: 1, reason: 'Medical',         status: 'Approved', managerNote: 'Take care',                   appliedOn: '2025-04-21' },
];

const MOCK_PAYSLIPS = [
  {
    id: 'ps-001', month: 'March 2025',    monthYear: '2025-03',
    grossPay: 85000, netPay: 71250, status: 'Processed',
    earnings:   { basic: 42500, hra: 17000, specialAllowance: 25500 },
    deductions: { pfDeduction: 5100, esiDeduction: 638, tds: 8012 },
  },
  {
    id: 'ps-002', month: 'February 2025', monthYear: '2025-02',
    grossPay: 85000, netPay: 71250, status: 'Processed',
    earnings:   { basic: 42500, hra: 17000, specialAllowance: 25500 },
    deductions: { pfDeduction: 5100, esiDeduction: 638, tds: 8012 },
  },
  {
    id: 'ps-003', month: 'January 2025',  monthYear: '2025-01',
    grossPay: 85000, netPay: 71250, status: 'Processed',
    earnings:   { basic: 42500, hra: 17000, specialAllowance: 25500 },
    deductions: { pfDeduction: 5100, esiDeduction: 638, tds: 8012 },
  },
  {
    id: 'ps-004', month: 'April 2025',    monthYear: '2025-04',
    grossPay: 85000, netPay: 0, status: 'Pending',
    earnings:   { basic: 0, hra: 0, specialAllowance: 0 },
    deductions: { pfDeduction: 0, esiDeduction: 0, tds: 0 },
  },
];

const MOCK_SHIFT_WEEKS: Record<number, { weekLabel: string; assignments: object[] }> = {
  [-2]: {
    weekLabel: 'Mar 31 – Apr 6, 2025',
    assignments: [
      { date: '2025-03-31', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-01', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-02', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-03', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-04-04', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-04-05', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-04-06', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
  [-1]: {
    weekLabel: 'Apr 7 – Apr 13, 2025',
    assignments: [
      { date: '2025-04-07', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-04-08', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-04-09', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-10', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-11', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-12', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-04-13', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
  [0]: {
    weekLabel: 'Apr 14 – Apr 20, 2025',
    assignments: [
      { date: '2025-04-14', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-15', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-16', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-04-17', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-04-18', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-04-19', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-04-20', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
  [1]: {
    weekLabel: 'Apr 21 – Apr 27, 2025',
    assignments: [
      { date: '2025-04-21', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-04-22', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-04-23', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-04-24', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-25', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-26', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-04-27', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
  [2]: {
    weekLabel: 'Apr 28 – May 4, 2025',
    assignments: [
      { date: '2025-04-28', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-29', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-04-30', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-05-01', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-05-02', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-05-03', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-05-04', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
  [3]: {
    weekLabel: 'May 5 – May 11, 2025',
    assignments: [
      { date: '2025-05-05', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-05-06', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-05-07', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-05-08', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-05-09', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-05-10', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-05-11', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
  [4]: {
    weekLabel: 'May 12 – May 18, 2025',
    assignments: [
      { date: '2025-05-12', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-05-13', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-05-14', shiftName: 'Evening Shift', shiftType: 'Evening', startTime: '14:00', endTime: '22:00' },
      { date: '2025-05-15', shiftName: 'Night Shift',   shiftType: 'Night',   startTime: '22:00', endTime: '06:00' },
      { date: '2025-05-16', shiftName: 'Morning Shift', shiftType: 'Morning', startTime: '06:00', endTime: '14:00' },
      { date: '2025-05-17', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
      { date: '2025-05-18', shiftName: 'Day Off',       shiftType: 'DayOff',  startTime: null,    endTime: null    },
    ],
  },
};

let MOCK_NOTIFICATIONS = [
  {
    id: 'notif-001',
    type: 'leave_approved'      as const,
    title: 'Leave Approved',
    message: 'Your CL request for Apr 14–15 has been approved.',
    isRead: false,
    createdAt: '2025-04-09T10:30:00Z',
    targetPath: '/portal/leave',
  },
  {
    id: 'notif-002',
    type: 'payslip_generated'   as const,
    title: 'Payslip Generated',
    message: 'Your payslip for March 2025 is now available.',
    isRead: false,
    createdAt: '2025-04-05T09:00:00Z',
    targetPath: '/portal/payslip',
  },
  {
    id: 'notif-003',
    type: 'leave_rejected'      as const,
    title: 'Leave Rejected',
    message: 'Your SL request for Apr 5 was rejected. Reason: Team sprint.',
    isRead: true,
    createdAt: '2025-04-04T16:45:00Z',
    targetPath: '/portal/leave',
  },
  {
    id: 'notif-004',
    type: 'shift_updated'       as const,
    title: 'Shift Updated',
    message: 'Your shift for Apr 18 has been updated to Night Shift.',
    isRead: false,
    createdAt: '2025-04-03T08:00:00Z',
    targetPath: '/portal/shifts',
  },
  {
    id: 'notif-005',
    type: 'review_cycle_opened' as const,  // FIX: was 'review_cycle'
    title: 'Performance Review Open',
    message: 'Q1 2025 performance review cycle is now open. Submit by Apr 30.',
    isRead: true,
    createdAt: '2025-04-01T09:00:00Z',
    targetPath: '/portal/profile',
  },
];

// ─── Delay helper ─────────────────────────────────────────────

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── Mock Adapter ─────────────────────────────────────────────

api.defaults.adapter = async (config) => {
  await delay(600);
  const method = config.method?.toLowerCase();
  const url    = config.url ?? '';

  // ── Employee ──────────────────────────────────────────────
  if (method === 'get' && url === '/employees/me')
    return { data: { ...MOCK_EMPLOYEE }, status: 200, statusText: 'OK', headers: {}, config };

  if (method === 'patch' && url === '/employees/me') {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : (config.data ?? {});
    Object.assign(MOCK_EMPLOYEE, body);
    return { data: { ...MOCK_EMPLOYEE }, status: 200, statusText: 'OK', headers: {}, config };
  }

  if (method === 'post' && url === '/employees/me/avatar') {
    const formData = config.data as FormData;
    const blob     = formData.get('avatar') as Blob;
    const dataUrl  = await new Promise<string>((resolve) => {
      const reader  = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
    // FIX: profilePhotoUrl is now `string | null` (typed via Employee), so this assignment is valid
    MOCK_EMPLOYEE.profilePhotoUrl = dataUrl;
    return { data: { profilePhotoUrl: dataUrl }, status: 200, statusText: 'OK', headers: {}, config };
  }

  // ── Leave ─────────────────────────────────────────────────
  if (method === 'get' && url === '/leaves/balance')
    return { data: MOCK_LEAVE_BALANCES, status: 200, statusText: 'OK', headers: {}, config };

  if (method === 'get' && url === '/leaves/my-requests')
    return { data: [...MOCK_LEAVE_REQUESTS], status: 200, statusText: 'OK', headers: {}, config };

  if (method === 'post' && url === '/leaves/apply') {
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : (config.data ?? {});
    const newRequest: LeaveRequest = {
      id:           `lr-${Date.now()}`,
      leaveType:    body.leaveType,
      startDate:    body.startDate,
      endDate:      body.endDate,
      numberOfDays: body.numberOfDays,
      reason:       body.reason,
      status:       'Pending',
      managerNote:  null,
      appliedOn:    new Date().toISOString().split('T')[0],
    };
    MOCK_LEAVE_REQUESTS = [newRequest, ...MOCK_LEAVE_REQUESTS];
    return { data: { success: true, request: newRequest }, status: 200, statusText: 'OK', headers: {}, config };
  }

  if (method === 'delete' && url.startsWith('/leaves/')) {
    const id = url.split('/').pop();
    MOCK_LEAVE_REQUESTS = MOCK_LEAVE_REQUESTS.map(r =>
      r.id === id && r.status === 'Pending' ? { ...r, status: 'Cancelled' as const } : r
    );
    return { data: { success: true }, status: 200, statusText: 'OK', headers: {}, config };
  }

  // ── Payslip ───────────────────────────────────────────────
  if (method === 'get' && url === '/payroll/payslips')
    return { data: MOCK_PAYSLIPS, status: 200, statusText: 'OK', headers: {}, config };

  if (method === 'get' && url.startsWith('/payroll/payslips/') && url.endsWith('/download'))
    return { data: { downloadUrl: '#mock-pdf' }, status: 200, statusText: 'OK', headers: {}, config };

  // ── Shifts ────────────────────────────────────────────────
  if (method === 'get' && url.startsWith('/shifts/my-schedule')) {
    const rawOffset    = new URLSearchParams(url.split('?')[1] ?? '').get('offset') ?? '0';
    const offset       = parseInt(rawOffset, 10);
    const clampedOffset = Math.max(-2, Math.min(4, isNaN(offset) ? 0 : offset));
    const weekData     = MOCK_SHIFT_WEEKS[clampedOffset] ?? MOCK_SHIFT_WEEKS[0];
    return { data: weekData, status: 200, statusText: 'OK', headers: {}, config };
  }

  // ── Notifications ─────────────────────────────────────────
  if (method === 'get' && url === '/notifications')
    return { data: [...MOCK_NOTIFICATIONS], status: 200, statusText: 'OK', headers: {}, config };

  // FIX: use regex capture group — safer than split index
  if (method === 'patch' && url.match(/^\/notifications\/[^/]+\/read$/)) {
    const id = url.match(/^\/notifications\/([^/]+)\/read$/)?.[1];
    if (id) {
      MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.map(n =>
        n.id === id ? { ...n, isRead: true } : n
      );
    }
    return { data: { success: true }, status: 200, statusText: 'OK', headers: {}, config };
  }

  // FIX: "mark all as read" endpoint — needed by NotificationPanel (was missing)
  if (method === 'patch' && url === '/notifications/read-all') {
    MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.map(n => ({ ...n, isRead: true }));
    return { data: { success: true }, status: 200, statusText: 'OK', headers: {}, config };
  }

  // ── Fallback ──────────────────────────────────────────────
  throw new Error(`Mock: no handler for ${method?.toUpperCase()} ${url}`);
};

export default api;