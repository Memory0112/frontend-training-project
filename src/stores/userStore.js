/**
 * userStore.js — 用户信息 Store
 * 负责人：成员 D
 *
 * 接口约定见 docs/api-contract.md 第 3.3 节：
 * - 状态：user
 * - 操作：updateProfile / resetProfile
 * 数据变更自动持久化到 localStorage（键：studyhub:user）。
 */
import { watch } from 'vue'
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { loadData, saveData, removeData, STORAGE_KEYS } from '../utils/storage.js'
import { mockUser } from '../data/mockData.js'

/** theme 的合法取值 */
const VALID_THEMES = ['light', 'dark']

/** 判断数据是否为合法用户对象（用于 localStorage 数据校验） */
function isUserObject(value) {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    typeof value.nickname === 'string' &&
    Boolean(value.nickname.trim()) &&
    typeof value.id === 'string' &&
    Number.isInteger(value.weeklyGoal) &&
    value.weeklyGoal >= 1 &&
    value.weeklyGoal <= 168 &&
    VALID_THEMES.includes(value.theme)
  )
}

/** 复制一份默认用户资料，避免 mockUser 被意外修改 */
function defaultUser() {
  return { ...mockUser }
}

export const useUserStore = defineStore('user', () => {
  // 首次访问无数据时加载默认用户资料；本地数据损坏时同样回退
  const user = ref(loadData(STORAGE_KEYS.user, defaultUser(), isUserObject))

  // 数据变化时自动保存
  watch(
    user,
    (value) => {
      saveData(STORAGE_KEYS.user, value)
    },
    { deep: true },
  )

  /**
   * 更新个人信息（昵称、每周学习目标、主题偏好）
   * @param {{ nickname?: string, weeklyGoal?: number, theme?: string }} updates
   * @returns {object|null} 成功返回更新后的用户对象，数据无效返回 null
   */
  function updateProfile(updates) {
    if (!updates || typeof updates !== 'object') {
      return null
    }
    const next = { ...user.value }
    // 昵称必须是非空字符串
    if (updates.nickname !== undefined) {
      if (typeof updates.nickname !== 'string' || updates.nickname.trim() === '') {
        return null
      }
      next.nickname = updates.nickname.trim()
    }
    // 每周目标必须是 1~168 之间的数字（一周共 168 小时）
    if (updates.weeklyGoal !== undefined) {
      const goal = Number(updates.weeklyGoal)
      if (!Number.isFinite(goal) || goal < 1 || goal > 168) {
        return null
      }
      next.weeklyGoal = Math.round(goal)
    }
    // 主题必须是 light 或 dark
    if (updates.theme !== undefined) {
      if (!VALID_THEMES.includes(updates.theme)) {
        return null
      }
      next.theme = updates.theme
    }
    user.value = next
    return { ...user.value }
  }

  /**
   * 恢复默认个人设置
   * @returns {object} 重置后的用户对象
   */
  function resetProfile() {
    removeData(STORAGE_KEYS.user)
    user.value = defaultUser()
    return { ...user.value }
  }

  return {
    user,
    updateProfile,
    resetProfile,
  }
})
