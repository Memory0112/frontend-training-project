<script setup>
import { RouterLink } from 'vue-router'
defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close'])
const links = [
  { to: '/', label: '学习总览', icon: '▦' },
  { to: '/courses', label: '我的课程', icon: '▤' },
  { to: '/tasks', label: '学习任务', icon: '☑' },
  { to: '/statistics', label: '学习统计', icon: '▥' },
  { to: '/profile', label: '个人中心', icon: '◉' },
]
</script>
<template>
  <aside class="app-sidebar" :class="{ 'sidebar-open': open }" aria-label="主导航">
    <RouterLink to="/" class="brand" @click="emit('close')">
      <span class="brand-icon">S</span><span><strong>StudyHub</strong><small>让每一步学习都有迹可循</small></span>
    </RouterLink>
    <div class="nav-label">工作空间</div>
    <nav class="sidebar-links">
      <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="sidebar-link" active-class="nav-active" :exact-active-class="'nav-active'" @click="emit('close')">
        <span class="nav-icon" aria-hidden="true">{{ link.icon }}</span>{{ link.label }}
      </RouterLink>
    </nav>
    <div class="sidebar-footer"><span class="footer-dot"></span> 课程实训 · 小组项目 <small>Vue 3 · Vite</small></div>
  </aside>
</template>
