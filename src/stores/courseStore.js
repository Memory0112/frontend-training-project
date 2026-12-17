import { defineStore } from 'pinia'
import { ref } from 'vue'
import { useTaskStore } from './taskStore'

/**
 * Course Store —— 按 api-contract.md 约定实现
 * 数据结构：{ id, name, teacher, category, color }
 */

const generateId = () => 'course-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

const STORAGE_KEY = 'studyhub:courses'

const mockCourses = [
  { id: 'course-001', name: '数据结构', teacher: '张老师', category: '专业课', color: '#3B82F6' },
  { id: 'course-002', name: '大学英语', teacher: '李老师', category: '公共课', color: '#10B981' },
  { id: 'course-003', name: '西方哲学史', teacher: '王老师', category: '选修课', color: '#F59E0B' },
  { id: 'course-004', name: '高等数学', teacher: '赵老师', category: '专业课', color: '#8B5CF6' }
]

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const data = JSON.parse(raw)
      if (Array.isArray(data) && data.length > 0) return data
    }
  } catch (e) {
    console.warn('courseStore: localStorage 读取失败', e)
  }
  return [...mockCourses]
}

function saveToStorage(courses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses))
  } catch (e) {
    console.warn('courseStore: localStorage 保存失败', e)
  }
}

export const useCourseStore = defineStore('course', () => {
  const courses = ref(loadFromStorage())

  function addCourse(courseData) {
    if (!courseData.name || !courseData.name.trim()) {
      console.error('addCourse: name 不能为空')
      return null
    }
    const newCourse = {
      id: generateId(),
      name: courseData.name.trim(),
      teacher: courseData.teacher || '',
      category: courseData.category || '其他',
      color: courseData.color || '#3B82F6'
    }
    courses.value.push(newCourse)
    saveToStorage(courses.value)
    return newCourse
  }

  function updateCourse(id, updates) {
    const idx = courses.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      courses.value[idx] = { ...courses.value[idx], ...updates }
      saveToStorage(courses.value)
      return courses.value[idx]
    }
    console.warn('updateCourse: 未找到课程 id=', id)
    return null
  }

  function deleteCourse(id) {
    const taskStore = useTaskStore()
    taskStore.deleteByCourse(id)
    courses.value = courses.value.filter(c => c.id !== id)
    saveToStorage(courses.value)
  }

  function getCourseById(id) {
    return courses.value.find(c => c.id === id) || null
  }

  function resetToMock() {
    courses.value = [...mockCourses]
    saveToStorage(courses.value)
  }

  return {
    courses,
    addCourse,
    updateCourse,
    deleteCourse,
    getCourseById,
    resetToMock
  }
})
