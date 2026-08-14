import { BadRequestException } from '@nestjs/common'
import { dateKeyToDbDate } from '../attendance/time-utils'

export function ensureMonth(value: string): string {
  if (!/^\d{4}-\d{2}$/.test(value)) {
    throw new BadRequestException('月份必须使用 YYYY-MM 格式')
  }
  const [year, month] = value.split('-').map(Number)
  if (month < 1 || month > 12) throw new BadRequestException('月份无效')
  return value
}

export function monthToDbDate(month: string): Date {
  ensureMonth(month)
  return dateKeyToDbDate(`${month}-01`)
}

export function monthOfDateKey(dateKey: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new BadRequestException('日期必须使用 YYYY-MM-DD 格式')
  }
  return dateKey.slice(0, 7)
}
