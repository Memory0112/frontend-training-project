<template>
  <div class="course-progress">
    <h3 class="section-title">各课程学习进度</h3>

    <EmptyState
      v-if="!hasData"
      icon=""
      :title="courses.length === 0 ? '还没有课程' : '还没有任务'"
      :description="
        courses.length === 0 ? '先去添加一门课程吧' : '给课程添加几个任务后就能看到进度啦'
      "
    />

    <div v-else class="course-list">
      <div v-for="course in courseProgressList" :key="course.id" class="course-card">
        <div class="course-header">
          <div class="course-color" :style="{ backgroundColor: course.color }"></div>
          <div class="course-info">
            <span class="course-name">{{ course.name }}</span>
            <span class="course-teacher">{{ course.teacher }}</span>
          </div>
          <div class="course-rate" :class="rateClass(course.rate)">{{ course.rate }}%</div>
        </div>
        <div class="progress-bar-wrapper">
          <div
            class="progress-bar-fill"
            :style="{ width: course.rate + '%', backgroundColor: 'var(--accent)' }"
          ></div>
        </div>
        <div class="course-meta">
          <span>{{ course.done }}/{{ course.total }} 任务已完成</span>
          <span v-if="course.overdue > 0" class="overdue-tag">{{ course.overdue }} 个已逾期</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { localDate } from '@/utils/date.js'
import { computed } from 'vue'
import EmptyState from '../common/EmptyState.vue'

const props = defineProps({
  courses: { type: Array, default: () => [] },
  tasks: { type: Array, default: () => [] },
})

const hasData = computed(() => props.courses.length > 0)

const courseProgressList = computed(() => {
  const today = localDate()
  return props.courses
    .map((course) => {
      const courseTasks = props.tasks.filter((t) => t.courseId === course.id)
      const total = courseTasks.length
      const done = courseTasks.filter((t) => t.completed).length
      const overdue = courseTasks.filter(
        (t) => !t.completed && t.dueDate && t.dueDate < today,
      ).length
      const rate = total === 0 ? 0 : Math.round((done / total) * 100)
      return {
        id: course.id,
        name: course.name,
        teacher: course.teacher,
        color: course.color || '#3b82f6',
        total,
        done,
        overdue,
        rate,
      }
    })
    .sort((a, b) => b.total - a.total)
})

const rateClass = (rate) => {
  if (rate >= 80) return 'rate-high'
  if (rate >= 40) return 'rate-mid'
  return 'rate-low'
}
</script>

<style scoped>
.course-progress {
  background: var(--theme-surface, white);
  border-radius: 8px;
  padding: 20px;
  border: 1px solid var(--line);
}
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--theme-text, #111827);
  margin: 0 0 16px 0;
}
.course-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.course-card {
  padding: 14px;
  border: 1px solid #f3f4f6;
  border-radius: 10px;
  transition: box-shadow 0.2s;
}
.course-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}
.course-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}
.course-color {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex-shrink: 0;
}
.course-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.course-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--theme-text, #111827);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.course-teacher {
  font-size: 12px;
  color: var(--theme-muted, #6b7280);
}
.course-rate {
  font-size: 16px;
  font-weight: 700;
  flex-shrink: 0;
}
.rate-high,
.rate-mid,
.rate-low {
  color: var(--color-heading);
}
.progress-bar-wrapper {
  height: 8px;
  background: var(--theme-subtle, #f3f4f6);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}
.progress-bar-fill {
  height: 100%;
  border-radius: 4px;
  transition: width 0.4s ease;
}
.course-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--theme-muted, #6b7280);
}
.overdue-tag {
  color: var(--theme-danger, #ef4444);
  font-weight: 600;
}
@media (max-width: 640px) {
  .course-header {
    flex-wrap: wrap;
  }
  .course-rate {
    width: 100%;
    text-align: right;
  }
}
</style>
