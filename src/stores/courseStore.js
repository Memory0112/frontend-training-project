/**
 * courseStore.js — 课程 Store
 * 负责人：成员 D
 *
 * 接口约定见 docs/api-contract.md 第 3.1 节：
 * - 状态：courses
 * - 操作：addCourse / updateCourse / deleteCourse / getCourseById
 * 课程 ID 由 Store 统一生成，业务页面不自行生成 ID。
 * 删除课程时级联删除其关联任务（通过 taskStore）。
 * 数据变更自动持久化到 localStorage（键：studyhub:courses）。
 */
import { watch } from 'vue'
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { loadData, saveData, STORAGE_KEYS } from '../utils/storage.js'
import { mockCourses } from '../data/mockData.js'
import { useTaskStore } from './taskStore.js'

/** 判断数据是否为合法课程数组（用于 localStorage 数据校验） */
function isCourseArray(value) {
  return Array.isArray(value) && value.every(
    (item) => item && typeof item.id === 'string' && typeof item.name === 'string',
  )
}

/** 生成课程唯一 ID */
function generateCourseId() {
  return `course-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}

export const useCourseStore = defineStore('course', () => {
  // 首次访问无数据时加载 Mock 数据；本地数据损坏时同样回退
  const courses = ref(loadData(STORAGE_KEYS.courses, mockCourses, isCourseArray))

  // 数据变化时自动保存
  watch(
    courses,
    (value) => {
      saveData(STORAGE_KEYS.courses, value)
    },
    { deep: true },
  )

  /**
   * 新增课程
   * @param {{ name: string, teacher?: string, category?: string, color?: string }} courseData
   * @returns {object|null} 成功返回创建后的课程对象，失败（课程名为空）返回 null
   */
  function addCourse(courseData) {
    if (!courseData || typeof courseData.name !== 'string' || courseData.name.trim() === '') {
      return null
    }
    const course = {
      id: generateCourseId(),
      name: courseData.name.trim(),
      teacher: courseData.teacher || '',
      category: courseData.category || '未分类',
      color: courseData.color || '#3B82F6',
    }
    courses.value.push(course)
    return course
  }

  /**
   * 更新课程信息
   * @param {string} id 课程 ID
   * @param {object} updates 要更新的字段
   * @returns {object|null} 成功返回更新后的课程对象，ID 不存在返回 null
   */
  function updateCourse(id, updates) {
    const course = courses.value.find((item) => item.id === id)
    if (!course || !updates) {
      return null
    }
    // 不允许通过更新修改 ID
    const allowed = { ...updates }
    delete allowed.id
    Object.assign(course, allowed)
    return course
  }

  /**
   * 删除课程及其关联的所有任务
   * @param {string} id 课程 ID
   * @returns {boolean} 是否删除成功
   */
  function deleteCourse(id) {
    const index = courses.value.findIndex((item) => item.id === id)
    if (index === -1) {
      return false
    }
    courses.value.splice(index, 1)
    // 级联删除该课程下的所有任务，避免产生无效的课程引用
    const taskStore = useTaskStore()
    taskStore.deleteTasksByCourse(id)
    return true
  }

  /**
   * 按 ID 查询课程
   * @param {string} id 课程 ID
   * @returns {object|undefined} 课程对象，不存在返回 undefined
   */
  function getCourseById(id) {
    return courses.value.find((item) => item.id === id)
  }

  return {
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    getCourseById,
  }
})
