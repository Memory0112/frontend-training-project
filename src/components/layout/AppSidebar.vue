<script setup>
import { RouterLink } from 'vue-router'
import nankaiEmblem from '../../assets/nankai-emblem.png'
defineProps({ open: { type: Boolean, default: false } })
const emit = defineEmits(['close'])
const links = [
  { to: '/', label: '学习总览', icon: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z' },
  { to: '/courses', label: '我的课程', icon: 'M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V3z M5 17h14 M9 7h6 M9 11h6' },
  { to: '/tasks', label: '学习任务', icon: 'M4 4h16v16H4z M8 12l3 3 5-6' },
  { to: '/statistics', label: '学习统计', icon: 'M4 20V4 M4 20h16 M8 16v-4 M13 16V8 M18 16V5' },
  { to: '/profile', label: '个人中心', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 20v-1a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v1' },
]
</script>
<template>
  <aside class="app-sidebar" :class="{ 'sidebar-open': open }" aria-label="主导航">
    <RouterLink to="/" class="brand" @click="emit('close')">
      <img class="brand-icon" :src="nankaiEmblem" alt="南开大学校徽" width="42" height="42" /><span><strong>StudyHub</strong></span>
    </RouterLink>
    <div class="nav-label">工作空间</div>
    <nav class="sidebar-links">
      <RouterLink v-for="link in links" :key="link.to" :to="link.to" class="sidebar-link" active-class="nav-active" :exact-active-class="'nav-active'" @click="emit('close')">
        <svg class="nav-icon" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path :d="link.icon" /></svg>{{ link.label }}
      </RouterLink>
    </nav>
    <div class="sidebar-footer"><span class="footer-dot"></span> 课程实训 · 小组项目 <small>Vue 3 · Vite</small></div>
  </aside>
</template>
