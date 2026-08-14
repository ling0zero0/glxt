<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchPeriodLocks, lockPeriod, unlockPeriod, type AttendancePeriodLock } from '../api'

const props = defineProps<{ accessToken: string }>()
const month = ref(new Date().toISOString().slice(0, 7))
const locks = ref<AttendancePeriodLock[]>([])
const error = ref('')
const notice = ref('')
const isLoading = ref(false)
const currentLock = computed(() => locks.value.find((lock) => lock.periodMonth.slice(0, 7) === month.value))

onMounted(loadLocks)

async function loadLocks() {
  isLoading.value = true
  error.value = ''
  try {
    locks.value = await fetchPeriodLocks(props.accessToken)
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '锁定记录加载失败'
  } finally {
    isLoading.value = false
  }
}

async function toggleLock() {
  error.value = ''
  notice.value = ''
  try {
    if (currentLock.value?.isLocked) {
      await unlockPeriod(props.accessToken, month.value)
      notice.value = '月份已解锁'
    } else {
      await lockPeriod(props.accessToken, month.value)
      notice.value = '月份已锁定'
    }
    await loadLocks()
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '锁定操作失败'
  }
}
</script>

<template>
  <section class="lock-panel">
    <div class="panel-heading"><div><span class="section-kicker">结算控制</span><h2>月度考勤锁定</h2></div><button class="ghost-button" type="button" :disabled="isLoading" @click="loadLocks">刷新</button></div>
    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <p v-if="notice" class="form-notice">{{ notice }}</p>
    <div class="lock-controls"><label class="form-caption">结算月份<input v-model="month" class="text-input" type="month" /></label><button class="primary-button lock-button" type="button" @click="toggleLock">{{ currentLock?.isLocked ? '解锁本月' : '锁定本月' }}</button></div>
    <p class="helper-text">锁定后，打卡、请假、补卡和审批不能修改该月份；解锁操作会保留审计记录。</p>
    <div v-for="lock in locks" :key="lock.id" class="data-row"><div><strong>{{ lock.periodMonth.slice(0, 7) }}</strong><span>{{ lock.isLocked ? '已锁定' : '已解锁' }} · {{ lock.lockedBy.name }}</span></div><span class="status-pill" :class="lock.isLocked ? 'approved' : 'withdrawn'">{{ lock.isLocked ? '锁定' : '解锁' }}</span></div>
    <div v-if="!locks.length" class="empty-state">暂无月份锁定记录</div>
  </section>
</template>
