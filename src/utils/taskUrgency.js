// Retain the persisted values so earlier localStorage data remains compatible.
export const URGENCY_LEVELS = [
  { value: 'high', code: 'P1', label: '紧急', light: '🔴', color: 'var(--urgency-high)' },
  { value: 'medium', code: 'P2', label: '一般', light: '🟡', color: 'var(--urgency-medium)' },
  { value: 'low', code: 'P3', label: '不紧急', light: '🟢', color: 'var(--urgency-low)' },
]

const urgencyByValue = new Map(
  URGENCY_LEVELS.map((level, rank) => [level.value, { ...level, rank }]),
)

export function urgencyCode(value) {
  return urgencyByValue.get(value)?.code || '未设置'
}

export function urgencyLabel(value) {
  const level = urgencyByValue.get(value)
  return level ? `${level.code} · ${level.label}` : '未设置'
}

function compareDate(a, b, descending = false) {
  if (!a.dueDate || !b.dueDate) return Number(!a.dueDate) - Number(!b.dueDate)
  const result = a.dueDate.localeCompare(b.dueDate)
  return descending ? -result : result
}

function compareUrgency(a, b, ascendingUrgency = false) {
  const x = urgencyByValue.get(a.priority)?.rank
  const y = urgencyByValue.get(b.priority)?.rank
  if (x === undefined || y === undefined) return Number(x === undefined) - Number(y === undefined)
  return ascendingUrgency ? y - x : x - y
}

export function sortTasks(tasks, mode) {
  return [...tasks].sort((a, b) => {
    if (mode === 'priority' || mode === 'priorityAsc') {
      return compareUrgency(a, b, mode === 'priorityAsc') || compareDate(a, b)
    }
    return compareDate(a, b, mode === 'dueDateDesc') || compareUrgency(a, b)
  })
}
