export interface HealthResponse {
  status: string
  service: string
  environment: string
  timestamp: string
  database: 'configured' | 'not_configured'
}

export interface PublicUser {
  id: string
  employeeNo: string
  name: string
  phone: string | null
  status: string
  department: {
    id: string
    name: string
    code: string | null
  }
  roles: Array<{
    code: string
    name: string
  }>
}

export interface LoginResponse {
  accessToken: string
  user: PublicUser
}

export interface Department {
  id: string
  name: string
  code: string | null
  parentId?: string | null
  _count?: { users: number }
}

export interface ManagedUser extends PublicUser {}

export interface TodayAttendance {
  dateKey: string
  status: string
  isWorkingDay: boolean
  rule: {
    id: string
    name: string
    workStartTime: string
    workEndTime: string
    graceMinutes: number
    earliestInTime: string | null
    latestOutTime: string | null
    workDays: number[]
    location: {
      id: string
      name: string
      latitude: string | number
      longitude: string | number
      radiusMeters: number
    } | null
  } | null
  summary: {
    status: string
    checkInAt: string | null
    checkOutAt: string | null
    lateMinutes: number
    earlyLeaveMinutes: number
  } | null
  punches: Array<{
    id: string
    punchType: string
    punchedAt: string
    source: string
  }>
}

export interface AttendanceRule {
  id: string
  name: string
  workStartTime: string
  workEndTime: string
  graceMinutes: number
  earliestInTime: string | null
  latestOutTime: string | null
  workDays: string
  effectiveFrom: string
  effectiveTo: string | null
  isActive: boolean
}

export interface LeaveRequest {
  id: string
  leaveType: string
  startAt: string
  endAt: string
  reason: string
  status: string
  withdrawnAt: string | null
  createdAt: string
  rejectionReason: string | null
}

export interface CorrectionRequest {
  id: string
  attendanceDate: string
  requestedInAt: string | null
  requestedOutAt: string | null
  reason: string
  status: string
  withdrawnAt: string | null
  createdAt: string
  rejectionReason: string | null
}

export interface MyRequests {
  leaveRequests: LeaveRequest[]
  correctionRequests: CorrectionRequest[]
}

export interface PendingLeaveRequest extends LeaveRequest {
  user: {
    id: string
    employeeNo: string
    name: string
    department: { id: string; name: string; code: string | null }
  }
}

export interface PendingCorrectionRequest extends CorrectionRequest {
  user: {
    id: string
    employeeNo: string
    name: string
    department: { id: string; name: string; code: string | null }
  }
}

export interface PendingApprovalRequests {
  leaveRequests: PendingLeaveRequest[]
  correctionRequests: PendingCorrectionRequest[]
}

export interface AttendanceRecordReport {
  id: string
  attendanceDate: string
  status: string
  checkInAt: string | null
  checkOutAt: string | null
  lateMinutes: number
  earlyLeaveMinutes: number
  note: string | null
  user: {
    id: string
    employeeNo: string
    name: string
    department: { id: string; name: string; code: string | null }
  }
  punches: Array<{
    id: string
    punchType: string
    punchedAt: string
    source: string
  }>
}

export interface MonthlyReport {
  month: string
  dateFrom: string
  dateTo: string
  throughDate: string | null
  rows: Array<{
    user: AttendanceRecordReport['user']
    scheduledDays: number
    recordedDays: number
    normalDays: number
    lateDays: number
    earlyLeaveDays: number
    lateAndEarlyDays: number
    missingDays: number
    leaveDays: number
    absentDays: number
    restDays: number
    lateMinutes: number
    earlyLeaveMinutes: number
  }>
  totals: {
    scheduledDays: number
    recordedDays: number
    normalDays: number
    lateDays: number
    earlyLeaveDays: number
    lateAndEarlyDays: number
    missingDays: number
    leaveDays: number
    absentDays: number
    restDays: number
    lateMinutes: number
    earlyLeaveMinutes: number
  }
}

export interface AttendancePeriodLock {
  id: string
  periodMonth: string
  isLocked: boolean
  lockedAt: string
  unlockedAt: string | null
  lockedBy: { id: string; employeeNo: string; name: string }
  unlockedBy: { id: string; employeeNo: string; name: string } | null
}

export interface AuditLog {
  id: string
  actorId: string | null
  action: string
  resource: string
  resourceId: string | null
  detail: Record<string, unknown> | null
  createdAt: string
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1'

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch(`${apiBaseUrl}/health`)

  if (!response.ok) {
    throw new Error(`API 请求失败：${response.status}`)
  }

  return response.json() as Promise<HealthResponse>
}

export async function login(loginId: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: loginId, password }),
  })

  return parseResponse<LoginResponse>(response)
}

