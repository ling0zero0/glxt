<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchHealth, fetchProfile, login, type HealthResponse, type PublicUser } from './api'
import AttendancePanel from './components/AttendancePanel.vue'
import AttendanceConfigPanel from './components/AttendanceConfigPanel.vue'
import OrganizationPanel from './components/OrganizationPanel.vue'
import RequestPanel from './components/RequestPanel.vue'
import ApprovalPanel from './components/ApprovalPanel.vue'
import ReportPanel from './components/ReportPanel.vue'
import PeriodLockPanel from './components/PeriodLockPanel.vue'
import AuditPanel from './components/AuditPanel.vue'

const tokenKey = 'teacher-attendance.access-token'
const loginId = ref('')
const password = ref('')
const user = ref<PublicUser | null>(null)
const health = ref<HealthResponse | null>(null)
const error = ref('')
const isLoading = ref(false)
const isCheckingSession = ref(true)
const accessToken = ref(localStorage.getItem(tokenKey) ?? '')
const sceneRotateX = ref(0)
const sceneRotateY = ref(0)

const sceneStyle = computed(() => ({
  '--scene-rotate-x': `${sceneRotateX.value}deg`,
  '--scene-rotate-y': `${sceneRotateY.value}deg`,
  '--scene-shift-x': `${sceneRotateY.value * 1.8}px`,
  '--scene-shift-y': `${sceneRotateX.value * -1.4}px`,
}))

function updateScene(event: PointerEvent) {
  if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const element = event.currentTarget as HTMLElement
  const bounds = element.getBoundingClientRect()
  const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5
  const normalizedY = (event.clientY - bounds.top) / bounds.height - 0.5

  sceneRotateY.value = Number((normalizedX * 10).toFixed(2))
  sceneRotateX.value = Number((normalizedY * -8).toFixed(2))
}

function resetScene() {
  sceneRotateX.value = 0
  sceneRotateY.value = 0
}

onMounted(async () => {
  const storedToken = localStorage.getItem(tokenKey)

  try {
    health.value = await fetchHealth()
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '无法连接 API 服务'
  }

  if (storedToken) {
    try {
      user.value = await fetchProfile(storedToken)
    } catch {
      localStorage.removeItem(tokenKey)
    }
  }

  isCheckingSession.value = false
})

async function submitLogin() {
  error.value = ''
  if (!loginId.value || !password.value) {
    error.value = '请输入工号/手机号和密码'
    return
  }

  isLoading.value = true
  try {
    const result = await login(loginId.value, password.value)
    localStorage.setItem(tokenKey, result.accessToken)
    accessToken.value = result.accessToken
    user.value = result.user
    password.value = ''
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '登录失败，请稍后重试'
  } finally {
    isLoading.value = false
  }
}

function logout() {
  localStorage.removeItem(tokenKey)
  accessToken.value = ''
  user.value = null
  loginId.value = ''
  password.value = ''
}
</script>

