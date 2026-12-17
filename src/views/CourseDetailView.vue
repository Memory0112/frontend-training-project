<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useCourseStore } from '@/stores/courseStore.js'
import { useTaskStore } from '@/stores/taskStore.js'
import CourseMaterials from '@/components/courses/CourseMaterials.vue'
import EmptyState from '@/components/common/EmptyState.vue'

const route = useRoute()
const courseStore = useCourseStore()
const taskStore = useTaskStore()
const course = computed(() => courseStore.getCourseById(route.params.id))
const tasks = computed(() => taskStore.getTasksByCourse(route.params.id))
const done = computed(() => tasks.value.filter((task) => task.completed).length)
const rate = computed(() =>
  tasks.value.length ? Math.round((done.value / tasks.value.length) * 100) : 0,
)
</script>

<template>
  <section class="page-stack">
    <RouterLink to="/courses" class="text-link">← 返回我的课程</RouterLink>
    <template v-if="course">
      <header class="detail-heading" :style="{ '--course-accent': course.color }">
        <div>
          <h1>{{ course.name }}</h1>
          <p>{{ course.teacher || '未填写教师' }} · {{ course.category }}</p>
        </div>
        <RouterLink
          class="detail-action"
          :to="{ name: 'tasks', query: { courseId: course.id, create: '1' } }"
          >新增关联任务</RouterLink
        >
      </header>
      <div class="panel">
        <div class="detail-metrics">
          <div>
            关联任务<strong>{{ tasks.length }}</strong>
          </div>
          <div>
            已完成<strong>{{ done }}</strong>
          </div>
          <div>
            完成率<strong>{{ rate }}%</strong>
          </div>
        </div>
        <div
          class="progress-track"
          role="progressbar"
          :aria-valuenow="rate"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="课程完成率"
        >
          <div class="progress-fill" :style="{ width: rate + '%' }"></div>
        </div>
      </div>
      <section class="panel">
        <div class="panel-heading">
          <h2>关联任务</h2>
          <RouterLink class="text-link" :to="{ name: 'tasks', query: { courseId: course.id } }"
            >管理任务</RouterLink
          >
        </div>
        <EmptyState
          v-if="!tasks.length"
          title="暂无关联任务"
          description="新增任务后即可查看课程进度。"
        />
        <ul v-else class="detail-tasks">
          <li v-for="task in tasks" :key="task.id">
            <div>
              <strong>{{ task.title }}</strong
              ><small>{{ task.dueDate || '未设置截止日期' }}</small>
            </div>
            <span :class="['task-label', { done: task.completed }]">{{
              task.completed ? '已完成' : '待完成'
            }}</span>
          </li>
        </ul>
      </section>
      <div class="panel"><CourseMaterials :key="course.id" :course-id="course.id" /></div>
    </template>
    <EmptyState v-else title="找不到该课程" description="课程可能已被删除。" />
  </section>
</template>

<style scoped>
.detail-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: color-mix(in srgb, var(--course-accent, #711a5f) 18%, var(--color-background));
}
h1 {
  font-size: 27px;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.detail-heading p {
  color: var(--muted);
}
.detail-action {
  background: var(--accent);
  color: #fff;
  padding: 10px 14px;
  border-radius: 5px;
  font-size: 14px;
}
.detail-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
  color: var(--muted);
  font-size: 13px;
}
.detail-metrics strong {
  display: block;
  font-size: 24px;
  color: var(--color-heading);
  font-weight: 650;
}
.detail-tasks {
  list-style: none;
  padding: 0;
  margin: 0;
}
.detail-tasks li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid var(--line);
}
.detail-tasks strong {
  font-weight: 600;
  overflow-wrap: anywhere;
}
.detail-tasks small {
  display: block;
  color: var(--muted);
}
.task-label {
  color: var(--muted);
  white-space: nowrap;
  font-size: 12px;
}
.task-label.done {
  color: var(--success, #16734b);
}
</style>
