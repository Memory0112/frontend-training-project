/**
 * taskStore.js — 学习任务 Store
 * 负责人：成员 D
 *
 * 接口约定见 docs/api-contract.md 第 3.2 节：
 * - 状态：tasks
 * - 操作：addTask / updateTask / deleteTask / toggleTask / getTasksByCourse
 * 约束：
 * - 任务必须关联一门已存在的课程，否则不允许创建
 * - 数据变更自动持久化到 localStorage（键：studyhub:tasks）
 */
import { watch } from 'vue'
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { loadData, saveData, STORAGE_KEYS } from '../utils/storage.js'
import { mockTasks } from '../data/mockData.js'
import { useCourseStore } from './courseStore.js'

/** 优先级合法取值 */
const VALID_PRIORITIES = ['high', 'medium', 'low']

/** 判断数据是否为合法任务数组（用于 localStorage 数据校验） */
function isTaskArray(value) {
  return Array.isArray(value) && value.every(
    (item) => item && typeof item.id === 'string' && typeof item.courseId === 'string',
  )
}

/** 生成任务唯一 ID */
function generateTaskId() {
  return `task-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

export const useTaskStore = defineStore('task', () => {
  // 首次访问无数据时加载 Mock 数据；本地数据损坏时同样回退
  const tasks = ref(loadData(STORAGE_KEYS.tasks, mockTasks, isTaskArray))

  // 数据变化时自动保存
  watch(
    tasks,
    (value) => {
      saveData(STORAGE_KEYS.tasks, value)
    },
    { deep: true },
  )

  /**
   * 新增学习任务
   * @param {{ courseId: string, title: string, dueDate?: string, priority?: string, completed?: boolean }} taskData
   * @returns {object|null} 成功返回创建后的任务对象，失败返回 null
   */
  function addTask(taskData) {
    if (!taskData) {
      return null
    }
    const title = typeof taskData.title === 'string' ? taskData.title.trim() : ''
    if (title === '') {
      return null
    }
    // 任务必须关联一门已存在的课程
    const courseStore = useCourseStore()
    if (!courseStore.getCourseById(taskData.courseId)) {
      return null
    }
    const task = {
      id: generateTaskId(),
      courseId: taskData.courseId,
      title,
      dueDate: taskData.dueDate || '',
      priority: VALID_PRIORITIES.includes(taskData.priority) ? taskData.priority : 'medium',
      completed: Boolean(taskData.completed),
    }
    tasks.value.push(task)
    return task
  }

  /**
   * 修改任务
   * @param {string} id 任务 ID
   * @param {object} updates 要更新的字段
   * @returns {object|null} 成功返回更新后的任务对象，ID 不存在或更新无效返回 null
   */
  function updateTask(id, updates) {
    const task = tasks.value.find((item) => item.id === id)
    if (!task || !updates) {
      return null
    }
    const allowed = { ...updates }
    delete allowed.id
    // 更新关联课程时，目标课程必须存在
    if (allowed.courseId !== undefined) {
      const courseStore = useCourseStore()
      if (!courseStore.getCourseById(allowed.courseId)) {
        return null
      }
    }
    // 优先级字段做合法性校验
    if (allowed.priority !== undefined && !VALID_PRIORITIES.includes(allowed.priority)) {
      return null
    }
    // 标题不允许改为空
    if (allowed.title !== undefined) {
      if (typeof allowed.title !== 'string' || allowed.title.trim() === '') {
        return null
      }
      allowed.title = allowed.title.trim()
    }
    Object.assign(task, allowed)
    return task
  }

  /**
   * 删除任务
   * @param {string} id 任务 ID
   * @returns {boolean} 是否删除成功
   */
  function deleteTask(id) {
    const index = tasks.value.findIndex((item) => item.id === id)
    if (index === -1) {
      return false
    }
    tasks.value.splice(index, 1)
    return true
  }

  /**
   * 删除指定课程的全部任务（供 courseStore 删除课程时级联调用）
   * @param {string} courseId 课程 ID
   */
  function deleteTasksByCourse(courseId) {
    tasks.value = tasks.value.filter((item) => item.courseId !== courseId)
  }

  /**
   * 切换任务完成状态
   * @param {string} id 任务 ID
   * @returns {object|null} 成功返回更新后的任务对象，ID 不存在返回 null
   */
  function toggleTask(id) {
    const task = tasks.value.find((item) => item.id === id)
    if (!task) {
      return null
    }
    task.completed = !task.completed
    return task
  }

  /**
   * 查询指定课程的任务
   * @param {string} courseId 课程 ID
   * @returns {Array} 该课程下的任务数组（不含任务时返回空数组）
   */
  function getTasksByCourse(courseId) {
    return tasks.value.filter((item) => item.courseId === courseId)
  }

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    deleteTasksByCourse,
    toggleTask,
    getTasksByCourse,
  }
})
