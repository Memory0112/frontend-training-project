<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCourseStore } from '../stores/courseStore.js'
import { useTaskStore } from '../stores/taskStore.js'
import { useUserStore } from '../stores/userStore.js'
import { urgencyLabel } from '@/utils/taskUrgency.js'
import StatCard from '../components/dashboard/StatCard.vue'

const courseStore = useCourseStore()
const taskStore = useTaskStore()
const userStore = useUserStore()
const courses = computed(() => courseStore.courses)
const tasks = computed(() => taskStore.tasks)
const completed = computed(() => tasks.value.filter((t) => t.completed).length)
const pending = computed(() => tasks.value.filter((t) => !t.completed).length)
const completionRate = computed(() =>
  tasks.value.length ? Math.round((completed.value / tasks.value.length) * 100) : 0,
)
const pad = (n) => String(n).padStart(2, '0')
function todayString() {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const today = todayString()
const upcoming = computed(() =>
  tasks.value
    .filter((t) => !t.completed)
    .slice()
    .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'))
    .slice(0, 5),
)
const recentCourses = computed(() =>
  courses.value.slice(0, 4).map((course) => {
    const all = tasks.value.filter((task) => task.courseId === course.id)
    const finished = all.filter((task) => task.completed).length
    return {
      ...course,
      finished,
      total: all.length,
      percent: all.length ? Math.round((finished / all.length) * 100) : 0,
    }
  }),
)
const getCourseName = (id) => courseStore.getCourseById(id)?.name || '未关联课程'
const readableDate = (date) => (date ? date.replaceAll('-', '/') : '未设置日期')
</script>

<template>
  <section class="page-stack dashboard-page">
    <div class="dashboard-hero">
      <div>
        <h1>你好，{{ userStore.user?.nickname || '学习者' }}</h1>
        <p>当前有 {{ pending }} 个任务待完成。</p>
      </div>
      <RouterLink to="/tasks" class="hero-action">查看学习任务</RouterLink>
    </div>
    <div class="stats-grid" aria-label="学习概览">
      <StatCard label="我的课程" :value="courses.length" />
      <StatCard label="任务总数" :value="tasks.length" />
      <StatCard label="待办任务" :value="pending" />
      <StatCard label="已完成任务" :value="completed" />
      <StatCard label="任务完成率" :value="`${completionRate}%`" />
    </div>
    <div class="dashboard-columns">
      <section class="panel" aria-labelledby="upcoming-title">
        <div class="panel-heading">
          <div><h2 id="upcoming-title">近期任务</h2></div>
          <RouterLink to="/tasks" class="text-link">全部任务</RouterLink>
        </div>
        <div v-if="!upcoming.length" class="mini-empty">暂无待办任务，做得不错！</div>
        <ul v-else class="upcoming-list">
          <li v-for="task in upcoming" :key="task.id" class="upcoming-item">
            <span class="task-status-dot" :class="`priority-${task.priority}`"></span>
            <div class="upcoming-detail">
              <strong>{{ task.title }}</strong
              ><span>{{ getCourseName(task.courseId) }} · {{ urgencyLabel(task.priority) }}</span>
            </div>
            <span class="task-date" :class="{ overdue: task.dueDate && task.dueDate < today }"
              >{{ task.dueDate && task.dueDate < today ? '已逾期 · ' : ''
              }}{{ readableDate(task.dueDate) }}</span
            >
          </li>
        </ul>
      </section>
      <section class="panel" aria-labelledby="course-progress-title">
        <div class="panel-heading">
          <div><h2 id="course-progress-title">课程进度</h2></div>
          <RouterLink to="/courses" class="text-link">全部课程</RouterLink>
        </div>
        <div v-if="!recentCourses.length" class="mini-empty">还没有课程，去添加第一门课程吧。</div>
        <ul v-else class="progress-list">
          <li v-for="course in recentCourses" :key="course.id">
            <div class="progress-label">
              <RouterLink
                class="course-name text-link"
                :to="{ name: 'course-detail', params: { id: course.id } }"
                >{{ course.name }}</RouterLink
              ><span>{{ course.finished }}/{{ course.total }}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" :style="{ width: `${course.percent}%` }"></div>
            </div>
          </li>
        </ul>
        <p class="panel-note">进度按已完成任务数 / 课程任务总数计算，暂无任务时为 0%。</p>
      </section>
    </div>
  </section>
</template>
