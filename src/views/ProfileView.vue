<script setup>
/**
 * ProfileView.vue — 个人中心页面
 * 负责人：成员 D
 *
 * 功能：
 * 1. 展示并编辑个人资料（昵称、每周学习目标、主题偏好）
 * 2. 重置演示数据：清空本地数据并恢复 Mock 初始数据，操作前有确认提示
 * 3. 展示当前课程数与任务数概况（数据来自共享 Store）
 */
import { computed, ref } from 'vue'
import { useUserStore } from '../stores/userStore.js'
import { useCourseStore } from '../stores/courseStore.js'
import { useTaskStore } from '../stores/taskStore.js'
import { useToastStore } from '../stores/toastStore.js'
import { useMaterialStore } from '../stores/materialStore.js'
import { clearAllData } from '../utils/storage.js'
import ProfileForm from '../components/profile/ProfileForm.vue'

const userStore = useUserStore()
const courseStore = useCourseStore()
const taskStore = useTaskStore()
const materialStore = useMaterialStore()
const toast = useToastStore()
const resetError = ref('')

// 数据概况（直接来自共享 Store，保证与其他页面同步）
const courseCount = computed(() => courseStore.courses.length)
const taskCount = computed(() => taskStore.tasks.length)
const completedCount = computed(() => taskStore.tasks.filter((task) => task.completed).length)

// 重置演示数据的确认弹层
const showResetConfirm = ref(false)

/** 打开确认弹层 */
function askReset() {
  resetError.value = ''
  showResetConfirm.value = true
}

/** 确认重置：清空本地数据，恢复 Mock 演示数据 */
async function confirmReset() {
  if (!(await materialStore.clear())) {
    resetError.value = materialStore.error || '资料正在处理，请稍后重试。'
    toast.error(resetError.value)
    return
  }
  clearAllData()
  courseStore.resetCourses()
  taskStore.resetTasks()
  userStore.resetProfile()
  showResetConfirm.value = false
  toast.success('已恢复演示数据')
}

/** 取消重置 */
function cancelReset() {
  if (materialStore.busy) return
  showResetConfirm.value = false
}
</script>

<template>
  <section class="profile-view">
    <h1>个人中心</h1>

    <div class="card profile-card">
      <h2>我的资料</h2>
      <ProfileForm />
    </div>

    <div class="card stats-card">
      <h2>数据概况</h2>
      <ul class="stats-list">
        <li>
          <span class="stats-value">{{ courseCount }}</span>
          <span class="stats-label">课程</span>
        </li>
        <li>
          <span class="stats-value">{{ taskCount }}</span>
          <span class="stats-label">学习任务</span>
        </li>
        <li>
          <span class="stats-value">{{ completedCount }}</span>
          <span class="stats-label">已完成</span>
        </li>
      </ul>
    </div>

    <div class="card danger-card">
      <h2>演示数据</h2>
      <p class="danger-tip">
        重置后，本地保存的课程、任务与个人设置将全部恢复为演示数据，课程资料将被删除，且无法撤销。
      </p>
      <button type="button" class="btn-reset" @click="askReset">重置演示数据</button>
    </div>

    <!-- 重置确认弹层 -->
    <div v-if="showResetConfirm" class="confirm-mask" @click.self="cancelReset">
      <div class="confirm-dialog" role="dialog" aria-modal="true">
        <h3>确认重置演示数据？</h3>
        <p>
          此操作会清空你当前保存的所有课程、任务、课程资料和个人设置，并恢复为初始演示数据，无法撤销。
        </p>
        <p v-if="resetError" role="alert">{{ resetError }}</p>
        <div class="confirm-actions">
          <button type="button" class="btn-cancel" @click="cancelReset">取消</button>
          <button
            type="button"
            class="btn-confirm"
            :disabled="materialStore.busy"
            @click="confirmReset"
          >
            确认重置
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.profile-view {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 720px;
  margin: 0;
  padding: 0;
}

.card {
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: 6px;
  padding: 20px;
}

.card h2 {
  margin: 0 0 16px;
  font-size: 1.1rem;
  color: var(--color-heading);
}

.stats-list {
  display: flex;
  gap: 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.stats-list li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stats-value {
  font-size: 1.6rem;
  font-weight: 700;
  color: var(--color-heading);
}

.stats-label {
  font-size: 0.85rem;
  color: var(--color-text);
}

.danger-tip {
  margin: 0 0 12px;
  font-size: 0.9rem;
  color: var(--color-text);
}

.btn-reset {
  padding: 8px 16px;
  border: 1px solid #ef4444;
  border-radius: 6px;
  background: transparent;
  color: var(--theme-danger, #ef4444);
  font-size: 0.95rem;
  cursor: pointer;
}

.btn-reset:hover {
  background: var(--theme-subtle, #fef2f2);
}

/* 确认弹层 */
.confirm-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 100;
}

.confirm-dialog {
  background: var(--color-background);
  border-radius: 6px;
  padding: 20px;
  max-width: 380px;
  width: 100%;
  box-shadow: 0 8px 24px #18243c20;
}

.confirm-dialog h3 {
  margin: 0 0 8px;
  font-size: 1.05rem;
  color: var(--color-heading);
}

.confirm-dialog p {
  margin: 0 0 16px;
  font-size: 0.9rem;
  color: var(--color-text);
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn-cancel {
  padding: 7px 14px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}

.btn-confirm {
  padding: 7px 14px;
  border: none;
  border-radius: 6px;
  background: #ef4444;
  color: #ffffff;
  cursor: pointer;
}

/* 移动端适配 */
@media (max-width: 600px) {
  .profile-view {
    padding: 16px 12px;
  }

  .card {
    padding: 16px;
  }

  .stats-list {
    justify-content: space-between;
    gap: 12px;
  }

  .confirm-actions {
    flex-direction: column-reverse;
  }

  .confirm-actions button {
    width: 100%;
  }
}
</style>
