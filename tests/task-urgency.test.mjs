import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sortTasks, urgencyCode, urgencyLabel } from '../src/utils/taskUrgency.js'
const tasks = [
  { id: 'a', priority: 'medium', dueDate: '2026-12-20' },
  { id: 'b', priority: 'low', dueDate: '2026-12-18' },
  { id: 'c', priority: 'high', dueDate: '2026-12-21' },
  { id: 'd', priority: 'high', dueDate: '' },
]
const ids = (mode) => sortTasks(tasks, mode).map((t) => t.id)
test('four sort orders and missing due date last in both date orders', () => {
  assert.deepEqual(ids('dueDate'), ['b', 'a', 'c', 'd'])
  assert.deepEqual(ids('dueDateDesc'), ['c', 'a', 'b', 'd'])
  assert.deepEqual(ids('priority'), ['c', 'd', 'a', 'b'])
  assert.deepEqual(ids('priorityAsc'), ['b', 'a', 'c', 'd'])
  assert.deepEqual(
    tasks.map((t) => t.id),
    ['a', 'b', 'c', 'd'],
  )
})
test('legacy values map to P1 P2 P3 without data migration', () => {
  assert.equal(urgencyCode('high'), 'P1')
  assert.equal(urgencyCode('medium'), 'P2')
  assert.equal(urgencyCode('low'), 'P3')
  assert.equal(urgencyLabel('other'), '未设置')
})
