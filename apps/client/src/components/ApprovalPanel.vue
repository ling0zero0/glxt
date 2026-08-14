<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { decideApproval, fetchPendingApprovals, type PendingApprovalRequests } from '../api'

const props = defineProps<{ accessToken: string }>()
const pending = ref<PendingApprovalRequests>({ leaveRequests: [], correctionRequests: [] })
const isLoading = ref(false)
const error = ref('')
const notice = ref('')

onMounted(loadPending)

async function loadPending() {
  isLoading.value = true
  error.value = ''
  try {
    pending.value = await fetchPendingApprovals(props.accessToken)
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '待审批列表加载失败'
  } finally {
    isLoading.value = false
  }
}

async function decide(type: 'LEAVE' | 'CORRECTION', id: string, decision: 'approve' | 'reject') {
  const comment = decision === 'reject' ? window.prompt('请输入驳回原因')?.trim() : window.prompt('审批意见（可选）')?.trim()
  if (decision === 'reject' && !comment) return
  error.value = ''
  notice.value = ''
  try {
    await decideApproval(props.accessToken, type, id, decision, comment)
    await loadPending()
    notice.value = decision === 'approve' ? '申请已通过并完成考勤重算' : '申请已驳回'
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '审批操作失败'
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}
</script>

<template>
  <section class="approval-panel">
    <div class="panel-heading">
      <div>
        <span class="section-kicker">审批中心</span>
        <h2>待处理申请</h2>
      </div>
      <button class="ghost-button" type="button" :disabled="isLoading" @click="loadPending">刷新</button>
    </div>
    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <p v-if="notice" class="form-notice">{{ notice }}</p>

    <div class="approval-list">
      <div v-for="request in pending.leaveRequests" :key="`leave-${request.id}`" class="approval-row">
        <div><strong>请假 · {{ request.user.name }} · {{ request.leaveType }}</strong><span>{{ request.user.department.name }} · {{ formatDate(request.startAt) }} 至 {{ formatDate(request.endAt) }} · {{ request.reason }}</span></div>
        <div class="request-row-actions"><button class="small-button approve-button" type="button" @click="decide('LEAVE', request.id, 'approve')">通过</button><button class="small-button reject-button" type="button" @click="decide('LEAVE', request.id, 'reject')">驳回</button></div>
      </div>
      <div v-for="request in pending.correctionRequests" :key="`correction-${request.id}`" class="approval-row">
        <div><strong>补卡 · {{ request.user.name }} · {{ request.attendanceDate }}</strong><span>{{ request.user.department.name }} · {{ request.reason }}</span></div>
        <div class="request-row-actions"><button class="small-button approve-button" type="button" @click="decide('CORRECTION', request.id, 'approve')">通过</button><button class="small-button reject-button" type="button" @click="decide('CORRECTION', request.id, 'reject')">驳回</button></div>
      </div>
      <div v-if="!pending.leaveRequests.length && !pending.correctionRequests.length" class="empty-state">当前没有待审批申请</div>
    </div>
  </section>
</template>
