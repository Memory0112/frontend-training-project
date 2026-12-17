<template>
  <div class="detail-page">
    <h2>课程详情</h2>
    <div v-if="course" class="detail-info">
      <p><b>课程名称：</b>{{course.name}}</p>
      <p><b>授课教师：</b>{{course.teacher}}</p>
      <p><b>课程分类：</b>{{course.category}}</p>
      <div class="color-box" :style="{background:course.color}"></div>
    </div>
    <div v-else>找不到该课程</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useCourseStore } from '@/stores/courseStore.js'

const route = useRoute()
const courseStore = useCourseStore()

const cid = route.params.id
const course = computed(() => {
  return courseStore.getCourseById(cid)
})
</script>

<style scoped>
.detail-page { max-width: 720px; }
.detail-page h2 { font-size: 26px; font-weight: 650; margin-bottom: 18px; }
.detail-info { border: 1px solid var(--line); border-radius: 8px; padding: 20px; background: #fff; }
.detail-info p { padding: 10px 0; border-bottom: 1px solid #edf0f2; }
.detail-info b { font-weight: 600; }
.color-box{
  width:80px;
  height:24px;
  border-radius:4px;
  margin-top:6px;
}
</style>
