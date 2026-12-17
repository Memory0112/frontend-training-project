<script setup>
import { ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppToast from '../common/AppToast.vue'
import AppSidebar from './AppSidebar.vue'
import { useUserStore } from '../../stores/userStore.js'
const open = ref(false)
const route = useRoute()
const userStore = useUserStore()
watch(
  () => userStore.user.theme,
  (theme) => {
    document.documentElement.dataset.theme = theme
  },
  { immediate: true },
)
watch(
  () => route.fullPath,
  () => {
    open.value = false
  },
)
</script>
<template>
  <div class="app-shell">
    <button v-if="open" class="mobile-scrim" aria-label="关闭导航" @click="open = false"></button>
    <AppSidebar :open="open" @close="open = false" />
    <div class="app-main">
      <header class="topbar">
        <div class="topbar-left">
          <button
            class="menu-toggle"
            type="button"
            aria-label="打开导航菜单"
            :aria-expanded="open"
            @click="open = !open"
          >
            ☰</button
          ><span class="topbar-breadcrumb"
            >StudyHub <span>/</span> {{ route.meta.title || '学习总览' }}</span
          >
        </div>
        <RouterLink to="/profile" class="user-chip"
          ><span class="user-avatar">{{ (userStore.user?.nickname || '学').slice(0, 1) }}</span
          ><span>{{ userStore.user?.nickname || '学习者' }}</span></RouterLink
        >
      </header>
      <main id="main-content" class="page-content"><RouterView /></main>
      <footer class="app-footer">©️软件学院前端学习小组</footer>
    </div>
    <AppToast />
  </div>
</template>
