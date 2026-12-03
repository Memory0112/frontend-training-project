<template>
  <div class="detail-page">
    <h2>课程详情</h2>
    <div v-if="course">
      <p><b>课程名称：</b>{{course.name}}</p>
      <p><b>授课教师：</b>{{course.teacher}}</p>
      <p><b>课程分类：</b>{{course.category}}</p>
      <div class="color-box" :style="{background:course.color}"></div>
    </div>
    <div v-else>找不到该课程</div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()

// mock模拟，后续要删掉
const mockAllCourses = [
  {id:'c001', name:'数据结构', teacher:'张老师', category:'专业课', color:'#3B82F6'},
  {id:'c002', name:'大学英语', teacher:'李老师', category:'公共课', color:'#10b981'}
]

const course = ref(null)
const cid = route.params.id
course.value = mockAllCourses.find(x=>x.id === cid)
</script>

<style scoped>
.color-box{
  width:80px;
  height:24px;
  border-radius:4px;
  margin-top:6px;
}
</style>
