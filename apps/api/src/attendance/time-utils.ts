export const ATTENDANCE_TIMEZONE = 'Asia/Shanghai'

export function dateKeyToDbDate(dateKey: string): Date {
  assertDateKey(dateKey)
  return new Date(`${dateKey}T00:00:00.000Z`)
}

export function dateKeyToStart(dateKey: string, timezone = ATTENDANCE_TIMEZONE): Date {
  assertDateKey(dateKey)
  const offset = timezone === ATTENDANCE_TIMEZONE ? '+08:00' : 'Z'
  return new Date(`${dateKey}T00:00:00.000${offset}`)
}

export function dateKeyToNextStart(dateKey: string, timezone = ATTENDANCE_TIMEZONE): Date {
  const date = dateKeyToStart(dateKey, timezone)
  date.setUTCDate(date.getUTCDate() + 1)
  return date
}

export function getDateKey(date: Date, timezone = ATTENDANCE_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  if (!year || !month || !day) throw new Error('无法获取日期')
  return `${year}-${month}-${day}`
}

export function assertDateKey(value: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`无效的日期格式：${value}`)
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error(`无效的日期：${value}`)
  }
}
