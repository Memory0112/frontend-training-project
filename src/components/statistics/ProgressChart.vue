<template>
  <div class="progress-chart">
    <h3 class="chart-title">任务完成情况</h3>

    <div class="ring-section">
      <div class="ring-wrapper">
        <svg class="ring-svg" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="12" />
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="var(--accent)"
            stroke-width="12"
            stroke-linecap="butt"
            :stroke-dasharray="circumference"
            :stroke-dashoffset="dashOffset"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div class="ring-center">
          <span class="ring-percent">{{ completionRate }}%</span>
          <span class="ring-label">完成率</span>
        </div>
      </div>
      <div class="ring-stats">
        <div class="stat-item">
          <span class="stat-num stat-done">{{ completed }}</span>
          <span class="stat-text">已完成</span>
        </div>
        <div class="stat-item">
          <span class="stat-num stat-total">{{ total }}</span>
          <span class="stat-text">总任务</span>
        </div>
        <div class="stat-item">
          <span class="stat-num stat-pending">{{ pending }}</span>
          <span class="stat-text">待完成</span>
        </div>
      </div>
    </div>

    <div class="bar-section">
      <h4 class="bar-title">待办紧急程度分布</h4>
      <div class="bar-list">
        <div v-for="p in priorityBars" :key="p.name" class="bar-item">
          <span class="bar-label">{{ p.label }}</span>
          <div class="bar-track">
            <div
              class="bar-fill"
              :style="{ width: p.percent + '%', backgroundColor: p.color }"
            ></div>
          </div>
          <span class="bar-value">{{ p.count }}</span>
        </div>
      </div>
    </div>

    <div class="week-section">
      <h4 class="week-title">未来 7 天待截止</h4>
      <div class="week-bars">
        <div v-for="(item, idx) in weekData" :key="idx" class="week-bar-col">
          <div
            class="week-bar"
            :style="{
              height: (item.count / Math.max(...weekData.map((d) => d.count), 1)) * 82 + 'px',
            }"
          ></div>
          <span class="week-count">{{ item.count }}</span
          ><span class="week-label">{{ item.label }}</span>
        </div>
      </div>
      <div v-if="weekData.every((d) => d.count === 0)" class="week-empty">
        未来 7 天没有待截止任务
      </div>
    </div>
  </div>
</template>

<script setup>
import { localDate } from '@/utils/date.js'
import { URGENCY_LEVELS } from '@/utils/taskUrgency.js'
import { computed } from 'vue'

const props = defineProps({
  completed: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  pending: { type: Number, default: 0 },
  tasks: { type: Array, default: () => [] },
})

const circumference = 2 * Math.PI * 52
const completionRate = computed(() => {
  if (props.total === 0) return 0
  return Math.round((props.completed / props.total) * 100)
})
const dashOffset = computed(() => {
  const filled = (completionRate.value / 100) * circumference
  return circumference - filled
})

const priorityBars = computed(() => {
  const priorities = URGENCY_LEVELS.map((level) => ({
    name: level.value,
    label: level.code,
    color: level.color,
  }))
  const pendingTasks = props.tasks.filter((t) => !t.completed)
  const maxCount = Math.max(pendingTasks.length, 1)
  return priorities.map((p) => {
    const count = pendingTasks.filter((t) => t.priority === p.name).length
    return { ...p, count, percent: Math.round((count / maxCount) * 100) }
  })
})

const weekData = computed(() => {
  const days = []
  const today = new Date()
  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)
    const dateStr = localDate(date)
    const count = props.tasks.filter((t) => t.dueDate === dateStr && !t.completed).length
    const label = i === 0 ? '今天' : i === 1 ? '明天' : `${date.getMonth() + 1}/${date.getDate()}`
    days.push({ dateStr, count, label })
  }
  return days
})
</script>

<style scoped>
.progress-chart {
  background: var(--theme-surface, white);
  border-radius: 8px;
  padding: 20px;
  border: 1px solid var(--line);
}
.chart-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text, #111827);
  margin: 0 0 20px 0;
}
.ring-section {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.ring-wrapper {
  position: relative;
  width: 140px;
  height: 140px;
}
.ring-svg {
  width: 100%;
  height: 100%;
}
.ring-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}
.ring-percent {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: var(--accent-text, var(--accent));
}
.ring-label {
  font-size: 12px;
  color: var(--theme-muted, #6b7280);
}
.ring-stats {
  display: flex;
  gap: 16px;
  flex: 1;
}
.stat-item {
  flex: 1;
  text-align: center;
  padding: 12px;
  background: var(--theme-surface, #f9fafb);
  border-radius: 8px;
}
.stat-num {
  display: block;
  font-size: 22px;
  font-weight: 700;
}
.stat-done {
  color: var(--theme-success, #10b981);
}
.stat-total {
  color: var(--theme-muted, #6b7280);
}
.stat-pending {
  color: var(--theme-danger, #f59e0b);
}
.stat-text {
  font-size: 12px;
  color: var(--theme-muted, #6b7280);
}
.bar-section {
  margin-bottom: 24px;
}
.bar-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text, #374151);
  margin: 0 0 12px 0;
}
.bar-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.bar-item {
  display: flex;
  align-items: center;
  gap: 10px;
}
.bar-label {
  width: 60px;
  font-size: 13px;
  color: var(--theme-text, #4b5563);
  flex-shrink: 0;
}
.bar-track {
  flex: 1;
  height: 10px;
  background: var(--theme-subtle, #f3f4f6);
  border-radius: 5px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  border-radius: 5px;
  transition: width 0.4s ease;
}
.bar-value {
  width: 20px;
  font-size: 13px;
  font-weight: 600;
  color: var(--theme-text, #374151);
  text-align: right;
}
.week-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text, #374151);
  margin: 0 0 12px 0;
}
.week-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 6px;
  height: 132px;
  padding-bottom: 4px;
}
.week-bar-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.week-bar {
  width: 20px;
  background: var(--accent);
  border-radius: 4px 4px 0 0;
  min-height: 0;
  transition: height 0.3s ease;
}
.week-label {
  font-size: 11px;
  color: var(--theme-muted, #6b7280);
}
.week-empty {
  text-align: center;
  font-size: 13px;
  color: var(--theme-muted, #9ca3af);
  padding: 12px;
}
@media (max-width: 640px) {
  .ring-section {
    flex-direction: column;
  }
  .ring-stats {
    width: 100%;
  }
  .week-bar {
    width: 14px;
  }
  .week-label {
    font-size: 10px;
  }
}
.week-count {
  font-size: 11px;
  color: var(--muted);
}
</style>