export async function fetchProfile(accessToken: string): Promise<PublicUser> {
  const response = await fetch(`${apiBaseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  return parseResponse<PublicUser>(response)
}

export async function fetchDepartments(accessToken: string): Promise<Department[]> {
  const response = await fetch(`${apiBaseUrl}/departments`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<Department[]>(response)
}

export async function fetchUsers(accessToken: string): Promise<ManagedUser[]> {
  const response = await fetch(`${apiBaseUrl}/users`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<ManagedUser[]>(response)
}

export async function createDepartment(
  accessToken: string,
  payload: { name: string; code?: string },
): Promise<Department> {
  const response = await fetch(`${apiBaseUrl}/departments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return parseResponse<Department>(response)
}

export async function createUser(
  accessToken: string,
  payload: {
    employeeNo: string
    name: string
    password: string
    departmentId: string
    roleCodes: string[]
  },
): Promise<ManagedUser> {
  const response = await fetch(`${apiBaseUrl}/users`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return parseResponse<ManagedUser>(response)
}

export async function fetchTodayAttendance(accessToken: string): Promise<TodayAttendance> {
  const response = await fetch(`${apiBaseUrl}/attendance/today`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<TodayAttendance>(response)
}

export async function punch(
  accessToken: string,
  type: 'in' | 'out',
  payload: { requestId: string; source: string; latitude?: number; longitude?: number },
) {
  const response = await fetch(`${apiBaseUrl}/attendance/punch-${type}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return parseResponse<{ summary: TodayAttendance['summary'] }>(response)
}

export async function fetchAttendanceRules(accessToken: string): Promise<AttendanceRule[]> {
  const response = await fetch(`${apiBaseUrl}/attendance-rules`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<AttendanceRule[]>(response)
}

export async function createAttendanceRule(
  accessToken: string,
  payload: {
    name: string
    workStartTime: string
    workEndTime: string
    graceMinutes: number
    earliestInTime: string
    latestOutTime: string
    workDays: number[]
    effectiveFrom: string
  },
): Promise<AttendanceRule> {
  const response = await fetch(`${apiBaseUrl}/attendance-rules`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return parseResponse<AttendanceRule>(response)
}

export async function createLeaveRequest(
  accessToken: string,
  payload: { leaveType: string; startAt: string; endAt: string; reason: string },
): Promise<LeaveRequest> {
  const response = await fetch(`${apiBaseUrl}/leave-requests`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return parseResponse<LeaveRequest>(response)
}

export async function createCorrectionRequest(
  accessToken: string,
  payload: {
    attendanceDate: string
    requestedInAt?: string
    requestedOutAt?: string
    reason: string
  },
): Promise<CorrectionRequest> {
  const response = await fetch(`${apiBaseUrl}/correction-requests`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  return parseResponse<CorrectionRequest>(response)
}

export async function fetchMyRequests(accessToken: string): Promise<MyRequests> {
  const response = await fetch(`${apiBaseUrl}/my-requests`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<MyRequests>(response)
}

export async function withdrawRequest(
  accessToken: string,
  requestType: 'LEAVE' | 'CORRECTION',
  id: string,
) {
  const path = requestType === 'LEAVE' ? 'leave-requests' : 'correction-requests'
  const response = await fetch(`${apiBaseUrl}/${path}/${id}/withdraw`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<LeaveRequest | CorrectionRequest>(response)
}

export async function fetchPendingApprovals(accessToken: string): Promise<PendingApprovalRequests> {
  const response = await fetch(`${apiBaseUrl}/approval-requests`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<PendingApprovalRequests>(response)
}

export async function decideApproval(
  accessToken: string,
  requestType: 'LEAVE' | 'CORRECTION',
  id: string,
  decision: 'approve' | 'reject',
  comment?: string,
) {
  const response = await fetch(`${apiBaseUrl}/approval-requests/${requestType}/${id}/${decision}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ comment }),
  })
  return parseResponse<LeaveRequest | CorrectionRequest>(response)
}

export async function fetchAttendanceRecords(
  accessToken: string,
  params: { dateFrom: string; dateTo: string; status?: string },
) {
  const search = new URLSearchParams({ dateFrom: params.dateFrom, dateTo: params.dateTo, page: '1', pageSize: '100' })
  if (params.status) search.set('status', params.status)
  const response = await fetch(`${apiBaseUrl}/attendance-records?${search.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<{ items: AttendanceRecordReport[]; pagination: { total: number } }>(response)
}

export async function fetchMonthlyReport(accessToken: string, month: string): Promise<MonthlyReport> {
  const response = await fetch(`${apiBaseUrl}/reports/monthly?month=${encodeURIComponent(month)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<MonthlyReport>(response)
}

export async function downloadCsv(accessToken: string, path: string) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!response.ok) return parseResponse<never>(response)
  const disposition = response.headers.get('content-disposition') ?? ''
  const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1]
  return {
    filename: encodedName ? decodeURIComponent(encodedName) : 'attendance-export.csv',
    blob: await response.blob(),
  }
}

export async function fetchPeriodLocks(accessToken: string): Promise<AttendancePeriodLock[]> {
  const response = await fetch(`${apiBaseUrl}/attendance-period-locks`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<AttendancePeriodLock[]>(response)
}

export async function lockPeriod(accessToken: string, month: string): Promise<AttendancePeriodLock> {
  const response = await fetch(`${apiBaseUrl}/attendance-period-locks/${month}/lock`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<AttendancePeriodLock>(response)
}

export async function unlockPeriod(accessToken: string, month: string): Promise<AttendancePeriodLock> {
  const response = await fetch(`${apiBaseUrl}/attendance-period-locks/${month}/unlock`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<AttendancePeriodLock>(response)
}

export async function fetchAuditLogs(accessToken: string): Promise<{ items: AuditLog[]; pagination: { total: number } }> {
  const response = await fetch(`${apiBaseUrl}/audit-logs?page=1&pageSize=20`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseResponse<{ items: AuditLog[]; pagination: { total: number } }>(response)
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body = (await response.json().catch(() => ({}))) as T & { message?: string }
  if (!response.ok) {
    throw new Error(body.message ?? `请求失败：${response.status}`)
  }
  return body
}
