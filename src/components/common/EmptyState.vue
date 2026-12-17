<template>
  <div class="empty-state">
    <div v-if="icon" class="empty-icon" aria-hidden="true">{{ icon }}</div>
    <h3 class="empty-title">{{ title }}</h3>
    <p class="empty-desc">{{ description }}</p>
    <button v-if="actionText" class="empty-btn" @click="$emit('action')">
      {{ actionText }}
    </button>
  </div>
</template>

<script setup>
// 可复用的空状态组件
defineProps({
  icon: { type: String, default: '' },
  title: { type: String, default: '暂无数据' },
  description: { type: String, default: '快去添加一些内容吧' },
  actionText: { type: String, default: '' },
})

defineEmits(['action'])
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 28px 16px;
  text-align: center;
  color: var(--theme-muted, #6b7280);
}
.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}
.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--theme-text, #374151);
  margin: 0 0 8px 0;
}
.empty-desc {
  font-size: 14px;
  margin: 0 0 20px 0;
}
.empty-btn {
  padding: 8px 20px;
  background-color: var(--accent);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s;
}
.empty-btn:hover {
  background-color: var(--accent-hover);
}
</style>
