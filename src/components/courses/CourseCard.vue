<template>
  <article class="course-card" :style="{ '--course-accent': course.color || '#711a5f' }">
    <div class="card-top">
      <h2 class="card-name">{{ course.name }}</h2>
      <span class="course-category">{{ course.category || '未分类' }}</span>
    </div>
    <p class="card-teacher">{{ course.teacher || '未填写教师' }}</p>
    <div class="card-actions">
      <button class="detail-btn" type="button" @click="$emit('go-detail', course.id)">查看详情</button>
      <button class="text-btn" type="button" @click="$emit('edit', course)">编辑</button>
      <button class="delete-btn" type="button" @click="$emit('delete', course.id)">删除</button>
    </div>
  </article>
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
  --course-accent: #711a5f;
  background: #f4eaf2;
  background: color-mix(in srgb, var(--course-accent) 18%, #fff);
  border: 1px solid color-mix(in srgb, var(--course-accent) 32%, #fff);
  border-radius: 8px;
  padding: 20px 20px 14px;
  min-height: 156px;
  display: flex;
  flex-direction: column;
  transition: border-color .15s;
  min-width: 0;
}
.course-card:hover { border-color: color-mix(in srgb, var(--course-accent) 65%, #fff); }
.card-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.course-category { color: #374151; background: #ffffffa8; font-size: 11px; padding: 5px 9px; border-radius: 4px; font-weight: 650; white-space: nowrap; }
.card-name { font-size: 18px; font-weight: 750; color: #202b36; margin: 0; line-height: 1.45; overflow-wrap: anywhere; min-width: 0; }
.card-teacher { color: #4b5563; font-size: 13px; margin: 8px 0 19px; }
.card-actions { display: flex; gap: 8px; align-items: center; border-top: 1px solid #24303d20; padding-top: 9px; margin-top: auto; flex-wrap: wrap; }
.card-actions button { border: 0; border-radius: 5px; background: transparent; padding: 8px 10px; font-size: 12px; font-weight: 600; color: #435160; transition: background .15s, color .15s; }
.card-actions button:hover { background: #ffffff9c; }
.card-actions button:focus-visible { outline: 3px solid var(--accent-focus); outline-offset: 2px; }
.card-actions .detail-btn { color: var(--accent); margin-right: auto; }
.card-actions .detail-btn:hover { background: #ffffffba; }
.card-actions .delete-btn:hover { background: #fff2f2; color: #b42318; }
</style>
