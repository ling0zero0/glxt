<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { createAttendanceRule, fetchAttendanceRules, type AttendanceRule } from '../api'

const props = defineProps<{ accessToken: string }>()
const rules = ref<AttendanceRule[]>([])
const error = ref('')
const isLoading = ref(false)
const form = reactive({
  name: '标准工作日',
  workStartTime: '09:00',
  workEndTime: '17:00',
  graceMinutes: 5,
  earliestInTime: '07:00',
  latestOutTime: '22:00',
  workDays: [1, 2, 3, 4, 5],
  effectiveFrom: new Date().toISOString().slice(0, 10),
})

const weekDays = [
  { value: 1, label: '一' },
  { value: 2, label: '二' },
  { value: 3, label: '三' },
  { value: 4, label: '四' },
  { value: 5, label: '五' },
  { value: 6, label: '六' },
  { value: 7, label: '日' },
]

onMounted(loadRules)

async function loadRules() {
  error.value = ''
  isLoading.value = true
  try {
    rules.value = await fetchAttendanceRules(props.accessToken)
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '考勤规则加载失败'
  } finally {
    isLoading.value = false
  }
}

async function submitRule() {
  error.value = ''
  try {
    const rule = await createAttendanceRule(props.accessToken, {
      ...form,
      effectiveFrom: `${form.effectiveFrom}T00:00:00+08:00`,
    })
    rules.value.unshift(rule)
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '考勤规则创建失败'
  }
}
</script>

<template>
  <section class="config-panel">
    <div class="panel-heading">
      <div>
        <span class="section-kicker">考勤配置</span>
        <h2>规则与工作时间</h2>
      </div>
      <button class="ghost-button" type="button" :disabled="isLoading" @click="loadRules">刷新</button>
    </div>

    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <div class="rule-list">
      <div v-for="rule in rules" :key="rule.id" class="rule-item">
        <div>
          <strong>{{ rule.name }}</strong>
          <span>{{ rule.workStartTime }} — {{ rule.workEndTime }} · 宽限 {{ rule.graceMinutes }} 分钟</span>
        </div>
        <span class="role-badge">{{ rule.isActive ? '启用' : '停用' }}</span>
      </div>
      <div v-if="!rules.length" class="empty-state">暂无考勤规则</div>
    </div>

    <form class="rule-form" @submit.prevent="submitRule">
      <div class="form-grid compact-grid">
        <input v-model="form.name" class="text-input" placeholder="规则名称" />
        <input v-model="form.effectiveFrom" class="text-input" type="date" />
        <input v-model="form.workStartTime" class="text-input" type="time" />
        <input v-model="form.workEndTime" class="text-input" type="time" />
        <input v-model.number="form.graceMinutes" class="text-input" type="number" min="0" max="120" placeholder="宽限分钟" />
        <input v-model="form.earliestInTime" class="text-input" type="time" />
        <input v-model="form.latestOutTime" class="text-input" type="time" />
      </div>
      <div class="weekday-picker">
        <span>工作日</span>
        <label v-for="day in weekDays" :key="day.value" class="weekday-option">
          <input v-model="form.workDays" type="checkbox" :value="day.value" />
          周{{ day.label }}
        </label>
      </div>
      <button class="primary-button" type="submit">创建考勤规则</button>
    </form>
  </section>
</template>
