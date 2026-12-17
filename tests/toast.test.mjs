import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { useToastStore } from '../src/stores/toastStore.js'

test('toast replaces earlier notification and dismisses on time', ({ mock }) => {
  mock.timers.enable({ apis: ['setTimeout'] })
  setActivePinia(createPinia())
  const toast = useToastStore()
  toast.success('保存成功')
  assert.equal(toast.current.message, '保存成功')
  mock.timers.tick(1000)
  toast.error('保存失败')
  mock.timers.tick(1000)
  assert.equal(toast.current.message, '保存失败')
  mock.timers.tick(1600)
  assert.equal(toast.current, null)
  toast.success('完成')
  mock.timers.tick(1800)
  assert.equal(toast.current, null)
})
