import { defineStore } from 'pinia'
import { ref } from 'vue'

/**
 * Task Store —— 按 api-contract.md 约定实现
 * 数据结构：{ id, courseId, title, dueDate, priority, completed }
 */

const generateId = () => 'task-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

const STORAGE_KEY = 'studyhub:tasks'

const mockTasks = [
  { id: 'task-001', courseId: 'course-001', title: '完成哈夫曼树实验报告', dueDate: '2026-12-20', priority: 'high', completed: false },
  { id: 'task-002', courseId: 'course-001', title: '第 3 章课后习题', dueDate: '2026-12-15', priority: 'medium', completed: true },
  { id: 'task-003', courseId: 'course-002', title: '英语四级真题听力练习', dueDate: '2026-12-25', priority: 'medium', completed: false },
  { id: 'task-004', courseId: 'course-003', title: '阅读《理想国》第 5 卷', dueDate: '2026-12-18', priority: 'low', completed: true },
  { id: 'task-005', courseId: 'course-003', title: '撰写读书报告大纲', dueDate: '2026-12-30', priority: 'high', completed: false },
  { id: 'task-006', courseId: 'course-002', title: '背 50 个核心词汇', dueDate: '2026-12-17', priority: 'low', completed: false }
]

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      if (Array.isArray(data) && data.length > 0) return data
    }
  } catch (e) {
    console.warn('taskStore: localStorage 读取失败', e)
  }
  return [...mockTasks]
}

function saveToStorage(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch (e) {
    console.warn('taskStore: localStorage 保存失败', e)
  }
}

export const useTaskStore = defineStore('task', () => {
  const tasks = ref(loadFromStorage())

  function addTask(taskData) {
    if (!taskData.title || !taskData.title.trim()) {
      console.error('addTask: title 不能为空')
      return null
    }
    const newTask = {
      id: generateId(),
      courseId: taskData.courseId || '',
      title: taskData.title.trim(),
      dueDate: taskData.dueDate || '',
      priority: taskData.priority || 'medium',
      completed: false
    }
    tasks.value.push(newTask)
    saveToStorage(tasks.value)
    return newTask
  }

  function updateTask(id, updates) {
    const idx = tasks.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      tasks.value[idx] = { ...tasks.value[idx], ...updates }
      saveToStorage(tasks.value)
      return tasks.value[idx]
    }
    console.warn('updateTask: 未找到任务 id=', id)
    return null
  }

  function deleteTask(id) {
    tasks.value = tasks.value.filter(t => t.id !== id)
    saveToStorage(tasks.value)
  }

  function toggleTask(id) {
    const task = tasks.value.find(t => t.id === id)
    if (task) {
      task.completed = !task.completed
      saveToStorage(tasks.value)
    }
  }

  function getTasksByCourse(courseId) {
    return tasks.value.filter(t => t.courseId === courseId)
  }

  function deleteByCourse(courseId) {
    tasks.value = tasks.value.filter(t => t.courseId !== courseId)
    saveToStorage(tasks.value)
  }

  function resetToMock() {
    tasks.value = [...mockTasks]
    saveToStorage(tasks.value)
  }

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    getTasksByCourse,
    deleteByCourse,
    resetToMock
  }
})
