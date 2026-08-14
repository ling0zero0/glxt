<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchTodayAttendance, punch, type TodayAttendance } from '../api'

const props = defineProps<{ accessToken: string }>()
const today = ref<TodayAttendance | null>(null)
const isLoading = ref(false)
const action = ref<'in' | 'out' | ''>('')
const error = ref('')

onMounted(loadToday)

async function loadToday() {
  error.value = ''
  isLoading.value = true
  try {
    today.value = await fetchTodayAttendance(props.accessToken)
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '今日考勤加载失败'
  } finally {
    isLoading.value = false
  }
}

async function handlePunch(type: 'in' | 'out') {
  if (!today.value?.isWorkingDay) return
  error.value = ''
  action.value = type
  try {
    const position = today.value.rule?.location ? await getPosition() : null
    await punch(props.accessToken, type, {
      requestId: crypto.randomUUID(),
      source: 'H5',
      latitude: position?.latitude,
      longitude: position?.longitude,
    })
    await loadToday()
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '打卡失败'
  } finally {
    action.value = ''
  }
}

function getPosition(): Promise<GeolocationCoordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('当前设备不支持定位'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve(position.coords),
      () => reject(new Error('无法获取当前位置，请允许定位后重试')),
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 },
    )
  })
}

function statusText(status: string) {
  const labels: Record<string, string> = {
    NOT_STARTED: '待打卡',
    NORMAL: '正常',
    LATE: '迟到',
    EARLY_LEAVE: '早退',
    LATE_AND_EARLY: '迟到且早退',
    MISSING: '缺卡',
    ABSENT: '缺勤',
    LEAVE: '请假',
    REST_DAY: '休息日',
    NO_RULE: '暂无规则',
  }
  return labels[status] ?? status
}

function formatTime(value: string | null | undefined) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}
</script>

<template>
  <section class="attendance-panel">
    <div class="panel-heading">
      <div>
        <span class="section-kicker">今日考勤 · {{ today?.dateKey || '—' }}</span>
        <h2>{{ today ? statusText(today.status) : '加载中…' }}</h2>
      </div>
      <button class="ghost-button" type="button" :disabled="isLoading" @click="loadToday">刷新</button>
    </div>

    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <div v-if="today?.rule" class="attendance-rule-line">
      <span>{{ today.rule.name }}</span>
      <strong>{{ today.rule.workStartTime }} — {{ today.rule.workEndTime }}</strong>
      <span>宽限 {{ today.rule.graceMinutes }} 分钟</span>
    </div>

    <div class="attendance-actions">
      <button
        class="attendance-button check-in"
        type="button"
        :disabled="!today?.isWorkingDay || action !== '' || today?.summary?.checkInAt !== null && today?.summary?.checkInAt !== undefined"
        @click="handlePunch('in')"
      >
        {{ action === 'in' ? '打卡中…' : '上班打卡' }}
      </button>
      <button
        class="attendance-button check-out"
        type="button"
        :disabled="!today?.isWorkingDay || action !== '' || today?.summary?.checkOutAt !== null && today?.summary?.checkOutAt !== undefined"
        @click="handlePunch('out')"
      >
        {{ action === 'out' ? '打卡中…' : '下班打卡' }}
      </button>
    </div>

    <div class="attendance-times">
      <div><span>上班记录</span><strong>{{ formatTime(today?.summary?.checkInAt) }}</strong></div>
      <div><span>下班记录</span><strong>{{ formatTime(today?.summary?.checkOutAt) }}</strong></div>
      <div><span>迟到/早退</span><strong>{{ today?.summary?.lateMinutes ?? 0 }} / {{ today?.summary?.earlyLeaveMinutes ?? 0 }} 分钟</strong></div>
    </div>
  </section>
</template>
