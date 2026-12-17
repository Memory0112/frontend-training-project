<script setup>
/**
 * ProfileForm.vue — 个人资料编辑表单
 * 负责人：成员 D
 *
 * 表单字段：昵称（必填）、每周学习目标（小时，1~168）、主题偏好（light/dark）
 * 提交时调用 userStore.updateProfile 保存，失败时给出错误提示。
 */
import { reactive, ref, watch } from 'vue'
import { useToastStore } from '../../stores/toastStore.js'
import { useUserStore } from '../../stores/userStore.js'

const userStore = useUserStore()
const toast = useToastStore()

// 表单数据（从 Store 同步初始值）
const form = reactive({
  nickname: userStore.user.nickname,
  weeklyGoal: userStore.user.weeklyGoal,
  theme: userStore.user.theme,
})

// 校验与提示状态
const errorMessage = ref('')

// Store 中的资料被重置时，同步刷新表单
watch(
  () => userStore.user,
  (value) => {
    form.nickname = value.nickname
    form.weeklyGoal = value.weeklyGoal
    form.theme = value.theme
  },
  { deep: true },
)

/** 表单校验：返回错误信息，通过校验返回空字符串 */
function validate() {
  if (!form.nickname.trim()) {
    return '昵称不能为空'
  }
  const goal = Number(form.weeklyGoal)
  if (!Number.isFinite(goal) || goal < 1 || goal > 168) {
    return '每周学习目标需为 1~168 之间的数字（小时）'
  }
  return ''
}

/** 提交表单 */
function handleSubmit() {
  const error = validate()
  if (error) {
    errorMessage.value = error
    toast.error(error)
    return
  }
  const result = userStore.updateProfile({
    nickname: form.nickname,
    weeklyGoal: Number(form.weeklyGoal),
    theme: form.theme,
  })
  if (result) {
    errorMessage.value = ''
    toast.success('个人设置已保存')
  } else {
    errorMessage.value = '保存失败，请检查输入后重试'
    toast.error(errorMessage.value)
  }
}
</script>

<template>
  <form class="profile-form" @submit.prevent="handleSubmit">
    <div class="form-item">
      <label for="nickname">昵称</label>
      <input
        id="nickname"
        v-model="form.nickname"
        type="text"
        placeholder="请输入昵称"
        maxlength="20"
      />
    </div>

    <div class="form-item">
      <label for="weeklyGoal">每周学习目标（小时）</label>
      <input
        id="weeklyGoal"
        v-model.number="form.weeklyGoal"
        type="number"
        min="1"
        max="168"
        step="1"
      />
    </div>

    <div class="form-item">
      <label for="theme">主题偏好</label>
      <select id="theme" v-model="form.theme">
        <option value="light">浅色</option>
        <option value="dark">深色</option>
      </select>
    </div>

    <p v-if="errorMessage" class="message message-error" role="alert">{{ errorMessage }}</p>

    <button type="submit" class="btn-save">保存设置</button>
  </form>
</template>

<style scoped>
.profile-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 420px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-item label {
  font-weight: 600;
  color: var(--color-heading);
  font-size: 0.9rem;
}

.form-item input,
.form-item select {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font-size: 1rem;
  background: var(--color-background);
  color: var(--color-text);
}

.form-item input:focus,
.form-item select:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
  border-color: var(--accent);
}

.message {
  margin: 0;
  padding: 8px 12px;
  border-radius: 6px;
  font-size: 0.9rem;
}

.message-error {
  background: var(--theme-danger-soft, #fee2e2);
  color: var(--theme-danger, #b91c1c);
}

.message-success {
  background: var(--theme-success-soft, #dcfce7);
  color: var(--theme-success, #15803d);
}

.btn-save {
  align-self: flex-start;
  padding: 8px 20px;
  border: none;
  border-radius: 6px;
  background: var(--accent);
  color: #ffffff;
  font-size: 1rem;
  cursor: pointer;
}

.btn-save:hover {
  background: var(--accent-hover);
}

/* 移动端适配：表单占满可用宽度 */
@media (max-width: 600px) {
  .profile-form {
    max-width: 100%;
  }

  .btn-save {
    align-self: stretch;
  }
}
</style>
