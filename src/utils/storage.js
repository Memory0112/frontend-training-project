/**
 * storage.js — localStorage 统一封装
 * 负责人：成员 D
 *
 * 所有需要持久化的数据统一通过本模块读写，
 * 集中处理 JSON 解析失败、localStorage 不可用等异常情况，
 * 避免页面因本地数据损坏而崩溃。
 */

// 团队约定的存储键（见 docs/api-contract.md 第 4 节）
export const STORAGE_KEYS = {
  courses: 'studyhub:courses',
  tasks: 'studyhub:tasks',
  user: 'studyhub:user',
}

/**
 * 从 localStorage 读取数据
 * @param {string} key 存储键
 * @param {*} fallback 读取失败或无数据时返回的默认值
 * @param {(data: *) => boolean} [validate] 可选的数据校验函数，返回 false 时视为数据损坏
 * @returns {*} 读取到的数据，失败时返回 fallback
 */
export function loadData(key, fallback, validate) {
  try {
    const raw = window.localStorage.getItem(key)
    // 没有保存过数据（首次访问），直接使用默认值
    if (raw === null) {
      return fallback
    }
    const data = JSON.parse(raw)
    // 传入校验函数且校验失败，视为数据损坏，回退到默认值
    if (typeof validate === 'function' && !validate(data)) {
      console.warn(`[storage] "${key}" 数据校验失败，已回退到默认数据`)
      return fallback
    }
    return data
  } catch (error) {
    // JSON 解析失败、localStorage 被禁用等情况：不崩溃，回退默认值
    console.warn(`[storage] 读取 "${key}" 失败:`, error)
    return fallback
  }
}

/**
 * 保存数据到 localStorage
 * @param {string} key 存储键
 * @param {*} data 要保存的数据（会被 JSON 序列化）
 * @returns {boolean} 是否保存成功
 */
export function saveData(key, data) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.warn(`[storage] 写入 "${key}" 失败:`, error)
    return false
  }
}

/**
 * 删除指定存储键
 * @param {string} key 存储键
 */
export function removeData(key) {
  try {
    window.localStorage.removeItem(key)
  } catch (error) {
    console.warn(`[storage] 删除 "${key}" 失败:`, error)
  }
}

/**
 * 清空本项目所有存储键（用于重置演示数据）
 */
export function clearAllData() {
  Object.values(STORAGE_KEYS).forEach((key) => removeData(key))
}
