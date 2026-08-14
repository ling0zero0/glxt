<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import {
  createDepartment,
  createUser,
  fetchDepartments,
  fetchUsers,
  type Department,
  type ManagedUser,
} from '../api'

const props = defineProps<{ accessToken: string }>()

const departments = ref<Department[]>([])
const users = ref<ManagedUser[]>([])
const isLoading = ref(false)
const error = ref('')
const departmentForm = reactive({ name: '', code: '' })
const userForm = reactive({ employeeNo: '', name: '', password: '', departmentId: '', roleCode: 'teacher' })

onMounted(loadData)

async function loadData() {
  error.value = ''
  isLoading.value = true
  try {
    const [departmentResult, userResult] = await Promise.all([
      fetchDepartments(props.accessToken),
      fetchUsers(props.accessToken),
    ])
    departments.value = departmentResult
    users.value = userResult
    if (!userForm.departmentId && departmentResult[0]) userForm.departmentId = departmentResult[0].id
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '组织数据加载失败'
  } finally {
    isLoading.value = false
  }
}

async function submitDepartment() {
  if (!departmentForm.name.trim()) return
  error.value = ''
  try {
    const department = await createDepartment(props.accessToken, {
      name: departmentForm.name.trim(),
      code: departmentForm.code.trim() || undefined,
    })
    departments.value.push(department)
    departmentForm.name = ''
    departmentForm.code = ''
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '部门创建失败'
  }
}

async function submitUser() {
  if (!userForm.employeeNo || !userForm.name || !userForm.password || !userForm.departmentId) return
  error.value = ''
  try {
    const user = await createUser(props.accessToken, {
      employeeNo: userForm.employeeNo.trim(),
      name: userForm.name.trim(),
      password: userForm.password,
      departmentId: userForm.departmentId,
      roleCodes: [userForm.roleCode],
    })
    users.value.push(user)
    userForm.employeeNo = ''
    userForm.name = ''
    userForm.password = ''
  } catch (requestError) {
    error.value = requestError instanceof Error ? requestError.message : '教师账号创建失败'
  }
}
</script>

<template>
  <section class="organization-panel">
    <div class="panel-heading">
      <div>
        <span class="section-kicker">组织管理</span>
        <h2>部门与教师账号</h2>
      </div>
      <button class="ghost-button" type="button" :disabled="isLoading" @click="loadData">
        {{ isLoading ? '刷新中…' : '刷新数据' }}
      </button>
    </div>

    <p v-if="error" class="form-error panel-error">{{ error }}</p>

    <div class="organization-columns">
      <div class="data-block">
        <div class="block-heading">
          <strong>部门</strong>
          <span>{{ departments.length }} 个</span>
        </div>
        <div v-if="!departments.length" class="empty-state">暂无部门数据</div>
        <div v-for="department in departments" :key="department.id" class="data-row">
          <div>
            <strong>{{ department.name }}</strong>
            <span>{{ department.code || '未设置编码' }}</span>
          </div>
          <span class="row-count">{{ department._count?.users ?? '—' }} 人</span>
        </div>
      </div>

      <div class="data-block">
        <div class="block-heading">
          <strong>教师账号</strong>
          <span>{{ users.length }} 人</span>
        </div>
        <div v-if="!users.length" class="empty-state">暂无教师数据</div>
        <div v-for="managedUser in users" :key="managedUser.id" class="data-row">
          <div>
            <strong>{{ managedUser.name }} · {{ managedUser.employeeNo }}</strong>
            <span>{{ managedUser.department.name }}</span>
          </div>
          <span class="status-value success">{{ managedUser.status === 'ACTIVE' ? '正常' : '停用' }}</span>
        </div>
      </div>
    </div>

    <div class="form-grid">
      <form class="inline-form" @submit.prevent="submitDepartment">
        <div class="block-heading"><strong>新增部门</strong></div>
        <input v-model="departmentForm.name" class="text-input" placeholder="部门名称" />
        <input v-model="departmentForm.code" class="text-input" placeholder="部门编码（可选）" />
        <button class="primary-button" type="submit">创建部门</button>
      </form>

      <form class="inline-form" @submit.prevent="submitUser">
        <div class="block-heading"><strong>新增教师账号</strong></div>
        <input v-model="userForm.employeeNo" class="text-input" placeholder="工号" />
        <input v-model="userForm.name" class="text-input" placeholder="姓名" />
        <input v-model="userForm.password" class="text-input" type="password" placeholder="初始密码" />
        <select v-model="userForm.departmentId" class="text-input">
          <option value="" disabled>选择部门</option>
          <option v-for="department in departments" :key="department.id" :value="department.id">
            {{ department.name }}
          </option>
        </select>
        <button class="primary-button" type="submit">创建教师账号</button>
      </form>
    </div>
  </section>
</template>
