<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sortTasks } from '@/utils/taskUrgency.js'
import TaskFilter from '../components/tasks/TaskFilter.vue'
import TaskForm from '../components/tasks/TaskForm.vue'
import TaskItem from '../components/tasks/TaskItem.vue'
import { useCourseStore } from '../stores/courseStore.js'
import { useToastStore } from '../stores/toastStore.js'
import { useTaskStore } from '../stores/taskStore.js'

const courseStore = useCourseStore()
const taskStore = useTaskStore()
const toast = useToastStore()
const courses = computed(() => courseStore.courses)
const tasks = computed(() => taskStore.tasks)
const courseNames = computed(() => new Map(courses.value.map(({ id, name }) => [id, name])))

const route = useRoute()
const router = useRouter()
const keyword = ref('')
const courseId = ref(typeof route.query.courseId === 'string' ? route.query.courseId : '')
const status = ref('all')
const sort = ref('dueDate')
const dialog = ref(null)
const newTaskButton = ref(null)
const mode = ref('')
const selectedTask = ref(null)
const busy = ref(false)
const dialogError = ref('')
let dialogTrigger

function localDay() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

const today = ref(localDay())
let clock
onMounted(() => {
  if (route.query.create === '1' && courses.value.some((c) => c.id === courseId.value)) {
    openDialog('create')
    router.replace({ name: 'tasks', query: { courseId: courseId.value } })
  }
  clock = window.setInterval(() => {
    today.value = localDay()
  }, 30_000)
})
onUnmounted(() => window.clearInterval(clock))

const visibleTasks = computed(() => {
  const filtered = tasks.value.filter((task) => {
    if (courseId.value && task.courseId !== courseId.value) return false
    if (!task.title.toLocaleLowerCase().includes(keyword.value.trim().toLocaleLowerCase()))
      return false
    if (status.value === 'all') return true
    return task.completed === (status.value === 'completed')
  })
  return sortTasks(filtered, sort.value)
})

async function openDialog(nextMode, task = null) {
  dialogTrigger = document.activeElement
  selectedTask.value = task
  mode.value = nextMode
  dialogError.value = ''
  dialog.value.showModal()
  await nextTick()
  if (nextMode === 'delete') dialog.value.querySelector('[data-cancel]')?.focus()
}

function restoreFocus() {
  mode.value = ''
  selectedTask.value = null
  if (dialogTrigger?.isConnected && !dialogTrigger.disabled) dialogTrigger.focus()
  else newTaskButton.value?.focus()
}

async function applyChange(action, success, failure, errorTarget) {
  if (busy.value) return false
  busy.value = true
  if (errorTarget) errorTarget.value = ''
  try {
    const result = await action()
    if (result == null || result === false || result?.success === false) {
      if (errorTarget) errorTarget.value = failure
      toast.error(failure)
      return false
    }
    toast.success(success)
    return true
  } catch {
    if (errorTarget) errorTarget.value = failure
    toast.error(failure)
    return false
  } finally {
    busy.value = false
  }
}

async function saveTask(fields) {
  const task = selectedTask.value
  const saved = await applyChange(
    () =>
      task
        ? taskStore.updateTask(task.id, fields)
        : taskStore.addTask({ ...fields, completed: false }),
    task ? '已保存任务。' : '已添加任务。',
    '保存失败，请重试。',
    dialogError,
  )
  if (saved) {
    if (!task) {
      status.value = 'all'
      keyword.value = ''
      courseId.value = fields.courseId
    }
    dialog.value.close()
  }
}

async function deleteTask() {
  const deleted = await applyChange(
    () => taskStore.deleteTask(selectedTask.value.id),
    '已删除任务。',
    '删除失败，请重试。',
    dialogError,
  )
  if (deleted) dialog.value.close()
}

async function toggleTask(task) {
  const trigger = document.activeElement
  const updated = await applyChange(
    () => taskStore.toggleTask(task.id),
    task.completed ? '已恢复为待完成。' : '已标为完成。',
    '更新任务状态失败，请重试。',
    null,
  )
  await nextTick()
  if (updated && !trigger?.isConnected) newTaskButton.value?.focus()
}
</script>

