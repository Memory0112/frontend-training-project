import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { useCourseStore } from '../src/stores/courseStore.js'
import { useTaskStore } from '../src/stores/taskStore.js'
import { useUserStore } from '../src/stores/userStore.js'

function boot(saved = {}) {
  const map = new Map(Object.entries(saved))
  globalThis.window = {
    localStorage: {
      getItem: (key) => map.get(key) ?? null,
      setItem: (key, value) => map.set(key, value),
      removeItem: (key) => map.delete(key),
    },
  }
  setActivePinia(createPinia())
  return { map, courses: useCourseStore(), tasks: useTaskStore(), user: useUserStore() }
}
test('seed, create, edit, complete, persist, cascade delete', async () => {
  const { courses, tasks, map } = boot()
  assert.equal(courses.courses.length, 4)
  assert.equal(tasks.tasks.length, 7)
  assert.equal(tasks.tasks.filter((task) => task.completed).length, 2)
  const course = courses.addCourse({ name: '  操作系统  ', category: '专业课', color: '#711a5f' })
  assert.equal(course.name, '操作系统')
  assert.ok(courses.updateCourse(course.id, { teacher: '陈老师' }))
  const task = tasks.addTask({
    courseId: course.id,
    title: '进程实验',
    dueDate: '2026-12-25',
    priority: 'high',
  })
  assert.ok(task)
  assert.ok(tasks.updateTask(task.id, { title: '进程调度实验' }))
  assert.equal(tasks.toggleTask(task.id).completed, true)
  await nextTick()
  const saved = Object.fromEntries(map)
  const restored = boot(saved)
  assert.equal(restored.tasks.getTasksByCourse(course.id)[0].completed, true)
  assert.equal(restored.courses.getCourseById(course.id).teacher, '陈老师')
  assert.equal(restored.courses.deleteCourse(course.id), true)
  assert.equal(restored.tasks.getTasksByCourse(course.id).length, 0)
  await nextTick()
})
test('invalid writes do not mutate records', () => {
  const { courses, tasks, user } = boot()
  const c = courses.courses[0]
  assert.equal(courses.addCourse({ name: ' ' }), null)
  assert.equal(courses.updateCourse(c.id, { name: ' ' }), null)
  assert.equal(c.name, '数据结构')
  assert.equal(courses.updateCourse(c.id, { category: '未知' }), null)
  assert.equal(tasks.addTask({ courseId: 'missing', title: '无效' }), null)
  assert.equal(tasks.addTask({ courseId: c.id, title: '无效日期', dueDate: '2026-02-30' }), null)
  assert.equal(tasks.updateTask(tasks.tasks[0].id, { completed: 'true' }), null)
  const original = { ...user.user }
  assert.equal(user.updateProfile({ nickname: '修改', weeklyGoal: 0 }), null)
  assert.deepEqual({ ...user.user }, original)
})
test('empty stored arrays stay empty; missing task data does not create orphan seeds', () => {
  const empty = boot({ 'studyhub:courses': '[]', 'studyhub:tasks': '[]' })
  assert.equal(empty.courses.courses.length, 0)
  assert.equal(empty.tasks.tasks.length, 0)
  const missing = boot({ 'studyhub:courses': '[]' })
  assert.equal(missing.tasks.tasks.length, 0)
})
test('damaged JSON recovers; profile theme persists; reset restores original seeds', async () => {
  const { courses, tasks, user, map } = boot({
    'studyhub:courses': '{',
    'studyhub:tasks': 'null',
    'studyhub:user': '{}',
  })
  assert.equal(courses.courses.length, 4)
  assert.equal(tasks.tasks.length, 7)
  user.updateProfile({ nickname: '测试', weeklyGoal: 12, theme: 'dark' })
  await nextTick()
  assert.equal(JSON.parse(map.get('studyhub:user')).theme, 'dark')
  courses.updateCourse(courses.courses[0].id, { name: '修改' })
  courses.resetCourses()
  tasks.resetTasks()
  user.resetProfile()
  assert.equal(courses.courses[0].name, '数据结构')
  assert.equal(user.user.theme, 'light')
  await nextTick()
})
