<template>
  <div v-if="visible" class="course-mask" @click.self="handleCancel">
    <section
      class="course-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="isEdit ? '编辑课程' : '新增课程'"
    >
      <header class="dialog-head">
        <div>
          <h2>{{ isEdit ? '编辑课程' : '新增课程' }}</h2>
        </div>
        <button type="button" class="close-btn" aria-label="关闭弹窗" @click="handleCancel">
          ×
        </button>
      </header>
      <form @submit.prevent="handleSave">
        <label class="field"
          ><span>课程名称 <em>*</em></span
          ><input v-model="form.name" required maxlength="80" placeholder="例如：数据结构"
        /></label>
        <p class="err" v-if="!form.name.trim()">课程名称不能为空</p>
        <label class="field"
          ><span>任课教师</span><input v-model="form.teacher" placeholder="请输入教师姓名"
        /></label>
        <label class="field">
          <span>课程分类 <em>*</em></span>
          <select v-model="form.category" required>
            <option disabled value="">请选择课程分类</option>
            <option v-for="category in COURSE_CATEGORIES" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
        </label>
        <p v-if="isEdit && !form.category" class="category-hint">
          原分类不在当前分类范围内，请重新选择。
        </p>
        <label class="field color-field"
          ><span>课程标识颜色</span><input type="color" v-model="form.color"
        /></label>
        <div class="dialog-actions">
          <button type="button" class="cancel-btn" @click="handleCancel">取消</button
          ><button
            type="submit"
            class="save-btn"
            :disabled="!form.name.trim() || !COURSE_CATEGORIES.includes(form.category)"
          >
            {{ isEdit ? '保存修改' : '创建课程' }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { COURSE_CATEGORIES } from '@/data/courseCategories.js'

const props = defineProps({
  visible: Boolean,
  editCourse: Object,
})
const emit = defineEmits(['close', 'save'])

const form = ref({
  id: '',
  name: '',
  teacher: '',
  category: '',
  color: '#711a5f',
})

const isEdit = ref(false)

// 如果传进来编辑课程，填充表单
watch(
  [() => props.visible, () => props.editCourse],
  ([visible, val]) => {
    if (!visible) return
    if (val) {
      form.value = {
        ...val,
        category: COURSE_CATEGORIES.includes(val.category) ? val.category : '',
      }
      isEdit.value = true
    } else {
      form.value = { id: '', name: '', teacher: '', category: '', color: '#711a5f' }
      isEdit.value = false
    }
  },
  { immediate: true },
)

const handleCancel = () => {
  emit('close')
}

const handleSave = () => {
  if (!form.value.name.trim() || !COURSE_CATEGORIES.includes(form.value.category)) return
  emit('save', { ...form.value })
}
</script>

<style scoped>
.course-mask {
  position: fixed;
  inset: 0;
  background: #16233d80;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 100;
}
.course-dialog {
  width: 460px;
  max-width: 100%;
  max-height: 90vh;
  overflow: auto;
  background: var(--theme-surface, #fff);
  border-radius: 6px;
  box-shadow: 0 8px 24px #18243c20;
  padding: 27px 30px;
}
.dialog-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}
.dialog-head p {
  margin: 0 0 6px;
  color: var(--theme-muted, #8c99cc);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}
.dialog-head h2 {
  margin: 0;
  color: var(--theme-text, #283952);
  font-size: 22px;
  font-weight: 800;
}
.close-btn {
  border: 0;
  background: var(--theme-subtle, #f3f5fa);
  border-radius: 6px;
  font-size: 23px;
  line-height: 1;
  width: 33px;
  height: 33px;
  color: var(--theme-muted, #8390a3);
}
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 16px 0;
  color: var(--theme-text, #52617b);
  font-size: 12px;
  font-weight: 700;
}
.field em {
  font-style: normal;
  color: var(--theme-danger, #e66d75);
}
.field input:not([type='color']),
.field select {
  border: 1px solid #e4e9f2;
  border-radius: 6px;
  padding: 12px 13px;
  outline: 0;
  color: var(--theme-text, #263750);
  background: var(--theme-surface, #fff);
  font-size: 13px;
  min-width: 0;
}
.field input:focus,
.field select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.field input::placeholder {
  color: var(--theme-muted, #a8b1c0);
}
.color-field {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
}
.color-field input {
  width: 54px;
  height: 37px;
  padding: 3px;
  border: 1px solid #e5e9f3;
  border-radius: 6px;
  background: var(--theme-surface, white);
  cursor: pointer;
}
.category-hint {
  font-size: 12px;
  color: var(--muted);
  margin: -9px 0 4px;
}
.err {
  font-size: 11px;
  color: var(--theme-danger, #d97b80);
  margin: -9px 0 4px;
}
.dialog-actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  border-top: 1px solid #edf0f6;
  padding-top: 20px;
  margin-top: 22px;
}
.dialog-actions button {
  border: 0;
  border-radius: 6px;
  padding: 11px 18px;
  font-size: 13px;
  font-weight: 700;
}
.cancel-btn {
  background: var(--theme-subtle, #f3f5fa);
  color: var(--theme-muted, #6b7890);
}
.save-btn {
  background: var(--accent);
  color: white;
}
.save-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
@media (max-width: 480px) {
  .course-dialog {
    padding: 22px 20px;
  }
}
</style>
