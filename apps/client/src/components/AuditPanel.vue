<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchAuditLogs, type AuditLog } from '../api'

const props = defineProps<{ accessToken: string }>()
const logs = ref<AuditLog[]>([])
const error = ref('')

onMounted(loadLogs)

async function loadLogs() {
  try {
    logs.value = (await fetchAuditLogs(props.accessToken)).items
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '审计日志加载失败'
  }
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat('zh-CN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
}
</script>

<template>
  <section class="audit-panel">
    <div class="panel-heading"><div><span class="section-kicker">操作追踪</span><h2>最近审计日志</h2></div><button class="ghost-button" type="button" @click="loadLogs">刷新</button></div>
    <p v-if="error" class="form-error panel-error">{{ error }}</p>
    <div v-for="log in logs" :key="log.id" class="data-row"><div><strong>{{ log.action }} · {{ log.resource }}</strong><span>{{ formatTime(log.createdAt) }} · {{ log.actorId || '系统' }}</span></div><span class="row-count">{{ log.resourceId || '—' }}</span></div>
    <div v-if="!logs.length" class="empty-state">暂无审计日志</div>
  </section>
</template>
