<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCourseStore } from '../stores/courseStore.js'
import { useTaskStore } from '../stores/taskStore.js'
import { useUserStore } from '../stores/userStore.js'
import StatCard from '../components/dashboard/StatCard.vue'

const courseStore = useCourseStore()
const taskStore = useTaskStore()
const userStore = useUserStore()
const courses = computed(() => courseStore.courses)
const tasks = computed(() => taskStore.tasks)
const completed = computed(() => tasks.value.filter(t => t.completed).length)
const pending = computed(() => tasks.value.filter(t => !t.completed).length)
const completionRate = computed(() => tasks.value.length ? Math.round(completed.value / tasks.value.length * 100) : 0)
const priorityText = { high: '高优先级', medium: '中优先级', low: '低优先级' }
const pad = n => String(n).padStart(2, '0')
function todayString() { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` }
const today = todayString()
const upcoming = computed(() => tasks.value.filter(t => !t.completed).slice().sort((a,b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31')).slice(0, 5))
const recentCourses = computed(() => courses.value.slice(0, 4).map(course => {
 const all = tasks.value.filter(task => task.courseId === course.id)
 const finished = all.filter(task => task.completed).length
 return { ...course, finished, total: all.length, percent: all.length ? Math.round(finished / all.length * 100) : 0 }
}))
const getCourseName = id => courseStore.getCourseById(id)?.name || '未关联课程'
const readableDate = date => date ? date.replaceAll('-', '/') : '未设置日期'
</script>

<template>
  <section class="page-stack dashboard-page">
    <div class="dashboard-hero">
      <div><p class="eyebrow">YOUR LEARNING SPACE</p><h1>你好，{{ userStore.user?.nickname || '学习者' }} <span aria-hidden="true">✦</span></h1><p>把今天的小目标，变成看得见的进步。</p></div>
      <RouterLink to="/tasks" class="hero-action">查看学习任务 <span aria-hidden="true">↗</span></RouterLink>
    </div>
    <div class="stats-grid">
      <StatCard label="我的课程" :value="courses.length" description="正在管理的课程" symbol="▤" tone="blue" />
      <StatCard label="待办任务" :value="pending" description="还有任务等待完成" symbol="◷" tone="amber" />
      <StatCard label="已完成任务" :value="completed" description="每一步都算数" symbol="✓" tone="green" />
      <StatCard label="任务完成率" :value="`${completionRate}%`" description="根据任务完成状态计算" symbol="◉" tone="violet" />
    </div>
    <div class="dashboard-columns">
      <section class="panel" aria-labelledby="upcoming-title">
        <div class="panel-heading"><div><p class="eyebrow">UP NEXT</p><h2 id="upcoming-title">近期任务</h2></div><RouterLink to="/tasks" class="text-link">全部任务 ↗</RouterLink></div>
        <div v-if="!upcoming.length" class="mini-empty">暂无待办任务，做得不错！</div>
        <ul v-else class="upcoming-list"><li v-for="task in upcoming" :key="task.id" class="upcoming-item">
          <span class="task-status-dot" :class="`priority-${task.priority}`"></span>
          <div class="upcoming-detail"><strong>{{ task.title }}</strong><span>{{ getCourseName(task.courseId) }} · {{ priorityText[task.priority] || '普通任务' }}</span></div>
          <span class="task-date" :class="{ overdue: task.dueDate && task.dueDate < today }">{{ readableDate(task.dueDate) }}</span>
        </li></ul>
      </section>
      <section class="panel" aria-labelledby="course-progress-title">
        <div class="panel-heading"><div><p class="eyebrow">MY COURSES</p><h2 id="course-progress-title">课程进度</h2></div><RouterLink to="/courses" class="text-link">全部课程 ↗</RouterLink></div>
        <div v-if="!recentCourses.length" class="mini-empty">还没有课程，去添加第一门课程吧。</div>
        <ul v-else class="progress-list"><li v-for="course in recentCourses" :key="course.id"><div class="progress-label"><span class="course-name"><span class="course-color" :style="{ background: course.color }"></span>{{ course.name }}</span><span>{{ course.finished }}/{{ course.total }}</span></div><div class="progress-track"><div class="progress-fill" :style="{ width: `${course.percent}%`, background: course.color || '#6577d8' }"></div></div></li></ul>
        <p class="panel-note">进度按已完成任务数 / 课程任务总数计算，暂无任务时为 0%。</p>
      </section>
    </div>
  </section>
</template>
