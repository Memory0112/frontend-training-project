<template>
  <div class="course-card" :style="{ borderLeftColor: course.color }">
    <h3>{{ course.name }}</h3>
    <p>教师：{{ course.teacher }}</p>
    <p>分类：{{ course.category }}</p>
    <div class="btn-group">
      <button @click="$emit('edit', course)">编辑</button>
      <button @click="$emit('delete', course.id)">删除</button>
      <button @click="$emit('go-detail', course.id)">查看详情</button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  course: {
    type: Object,
    required: true,
    properties: {
      id: String,
      name: String,
      teacher: String,
      category: String,
      color: String
    }
  }
})

const emit = defineEmits(['edit', 'delete', 'go-detail'])
</script>

<style scoped>
.course-card {
  border: 1px solid #ccc;
  border-left-width:6px;
  padding:12px;
  border-radius:6px;
  margin:8px 0;
}
.btn-group button{
  margin:4px;
}
</style>
