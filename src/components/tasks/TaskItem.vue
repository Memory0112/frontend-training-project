<script setup>
import UrgencyBadge from './UrgencyBadge.vue'
defineProps({
  task: { type: Object, required: true },
  courseName: { type: String, default: '' },
  overdue: Boolean,
  busy: Boolean,
})

const emit = defineEmits(['toggle', 'edit', 'remove'])
</script>

<template>
  <li class="task-item">
    <div class="task-content">
      <h3>{{ task.title }}</h3>
      <div class="metadata">
        <span>{{ courseName || '关联课程不存在或已删除' }}</span>
        <span v-if="task.dueDate"
          >截止 <time :datetime="task.dueDate">{{ task.dueDate }}</time></span
        >
        <span v-else>未设置截止日期</span>
      </div>
      <div class="tags">
        <UrgencyBadge :priority="task.priority" />
        <span class="tag" :class="{ completed: task.completed, overdue }">
          {{ task.completed ? '已完成' : overdue ? '已逾期' : '待完成' }}
        </span>
      </div>
    </div>
    <div class="actions">
      <button
        type="button"
        :disabled="busy"
        class="toggle"
        :aria-label="`${task.completed ? '恢复待完成' : '标为完成'}：${task.title}`"
        @click="emit('toggle')"
      >
        {{ task.completed ? '恢复待完成' : '标为完成' }}
      </button>
      <button
        type="button"
        :disabled="busy"
        :aria-label="`编辑：${task.title}`"
        @click="emit('edit')"
      >
        编辑
      </button>
      <button
        type="button"
        class="remove"
        :disabled="busy"
        :aria-label="`删除：${task.title}`"
        @click="emit('remove')"
      >
        删除
      </button>
    </div>
  </li>
</template>

<style scoped>
.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 16px;
  padding: 15px 18px;
  background: var(--theme-surface, #fff);
  border-bottom: 1px solid var(--line);
  border-radius: 0;
}
.task-item:last-child {
  border-bottom: 0;
}
.task-content {
  flex: 1 1 200px;
  min-width: 0;
  overflow-wrap: anywhere;
}
h3 {
  margin: 0;
  font-size: 1rem;
}
.metadata {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 6px 0 9px;
  color: var(--theme-text, #465870);
  font-size: 0.875rem;
}
.tags,
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.tag {
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 0.8rem;
  color: var(--theme-text, #475569);
  background: var(--theme-subtle, #f0f2f4);
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.tag::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #87919c;
}
.overdue {
  background: var(--theme-danger-soft, #fee8e6);
  color: var(--theme-danger, #952323);
}
.high::before {
  background: #525e6b;
}
.medium::before {
  background: #87919c;
}
.low::before {
  background: #b4bdc7;
}
.overdue::before {
  background: #b42318;
}
.completed {
  background: var(--theme-subtle, #f0f2f4);
  color: var(--theme-text, #475569);
}
button {
  min-height: 36px;
  padding: 7px 10px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: var(--theme-surface, #fff);
  color: var(--theme-text, #17263a);
  font: inherit;
  cursor: pointer;
}
button:disabled {
  cursor: default;
  opacity: 0.55;
}
button:hover:not(:disabled) {
  background: var(--theme-subtle, #f2f4f6);
}
.toggle {
  border-color: var(--line);
  color: var(--accent-text, var(--accent));
}
.remove {
  color: var(--theme-muted, #64748b);
}
.remove:hover:not(:disabled) {
  color: var(--theme-danger, #b42318);
  background: var(--theme-subtle, #fff2f2);
}
</style>