<template>
  <main class="page-shell" :class="{ 'dashboard-page': user }">
    <div class="ambient-field" aria-hidden="true">
      <span class="ambient-orb ambient-orb-a"></span>
      <span class="ambient-orb ambient-orb-b"></span>
      <span class="ambient-orb ambient-orb-c"></span>
      <span class="ambient-grid"></span>
    </div>

    <section v-if="isCheckingSession" class="loading-card">
      <span class="loading-dot"></span>
      正在检查登录状态…
    </section>

    <template v-else-if="!user">
      <section class="auth-layout">
        <div class="auth-intro">
          <div class="hero-signature"><span>教师考勤管理系统</span><strong>教师打卡入口</strong></div>
          <h1><span class="hero-title-highlight">教师打卡</span></h1>
          <p>
            登录后即可完成上班打卡、下班打卡，并实时查看今日考勤状态。请假、补卡和审批记录也会同步保留。
          </p>
          <div class="hero-feature-row" aria-label="教师打卡功能">
            <span><i>↗</i>上班打卡</span>
            <span><i>↘</i>下班打卡</span>
            <span><i>◌</i>状态同步</span>
          </div>
          <div class="runtime-chip" :class="health ? 'runtime-ok' : 'runtime-warn'">
            <span class="chip-dot"></span>
            {{ health ? 'API 服务已连接' : '等待 API 服务' }}
          </div>

          <div
            class="auth-visual"
            :style="sceneStyle"
            aria-hidden="true"
            @pointermove="updateScene"
            @pointerleave="resetScene"
            @pointercancel="resetScene"
          >
            <div class="visual-glow"></div>
            <div class="visual-grid"></div>
            <div class="scene-orbit orbit-a"></div>
            <div class="scene-orbit orbit-b"></div>
            <div class="scene-card scene-card-back"></div>
            <div class="scene-card holo-card">
              <div class="holo-topline">
                <span class="signal-label"><i></i>教师打卡</span>
                <span>08:30</span>
              </div>
              <div class="holo-title">今日打卡状态</div>
              <div class="holo-score">98<span>%</span></div>
              <div class="holo-meter"><span></span></div>
              <div class="holo-meta">
                <span>准时记录</span>
                <strong>稳定运行</strong>
              </div>
            </div>
            <div class="scene-node node-a"><span>IN</span><strong>08:26</strong></div>
            <div class="scene-node node-b"><span>SYNC</span><strong>LIVE</strong></div>
          </div>
        </div>

        <form class="auth-card glass-card" @submit.prevent="submitLogin">
          <div class="card-heading">
            <span class="section-kicker">教师打卡入口</span>
            <h2>教师登录</h2>
            <p>登录后开始今日上下班打卡</p>
          </div>

          <label class="field-label" for="login-id">工号/手机号</label>
          <input id="login-id" v-model="loginId" class="text-input" autocomplete="username" placeholder="请输入工号或手机号" />

          <label class="field-label" for="password">密码</label>
          <input id="password" v-model="password" class="text-input" type="password" autocomplete="current-password" placeholder="请输入密码" />

          <p v-if="error" class="form-error">{{ error }}</p>
          <button class="primary-button" type="submit" :disabled="isLoading">
            {{ isLoading ? '登录中…' : '登录' }}
          </button>
        </form>
      </section>
    </template>

    <template v-else>
      <header class="app-header">
        <div>
          <div class="eyebrow">教师考勤管理系统</div>
          <h1 class="dashboard-title">工作台</h1>
          <div class="header-signal"><i></i>数据实时同步</div>
        </div>
        <div class="header-actions">
          <div class="user-chip">
            <span class="avatar">{{ user.name.slice(0, 1) }}</span>
            <span>{{ user.name }}</span>
          </div>
          <button class="ghost-button" type="button" @click="logout">退出登录</button>
        </div>
      </header>

      <section class="welcome-card depth-card">
        <div class="identity-block">
          <div class="profile-avatar" aria-hidden="true">
            <span>{{ user.name.slice(0, 1) }}</span>
            <i></i>
          </div>
          <div class="identity-copy">
            <div class="identity-kicker">
              <span class="section-kicker">教师身份</span>
              <span class="identity-status"><i></i>已认证</span>
            </div>
            <h2>{{ user.name }}</h2>
            <p class="identity-department">{{ user.department.name }}</p>
            <div class="identity-meta">
              <span><small>工号</small><strong>{{ user.employeeNo }}</strong></span>
              <span><small>登录状态</small><strong>正常</strong></span>
            </div>
          </div>
        </div>

        <div class="identity-roles">
          <span class="identity-roles-label">当前角色</span>
          <div class="role-list">
            <span v-for="role in user.roles" :key="role.code" class="role-badge">{{ role.name }}</span>
          </div>
        </div>

        <div class="welcome-visual" aria-hidden="true">
          <span class="welcome-ring ring-one"></span>
          <span class="welcome-ring ring-two"></span>
          <span class="welcome-core"><i></i></span>
        </div>
      </section>

      <section class="status-grid dashboard-grid">
        <article class="status-card status-card-accent">
          <span class="status-label">账号状态</span>
          <strong>正常</strong>
          <span class="status-value success">已通过身份验证</span>
        </article>
        <article class="status-card status-card-cool">
          <span class="status-label">数据范围</span>
          <strong>{{ user.roles.some((role) => role.code !== 'teacher') ? '按角色授权' : '个人数据' }}</strong>
          <span class="status-value">由后端权限控制</span>
        </article>
        <article class="status-card status-card-warm">
          <span class="status-label">下一模块</span>
          <strong>考勤规则</strong>
          <span class="status-value pending">规则、申请和审批已接入</span>
        </article>
      </section>

      <AttendancePanel :access-token="accessToken" />

      <RequestPanel :access-token="accessToken" />

      <ApprovalPanel
        v-if="user.roles.some((role) => ['system_admin', 'attendance_admin', 'department_leader'].includes(role.code))"
        :access-token="accessToken"
      />

      <ReportPanel
        v-if="user.roles.some((role) => ['system_admin', 'attendance_admin', 'department_leader'].includes(role.code))"
        :access-token="accessToken"
      />

      <PeriodLockPanel
        v-if="user.roles.some((role) => ['system_admin', 'attendance_admin'].includes(role.code))"
        :access-token="accessToken"
      />

      <AuditPanel
        v-if="user.roles.some((role) => ['system_admin', 'attendance_admin'].includes(role.code))"
        :access-token="accessToken"
      />

      <AttendanceConfigPanel
        v-if="user.roles.some((role) => ['system_admin', 'attendance_admin'].includes(role.code))"
        :access-token="accessToken"
      />

      <OrganizationPanel
        v-if="user.roles.some((role) => ['system_admin', 'attendance_admin'].includes(role.code))"
        :access-token="accessToken"
      />
    </template>
  </main>
</template>
