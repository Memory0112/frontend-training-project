import { defineStore } from 'pinia'
import { ref } from 'vue'
import * as storage from '../utils/materialStorage.js'

export const useMaterialStore = defineStore('materials', () => {
  const materials = ref([])
  const ready = ref(false)
  const busy = ref(false)
  const error = ref('')
  let loading
  function load() {
    if (ready.value) return Promise.resolve(true)
    if (loading) return loading
    loading = storage
      .listMaterials()
      .then((records) => {
        materials.value = records
        ready.value = true
        error.value = ''
        return true
      })
      .catch(() => {
        error.value = '无法读取本地资料，请检查浏览器存储权限。'
        return false
      })
      .finally(() => {
        loading = undefined
      })
    return loading
  }
  function forCourse(courseId) {
    return materials.value.filter((item) => item.courseId === courseId)
  }
  async function run(action) {
    if (busy.value) return false
    busy.value = true
    error.value = ''
    try {
      await action()
      return true
    } catch {
      error.value = '资料操作失败，请检查浏览器存储空间或权限后重试。'
      return false
    } finally {
      busy.value = false
    }
  }
  async function add(courseId, files) {
    if (!(await load())) return false
    if (busy.value) return false
    const message = storage.validateFiles(
      files,
      forCourse(courseId).reduce((sum, file) => sum + file.size, 0),
    )
    if (message) {
      error.value = message
      return false
    }
    return run(async () => {
      const records = await storage.saveMaterials(courseId, files)
      materials.value.push(...records)
    })
  }
  function remove(id) {
    return run(async () => {
      await storage.deleteMaterial(id)
      materials.value = materials.value.filter((file) => file.id !== id)
    })
  }
  async function removeCourse(courseId) {
    if (loading) await loading
    return run(async () => {
      await storage.deleteCourseMaterials(courseId)
      materials.value = materials.value.filter((file) => file.courseId !== courseId)
    })
  }
  async function clear() {
    if (loading) await loading
    return run(async () => {
      await storage.clearMaterials()
      materials.value = []
    })
  }
  async function download(id) {
    return run(async () => {
      const item = await storage.getMaterial(id)
      if (!item) throw new Error('文件不存在')
      const url = URL.createObjectURL(item.blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = item.name
      document.body.append(anchor)
      anchor.click()
      anchor.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    })
  }
  return {
    materials,
    ready,
    error,
    busy,
    load,
    forCourse,
    add,
    remove,
    removeCourse,
    clear,
    download,
  }
})
