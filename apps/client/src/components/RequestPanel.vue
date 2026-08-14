<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import {
  createCorrectionRequest,
  createLeaveRequest,
  fetchMyRequests,
  withdrawRequest,
  type CorrectionRequest,
  type LeaveRequest,
} from '../api'

const props = defineProps<{ accessToken: string }>()

const leaveRequests = ref<LeaveRequest[]>([])
const correctionRequests = ref<CorrectionRequest[]>([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const error = ref('')
const notice = ref('')

const leaveForm = reactive({
  leaveType: '事假',
  startAt: '',
  endAt: '',
  reason: '',
})
const correctionForm = reactive({
  attendanceDate: '',
  requestedInAt: '',
  requestedOutAt: '',
  reason: '',
})

onMounted(loadRequests)

async function loadRequests() {
  isLoading.value = true
  error.value = ''
  try {
    const result = await fetchMyRequests(props.accessToken)
    leaveRequests.value = result.leaveRequests
    correctionRequests.value = result.correctionRequests
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '申请记录加载失败'
  } finally {
    isLoading.value = false
  }
}

async function submitLeave() {
  if (!leaveForm.startAt || !leaveForm.endAt || !leaveForm.reason.trim()) {
    error.value = '请填写完整的请假信息'
    return
  }
  await submit(async () => {
    const created = await createLeaveRequest(props.accessToken, {
      leaveType: leaveForm.leaveType,
      startAt: toShanghaiDateTime(leaveForm.startAt),
      endAt: toShanghaiDateTime(leaveForm.endAt),
      reason: leaveForm.reason.trim(),
    })
    leaveRequests.value.unshift(created)
    leaveForm.reason = ''
  }, '请假申请已提交')
}

async function submitCorrection() {
  if (!correctionForm.attendanceDate || (!correctionForm.requestedInAt && !correctionForm.requestedOutAt) || !correctionForm.reason.trim()) {
    error.value = '请填写日期、至少一个补卡时间和原因'
    return
  }
  await submit(async () => {
    const created = await createCorrectionRequest(props.accessToken, {
      attendanceDate: correctionForm.attendanceDate,
      requestedInAt: correctionForm.requestedInAt
        ? toShanghaiDateTime(`${correctionForm.attendanceDate}T${correctionForm.requestedInAt}`)
        : undefined,
      requestedOutAt: correctionForm.requestedOutAt
        ? toShanghaiDateTime(`${correctionForm.attendanceDate}T${correctionForm.requestedOutAt}`)
        : undefined,
      reason: correctionForm.reason.trim(),
    })
    correctionRequests.value.unshift(created)
    correctionForm.reason = ''
  }, '补卡申请已提交')
}

async function withdraw(type: 'LEAVE' | 'CORRECTION', id: string) {
  error.value = ''
  notice.value = ''
  try {
    await withdrawRequest(props.accessToken, type, id)
    await loadRequests()
    notice.value = '申请已撤回'
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '申请撤回失败'
  }
}

async function submit(action: () => Promise<void>, successMessage: string) {
  error.value = ''
  notice.value = ''
  isSubmitting.value = true
  try {
    await action()
    notice.value = successMessage
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '申请提交失败'
  } finally {
    isSubmitting.value = false
  }
}

function toShanghaiDateTime(value: string) {
  return `${value}:00+08:00`
}

function statusText(status: string) {
  return ({ PENDING: '待审批', APPROVED: '已通过', REJECTED: '已驳回', WITHDRAWN: '已撤回' } as Record<string, string>)[status] ?? status
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
</script>

<template>
  <section class="request-panel">
    <div class="panel-heading">
      <div>
        <span class="section-kicker">异常处理</span>
        <h2>请假与补卡申请</h2>
      </div>
      <button class="ghost-button" type="button" :disabled="isLoading" @click="loadRequests">刷新</button>
    </div>

    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <p v-if="notice" class="form-notice">{{ notice }}</p>

    <div class="request-forms">
      <form class="inline-form" @submit.prevent="submitLeave">
        <div class="block-heading"><strong>提交请假</strong><span>审批通过后计入请假</span></div>
        <select v-model="leaveForm.leaveType" class="text-input">
          <option>事假</option>
          <option>病假</option>
          <option>年假</option>
          <option>外出</option>
        </select>
        <label class="form-caption">开始时间<input v-model="leaveForm.startAt" class="text-input" type="datetime-local" /></label>
        <label class="form-caption">结束时间<input v-model="leaveForm.endAt" class="text-input" type="datetime-local" /></label>
        <textarea v-model="leaveForm.reason" class="text-input text-area" placeholder="请填写请假原因" />
        <button class="primary-button" type="submit" :disabled="isSubmitting">提交请假申请</button>
      </form>

      <form class="inline-form" @submit.prevent="submitCorrection">
        <div class="block-heading"><strong>提交补卡</strong><span>填写实际上下班时间</span></div>
        <label class="form-caption">考勤日期<input v-model="correctionForm.attendanceDate" class="text-input" type="date" /></label>
        <label class="form-caption">上班时间（可选）<input v-model="correctionForm.requestedInAt" class="text-input" type="time" /></label>
        <label class="form-caption">下班时间（可选）<input v-model="correctionForm.requestedOutAt" class="text-input" type="time" /></label>
        <textarea v-model="correctionForm.reason" class="text-input text-area" placeholder="请填写补卡原因" />
        <button class="primary-button" type="submit" :disabled="isSubmitting">提交补卡申请</button>
      </form>
    </div>

    <div class="request-history">
      <div class="block-heading"><strong>我的申请</strong><span>{{ leaveRequests.length + correctionRequests.length }} 条</span></div>
      <div v-for="request in leaveRequests" :key="`leave-${request.id}`" class="request-row">
        <div><strong>请假 · {{ request.leaveType }}</strong><span>{{ formatDate(request.startAt) }} 至 {{ formatDate(request.endAt) }} · {{ request.reason }}<template v-if="request.rejectionReason"> · 驳回：{{ request.rejectionReason }}</template></span></div>
        <div class="request-row-actions"><span class="status-pill" :class="request.status.toLowerCase()">{{ statusText(request.status) }}</span><button v-if="request.status === 'PENDING'" class="text-button" type="button" @click="withdraw('LEAVE', request.id)">撤回</button></div>
      </div>
      <div v-for="request in correctionRequests" :key="`correction-${request.id}`" class="request-row">
        <div><strong>补卡 · {{ request.attendanceDate }}</strong><span>{{ request.reason }}<template v-if="request.rejectionReason"> · 驳回：{{ request.rejectionReason }}</template></span></div>
        <div class="request-row-actions"><span class="status-pill" :class="request.status.toLowerCase()">{{ statusText(request.status) }}</span><button v-if="request.status === 'PENDING'" class="text-button" type="button" @click="withdraw('CORRECTION', request.id)">撤回</button></div>
      </div>
      <div v-if="!leaveRequests.length && !correctionRequests.length" class="empty-state">暂无申请记录</div>
    </div>
  </section>
</template>