<template>
  <section class="tasks-page" aria-labelledby="tasks-heading">
    <header class="page-header">
      <h1 id="tasks-heading">学习任务</h1>
    </header>
    <div class="task-toolbar">
      <TaskFilter
        v-model:status="status"
        v-model:sort="sort"
        v-model:course-id="courseId"
        v-model:keyword="keyword"
        :courses="courses"
      >
        <button
          ref="newTaskButton"
          type="button"
          class="primary"
          :disabled="busy"
          @click="openDialog('create')"
        >
          新增任务
        </button>
      </TaskFilter>
    </div>

    <ul v-if="visibleTasks.length" class="task-list">
      <TaskItem
        v-for="task in visibleTasks"
        :key="task.id"
        :task="task"
        :course-name="courseNames.get(task.courseId) || ''"
        :overdue="!task.completed && Boolean(task.dueDate) && task.dueDate < today"
        :busy="busy"
        @toggle="toggleTask(task)"
        @edit="openDialog('edit', task)"
        @remove="openDialog('delete', task)"
      />
    </ul>
    <p v-else class="empty">
      {{ tasks.length ? '当前筛选条件下没有任务。' : '还没有学习任务，点击「新增任务」创建。' }}
    </p>

    <dialog
      ref="dialog"
      class="task-dialog"
      aria-labelledby="task-dialog-title"
      @close="restoreFocus"
      @cancel="busy && $event.preventDefault()"
    >
      <template v-if="mode">
        <h2 id="task-dialog-title">
          {{ { create: '新增任务', edit: '编辑任务', delete: '删除任务' }[mode] }}
        </h2>
        <p v-if="dialogError" class="error" role="alert">{{ dialogError }}</p>
        <template v-if="mode === 'delete'">
          <p class="delete-copy">确定删除「{{ selectedTask.title }}」？</p>
          <div class="dialog-actions">
            <button type="button" data-cancel :disabled="busy" @click="dialog.close()">取消</button>
            <button type="button" class="danger" :disabled="busy" @click="deleteTask">
              确认删除
            </button>
          </div>
        </template>
        <TaskForm
          v-else
          :task="selectedTask"
          :initial-course-id="courseId"
          :courses="courses"
          :saving="busy"
          @save="saveTask"
          @cancel="dialog.close()"
        />
      </template>
    </dialog>
  </section>
</template>

<style scoped>
.tasks-page {
  width: 100%;
  min-width: 0;
  max-width: 1180px;
  margin-inline: 0;
  padding: 0;
  align-self: start;
  border-radius: 8px;
  background: transparent;
  color: var(--theme-text, #17263a);
}
.task-toolbar {
  container-type: inline-size;
  padding: 12px 0;
  border-block: 1px solid var(--line);
}
.page-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 16px;
}
h1 {
  margin: 0;
  font-size: clamp(1.4rem, 2.2vw, 1.85rem);
}
h2 {
  margin: 0 0 16px;
  font-size: 1.2rem;
}
.feedback {
  min-height: 0;
  margin: 5px 0;
  color: var(--theme-text, #315942);
  font-size: 0.875rem;
}
.task-list {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  background: var(--color-background);
  border: 1px solid var(--line);
  border-radius: 8px;
  list-style: none;
}
.empty {
  padding: 26px 14px;
  margin: 0;
  border: 1px dashed #a8b4c3;
  border-radius: 8px;
  color: var(--theme-text, #465870);
  text-align: center;
}
button {
  min-height: 44px;
  padding: 8px 14px;
  border: 1px solid #a8b4c3;
  border-radius: 8px;
  color: var(--theme-text, #17263a);
  background: var(--theme-surface, #fff);
  font: inherit;
  cursor: pointer;
}
button:disabled {
  opacity: 0.55;
  cursor: default;
}
.primary,
.danger {
  color: #fff;
}
.primary {
  background: var(--accent);
  border-color: var(--accent);
}
.danger {
  background: #9d2424;
  border-color: #9d2424;
}
.task-dialog {
  box-sizing: border-box;
  width: min(480px, calc(100% - 24px));
  max-height: calc(100% - 24px);
  padding: 20px;
  border: 1px solid #d5dfe9;
  border-radius: 8px;
  color: var(--theme-text, #17263a);
  background: var(--theme-surface, #fff);
}
.task-dialog::backdrop {
  background: rgb(23 38 58 / 45%);
}
.delete-copy {
  overflow-wrap: anywhere;
}
.dialog-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
.error {
  color: var(--theme-danger, #9d2424);
}
</style>
