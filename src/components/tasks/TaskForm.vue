<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue'
import { URGENCY_LEVELS } from '@/utils/taskUrgency.js'
import { useToastStore } from '@/stores/toastStore.js'
const toast = useToastStore()

const props = defineProps({
  task: { type: Object, default: null },
  courses: { type: Array, required: true },
  saving: Boolean,
  initialCourseId: { type: String, default: '' },
})
const emit = defineEmits(['save', 'cancel'])

const formElement = ref(null)
const titleInput = ref(null)
const fields = reactive({
  title: props.task?.title ?? '',
  courseId: props.courses.some((course) => course.id === props.task?.courseId)
    ? props.task.courseId
    : !props.task && props.courses.some((c) => c.id === props.initialCourseId)
      ? props.initialCourseId
      : '',
  priority: props.task?.priority ?? 'medium',
  dueDate: props.task?.dueDate ?? '',
})
const errors = reactive({ title: '', courseId: '', dueDate: '' })

onMounted(() => titleInput.value?.focus())

async function submit() {
  if (props.saving) return

  const title = fields.title.trim()
  errors.title = title ? '' : '请输入任务标题。'
  errors.courseId = props.courses.some((course) => course.id === fields.courseId)
    ? ''
    : '请选择一门现有课程。'

  const date = new Date(fields.dueDate)
  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(fields.dueDate) &&
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === fields.dueDate
  errors.dueDate = validDate ? '' : '请选择有效的截止日期。'

  if (Object.values(errors).some(Boolean)) {
    toast.error(Object.values(errors).find(Boolean))
    await nextTick()
    formElement.value?.querySelector('[aria-invalid="true"]')?.focus()
    return
  }

  emit('save', { ...fields, title })
}
</script>

<template>
  <form ref="formElement" class="task-form" novalidate @submit.prevent="submit">
    <fieldset :disabled="saving">
      <div class="field wide">
        <label for="task-title">任务标题</label>
        <input
          id="task-title"
          ref="titleInput"
          v-model="fields.title"
          required
          :aria-invalid="Boolean(errors.title)"
          :aria-describedby="errors.title ? 'task-title-error' : undefined"
          @input="errors.title = ''"
        />
        <span v-if="errors.title" id="task-title-error" class="error" role="alert">{{
          errors.title
        }}</span>
      </div>
      <div class="field wide">
        <label for="task-course">关联课程</label>
        <select
          id="task-course"
          v-model="fields.courseId"
          required
          :aria-invalid="Boolean(errors.courseId)"
          :aria-describedby="errors.courseId ? 'task-course-error' : undefined"
          @change="errors.courseId = ''"
        >
          <option value="" disabled>选择课程</option>
          <option v-for="course in courses" :key="course.id" :value="course.id">
            {{ course.name }}
          </option>
        </select>
        <span v-if="errors.courseId" id="task-course-error" class="error" role="alert">{{
          errors.courseId
        }}</span>
        <span v-else-if="task && !fields.courseId" class="hint"
          >原关联课程已失效，请重新选择。</span
        >
        <span v-if="!courses.length" class="hint">请先到课程管理添加课程。</span>
      </div>
      <div class="field">
        <label for="task-priority">紧急程度</label>
        <select id="task-priority" v-model="fields.priority">
          <option v-for="level in URGENCY_LEVELS" :key="level.value" :value="level.value">
            {{ level.light }} {{ level.code }} · {{ level.label }}
          </option>
        </select>
      </div>
      <div class="field">
        <label for="task-due-date">截止日期</label>
        <input
          id="task-due-date"
          v-model="fields.dueDate"
          type="date"
          required
          :aria-invalid="Boolean(errors.dueDate)"
          :aria-describedby="errors.dueDate ? 'task-date-error' : undefined"
          @input="errors.dueDate = ''"
        />
        <span v-if="errors.dueDate" id="task-date-error" class="error" role="alert">{{
          errors.dueDate
        }}</span>
      </div>
    </fieldset>
    <div class="actions">
      <button type="button" :disabled="saving" @click="emit('cancel')">取消</button>
      <button type="submit" class="primary" :disabled="saving || !courses.length">保存任务</button>
    </div>
  </form>
</template>

<style scoped>
fieldset {
  margin: 0;
  padding: 0;
  min-width: 0;
  border: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.field {
  display: grid;
  align-content: start;
  gap: 6px;
  min-width: 0;
  font-size: 0.92rem;
}
.wide {
  grid-column: 1 / -1;
}
input,
select,
button {
  box-sizing: border-box;
  min-width: 0;
  min-height: 44px;
  max-width: 100%;
  padding: 8px 10px;
  border: 1px solid #a8b4c3;
  border-radius: 6px;
  background: var(--theme-surface, #fff);
  color: var(--theme-text, #17263a);
  font: inherit;
}
[aria-invalid='true'] {
  border-color: #bd3333;
}
.error {
  color: var(--theme-danger, #9d2424);
}
.hint {
  color: var(--theme-text, #465870);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 18px;
}
button {
  cursor: pointer;
  padding-inline: 14px;
}
.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: #fff;
}
button:disabled {
  cursor: default;
  opacity: 0.55;
}
@media (max-width: 420px) {
  fieldset {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
