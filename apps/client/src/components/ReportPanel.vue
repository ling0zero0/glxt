<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import {
  downloadCsv,
  fetchAttendanceRecords,
  fetchMonthlyReport,
  type AttendanceRecordReport,
  type MonthlyReport,
} from '../api'

const props = defineProps<{ accessToken: string }>()
const today = new Date().toISOString().slice(0, 10)
const filters = reactive({ dateFrom: today, dateTo: today, month: today.slice(0, 7), status: '' })
const records = ref<AttendanceRecordReport[]>([])
const monthly = ref<MonthlyReport | null>(null)
const isLoading = ref(false)
const error = ref('')
const notice = ref('')

onMounted(loadReports)

async function loadReports() {
  isLoading.value = true
  error.value = ''
  try {
    const [recordResult, monthlyResult] = await Promise.all([
      fetchAttendanceRecords(props.accessToken, filters),
      fetchMonthlyReport(props.accessToken, filters.month),
    ])
    records.value = recordResult.items
    monthly.value = monthlyResult
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '报表加载失败'
  } finally {
    isLoading.value = false
  }
}

async function exportMonthly() {
  await exportFile(`/reports/monthly/export?month=${encodeURIComponent(filters.month)}`)
}

async function exportRecords() {
  await exportFile(`/attendance-records/export?dateFrom=${filters.dateFrom}&dateTo=${filters.dateTo}${filters.status ? `&status=${filters.status}` : ''}`)
}

async function exportFile(path: string) {
  error.value = ''
  notice.value = ''
  try {
    const file = await downloadCsv(props.accessToken, path)
    const url = URL.createObjectURL(file.blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = file.filename
    anchor.click()
    URL.revokeObjectURL(url)
    notice.value = '导出文件已生成'
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '导出失败'
  }
}

function statusText(status: string) {
  return ({ NORMAL: '正常', LATE: '迟到', EARLY_LEAVE: '早退', LATE_AND_EARLY: '迟到且早退', MISSING: '缺卡', LEAVE: '请假', ABSENT: '缺勤', REST_DAY: '休息日' } as Record<string, string>)[status] ?? status
}

function formatTime(value: string | null) {
  return value ? new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(new Date(value)) : '—'
}
</script>

<template>
  <section class="report-panel">
    <div class="panel-heading">
      <div><span class="section-kicker">报表中心</span><h2>考勤查询与月度统计</h2></div>
      <button class="ghost-button" type="button" :disabled="isLoading" @click="loadReports">{{ isLoading ? '加载中…' : '刷新' }}</button>
    </div>
    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <p v-if="notice" class="form-notice">{{ notice }}</p>

    <div class="report-filters">
      <label class="form-caption">开始日期<input v-model="filters.dateFrom" class="text-input" type="date" /></label>
      <label class="form-caption">结束日期<input v-model="filters.dateTo" class="text-input" type="date" /></label>
      <label class="form-caption">月份<input v-model="filters.month" class="text-input" type="month" /></label>
      <label class="form-caption">状态<select v-model="filters.status" class="text-input"><option value="">全部状态</option><option value="NORMAL">正常</option><option value="LATE">迟到</option><option value="EARLY_LEAVE">早退</option><option value="MISSING">缺卡</option><option value="LEAVE">请假</option><option value="ABSENT">缺勤</option></select></label>
      <button class="primary-button filter-button" type="button" @click="loadReports">查询</button>
    </div>

    <div v-if="monthly" class="report-summary-grid">
      <article class="status-card"><span class="status-label">应出勤</span><strong>{{ monthly.totals.scheduledDays }} 天</strong><span class="status-value">统计至 {{ monthly.throughDate || '—' }}</span></article>
      <article class="status-card"><span class="status-label">正常</span><strong>{{ monthly.totals.normalDays }} 天</strong><span class="status-value success">全校汇总</span></article>
      <article class="status-card"><span class="status-label">异常</span><strong>{{ monthly.totals.lateDays + monthly.totals.earlyLeaveDays + monthly.totals.missingDays + monthly.totals.absentDays }} 天</strong><span class="status-value pending">迟到、早退、缺卡、缺勤</span></article>
      <article class="status-card"><span class="status-label">请假</span><strong>{{ monthly.totals.leaveDays }} 天</strong><span class="status-value">已审批申请</span></article>
    </div>

    <div class="report-actions"><button class="ghost-button" type="button" @click="exportRecords">导出明细 CSV</button><button class="ghost-button" type="button" @click="exportMonthly">导出月报 CSV</button></div>

    <div class="report-table-wrap">
      <div class="block-heading"><strong>考勤明细</strong><span>{{ records.length }} 条</span></div>
      <div v-for="record in records" :key="record.id" class="report-row">
        <div><strong>{{ record.attendanceDate }} · {{ record.user.name }} · {{ record.user.employeeNo }}</strong><span>{{ record.user.department.name }} · {{ statusText(record.status) }} · 上班 {{ formatTime(record.checkInAt) }} / 下班 {{ formatTime(record.checkOutAt) }}</span></div>
        <span class="status-pill" :class="record.status.toLowerCase()">{{ statusText(record.status) }}</span>
      </div>
      <div v-if="!records.length" class="empty-state">当前筛选条件没有考勤明细</div>
    </div>
  </section>
</template>
