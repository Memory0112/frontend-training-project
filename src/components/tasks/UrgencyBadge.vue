<script setup>
import { urgencyCode, urgencyLabel } from '@/utils/taskUrgency.js'
defineProps({ priority: { type: String, default: '' } })
</script>

<template>
  <span
    class="urgency-badge"
    :class="'urgency-' + priority"
    :title="'紧急程度：' + urgencyLabel(priority)"
    :aria-label="'紧急程度：' + urgencyLabel(priority)"
  >
    <span class="urgency-light" aria-hidden="true"></span>{{ urgencyCode(priority) }}
  </span>
</template>

<style scoped>
.urgency-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--theme-subtle, #f0f2f4);
  color: var(--color-text);
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
  flex-shrink: 0;
}
.urgency-light {
  width: 9px;
  height: 9px;
  flex: none;
  border-radius: 50%;
  background: var(--muted);
}
.urgency-high .urgency-light {
  background: var(--urgency-high);
}
.urgency-medium .urgency-light {
  background: var(--urgency-medium);
}
.urgency-low .urgency-light {
  background: var(--urgency-low);
}
</style>
