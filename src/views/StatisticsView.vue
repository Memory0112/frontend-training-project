<template>
  <div class="statistics-view">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">📊 学习统计</h1>
      <p class="page-desc">掌握你的学习节奏，追踪每一个进度</p>
    </div>

    <!-- 整体统计数据 -->
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-icon">📚</div>
        <div class="summary-info">
          <span class="summary-num">{{ courseStore.courses.length }}</span>
          <span class="summary-label">课程总数</span>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-icon">📋</div>
        <div class="summary-info">
          <span class="summary-num">{{ taskStore.tasks.length }}</span>
          <span class="summary-label">任务总数</span>
        </div>
      </div>
      <div class="summary-card done">
        <div class="summary-icon">✅</div>
        <div class="summary-info">
          <span class="summary-num">{{ completedCount }}</span>
          <span class="summary-label">已完成</span>
        </div>
      </div>
      <div class="summary-card pending">
        <div class="summary-icon">⏳</div>
        <div class="summary-info">
          <span class="summary-num">{{ pendingCount }}</span>
          <span class="summary-label">待完成</span>
        </div>
      </div>
    </div>

    <!-- 统计主体内容 -->
    <div class="main-content">
      <div class="content-left">
        <ProgressChart
          :completed="completedCount"
          :total="totalCount"
          :pending="pendingCount"
          :tasks="taskStore.tasks"
        />
      </div>
      <div class="content-right">
        <CourseProgress
          :courses="courseStore.courses"
          :tasks="taskStore.tasks"
        />
      </div>
    </div>

    <!-- 筛选控制区 -->
    <div class="filter-section">
      <span class="filter-label">按完成状态查看：</span>
      <div class="filter-tabs">
        <button class="filter-tab" :class="{ active: statusFilter === 'all' }" @click="statusFilter = 'all'">
          全部 ({{ totalCount }})
        </button>
        <button class="filter-tab done-tab" :class="{ active: statusFilter === 'done' }" @click="statusFilter = 'done'">
          已完成 ({{ completedCount }})
        </button>
        <button class="filter-tab pending-tab" :class="{ active: statusFilter === 'pending' }" @click="statusFilter = 'pending'">
          待完成 ({{ pendingCount }})
        </button>
      </div>
    </div>

    <!-- 任务快速预览 -->
    <div v-if="filteredTasks.length > 0" class="preview-list">
      <h3 class="preview-title">任务快速预览</h3>
      <div class="preview-items">
        <div
          v-for="task in filteredTasks.slice(0, 8)"
          :key="task.id"
          class="preview-item"
          :class="{ overdue: isOverdue(task) && !task.completed }"
        >
          <span class="task-check">{{ task.completed ? '✅' : '⬜' }}</span>
          <span class="task-title">{{ task.title }}</span>
          <span class="task-priority" :class="'p-' + task.priority">{{ priorityLabel(task.priority) }}</span>
          <span v-if="task.dueDate" class="task-due">📅 {{ task.dueDate }}</span>
        </div>
      </div>
    </div>

    <!-- 空状态兜底 -->
    <EmptyState
      v-if="totalCount === 0"
      icon="📊"
      title="暂无统计数据"
      description="添加课程和任务后，这里会展示你的学习情况"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTaskStore } from '@/stores/taskStore'
import { useCourseStore } from '@/stores/courseStore'
import ProgressChart from '@/components/statistics/ProgressChart.vue'
import CourseProgress from '@/components/statistics/CourseProgress.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const taskStore = useTaskStore()
const courseStore = useCourseStore()

const statusFilter = ref('all')

const totalCount = computed(() => taskStore.tasks.length)
const completedCount = computed(() => taskStore.tasks.filter(t => t.completed).length)
const pendingCount = computed(() => taskStore.tasks.filter(t => !t.completed).length)

const filteredTasks = computed(() => {
  if (statusFilter.value === 'done') return taskStore.tasks.filter(t => t.completed)
  if (statusFilter.value === 'pending') return taskStore.tasks.filter(t => !t.completed)
  return taskStore.tasks
})

const priorityLabel = (p) => ({ high: '高', medium: '中', low: '低' }[p] || p)

const isOverdue = (task) => {
  if (!task.dueDate) return false
  return task.dueDate < new Date().toISOString().split('T')[0]
}
</script>

<style scoped>
.statistics-view { padding: 24px; max-width: 1200px; margin: 0 auto; }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 24px; font-weight: 700; color: #111827; margin: 0 0 4px 0; }
.page-desc { font-size: 14px; color: #6b7280; margin: 0; }

.summary-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 16px; margin-bottom: 24px;
}
.summary-card {
  background: white; border-radius: 12px; padding: 16px;
  display: flex; align-items: center; gap: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  border-left: 4px solid #3b82f6;
}
.summary-card.done { border-left-color: #10b981; }
.summary-card.pending { border-left-color: #f59e0b; }
.summary-icon { font-size: 28px; }
.summary-info { display: flex; flex-direction: column; }
.summary-num { font-size: 22px; font-weight: 700; color: #111827; line-height: 1.2; }
.summary-label { font-size: 12px; color: #6b7280; }

.main-content { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 24px; }

.filter-section {
  background: white; border-radius: 12px; padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08); margin-bottom: 16px;
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
}
.filter-label { font-size: 14px; color: #6b7280; flex-shrink: 0; }
.filter-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-tab {
  padding: 6px 14px; border: 1px solid #e5e7eb; border-radius: 20px;
  background: white; font-size: 13px; color: #4b5563; cursor: pointer;
  transition: all 0.2s;
}
.filter-tab:hover { border-color: #3b82f6; color: #3b82f6; }
.filter-tab.active { background: #3b82f6; border-color: #3b82f6; color: white; }
.filter-tab.done-tab.active { background: #10b981; border-color: #10b981; }
.filter-tab.pending-tab.active { background: #f59e0b; border-color: #f59e0b; }

.preview-list {
  background: white; border-radius: 12px; padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}
.preview-title { font-size: 15px; font-weight: 600; color: #111827; margin: 0 0 12px 0; }
.preview-items { display: flex; flex-direction: column; gap: 8px; }
.preview-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; background: #f9fafb; border-radius: 8px; font-size: 13px;
}
.preview-item.overdue { background: #fef2f2; border: 1px solid #fecaca; }
.task-check { flex-shrink: 0; }
.task-title { flex: 1; color: #374151; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.task-priority { font-size: 11px; padding: 2px 8px; border-radius: 10px; flex-shrink: 0; }
.p-high { background: #fee2e2; color: #dc2626; }
.p-medium { background: #fef3c7; color: #d97706; }
.p-low { background: #d1fae5; color: #059669; }
.task-due { font-size: 12px; color: #6b7280; flex-shrink: 0; }

@media (max-width: 900px) {
  .summary-grid { grid-template-columns: repeat(2, 1fr); }
  .main-content { grid-template-columns: 1fr; }
}
@media (max-width: 480px) {
  .statistics-view { padding: 16px; }
  .summary-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .summary-num { font-size: 18px; }
  .preview-item { flex-wrap: wrap; }
  .task-due { width: 100%; margin-top: 4px; }
}
</style>
