<template>
  <div class="statistics-view">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1 class="page-title">学习统计</h1>
    </div>

    <!-- 整体统计数据 -->
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-info">
          <span class="summary-num">{{ courseStore.courses.length }}</span>
          <span class="summary-label">课程总数</span>
        </div>
      </div>
      <div class="summary-card">
        <div class="summary-info">
          <span class="summary-num">{{ taskStore.tasks.length }}</span>
          <span class="summary-label">任务总数</span>
        </div>
      </div>
      <div class="summary-card done">
        <div class="summary-info">
          <span class="summary-num">{{ completedCount }}</span>
          <span class="summary-label">已完成</span>
        </div>
      </div>
      <div class="summary-card pending">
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
        <CourseProgress :courses="courseStore.courses" :tasks="taskStore.tasks" />
      </div>
    </div>

    <!-- 筛选控制区 -->
    <div class="filter-section">
      <span class="filter-label">按完成状态查看：</span>
      <div class="filter-tabs">
        <button
          class="filter-tab"
          :aria-pressed="statusFilter === 'all'"
          :class="{ active: statusFilter === 'all' }"
          @click="statusFilter = 'all'"
        >
          全部 ({{ totalCount }})
        </button>
        <button
          class="filter-tab done-tab"
          :aria-pressed="statusFilter === 'done'"
          :class="{ active: statusFilter === 'done' }"
          @click="statusFilter = 'done'"
        >
          已完成 ({{ completedCount }})
        </button>
        <button
          class="filter-tab pending-tab"
          :aria-pressed="statusFilter === 'pending'"
          :class="{ active: statusFilter === 'pending' }"
          @click="statusFilter = 'pending'"
        >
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
          <span class="task-check">{{ task.completed ? '已完成' : '待完成' }}</span>
          <span class="task-title">{{ task.title }}</span>
          <UrgencyBadge :priority="task.priority" />
          <span v-if="task.dueDate" class="task-due">{{ task.dueDate }}</span>
        </div>
      </div>
    </div>

    <!-- 空状态兜底 -->
    <EmptyState
      v-if="filteredTasks.length === 0"
      icon=""
      :title="totalCount ? '当前筛选没有任务' : '暂无统计数据'"
      :description="totalCount ? '请选择其他完成状态。' : '添加课程和任务后可查看学习情况。'"
    />
  </div>
</template>

<script setup>
import { localDate } from '@/utils/date.js'
import { ref, computed } from 'vue'
import { useTaskStore } from '@/stores/taskStore'
import { useCourseStore } from '@/stores/courseStore'
import ProgressChart from '@/components/statistics/ProgressChart.vue'
import CourseProgress from '@/components/statistics/CourseProgress.vue'
import UrgencyBadge from '@/components/tasks/UrgencyBadge.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const taskStore = useTaskStore()
const courseStore = useCourseStore()

const statusFilter = ref('all')

const totalCount = computed(() => taskStore.tasks.length)
const completedCount = computed(() => taskStore.tasks.filter((t) => t.completed).length)
const pendingCount = computed(() => taskStore.tasks.filter((t) => !t.completed).length)

const filteredTasks = computed(() => {
  if (statusFilter.value === 'done') return taskStore.tasks.filter((t) => t.completed)
  if (statusFilter.value === 'pending') return taskStore.tasks.filter((t) => !t.completed)
  return taskStore.tasks
})

const isOverdue = (task) => {
  if (!task.dueDate) return false
  return task.dueDate < localDate()
}
</script>

<style scoped>
.statistics-view {
  padding: 0;
  max-width: 1200px;
  margin: 0 auto;
}
.page-header {
  margin-bottom: 24px;
}
.page-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--theme-text, #111827);
  margin: 0 0 4px 0;
}
.page-desc {
  font-size: 14px;
  color: var(--theme-muted, #6b7280);
  margin: 0;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.summary-card {
  background: var(--theme-surface, white);
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--line);
}

.summary-icon {
  font-size: 28px;
}
.summary-info {
  display: flex;
  flex-direction: column;
}
.summary-num {
  font-size: 22px;
  font-weight: 700;
  color: var(--theme-text, #111827);
  line-height: 1.2;
}
.summary-label {
  font-size: 12px;
  color: var(--theme-muted, #6b7280);
}

.main-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 24px;
}

.filter-section {
  background: var(--theme-surface, white);
  border-radius: 8px;
  padding: 16px;
  border: 1px solid var(--line);
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.filter-label {
  font-size: 14px;
  color: var(--theme-muted, #6b7280);
  flex-shrink: 0;
}
.filter-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.filter-tab {
  padding: 6px 14px;
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  background: var(--theme-surface, white);
  font-size: 13px;
  color: var(--theme-text, #4b5563);
  cursor: pointer;
  transition: all 0.2s;
}
.filter-tab:hover {
  border-color: var(--accent);
  color: var(--accent-text, var(--accent));
}
.filter-tab.active {
  background: var(--accent);
  border-color: var(--accent);
  color: white;
}

.preview-list {
  background: var(--theme-surface, white);
  border-radius: 8px;
  padding: 20px;
  border: 1px solid var(--line);
}
.preview-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--theme-text, #111827);
  margin: 0 0 12px 0;
}
.preview-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.preview-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: var(--theme-surface, #f9fafb);
  border-radius: 8px;
  font-size: 13px;
}
.preview-item.overdue {
  background: var(--theme-subtle, #fef2f2);
  border: 1px solid #fecaca;
}
.task-check {
  flex-shrink: 0;
  font-size: 11px;
  color: var(--muted);
}
.task-title {
  flex: 1;
  color: var(--theme-text, #374151);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.task-priority {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 10px;
  flex-shrink: 0;
}
.p-high {
  background: var(--theme-danger-soft, #fee2e2);
  color: var(--theme-danger, #dc2626);
}
.p-medium {
  background: #fef3c7;
  color: var(--theme-danger, #d97706);
}
.p-low {
  background: #d1fae5;
  color: var(--theme-success, #059669);
}
.task-due {
  font-size: 12px;
  color: var(--theme-muted, #6b7280);
  flex-shrink: 0;
}

@media (max-width: 900px) {
  .summary-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .main-content {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 480px) {
  .statistics-view {
    padding: 0;
  }
  .summary-grid {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .summary-num {
    font-size: 18px;
  }
  .preview-item {
    flex-wrap: wrap;
  }
  .task-due {
    width: 100%;
    margin-top: 4px;
  }
}
</style>
