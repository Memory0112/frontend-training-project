<template>
  <article class="course-card" :style="{ '--course-accent': course.color || '#711a5f' }">
    <div class="card-top">
      <h2 class="card-name">{{ course.name }}</h2>
      <span class="course-category">{{ course.category || '未分类' }}</span>
    </div>
    <p class="card-teacher">{{ course.teacher || '未填写教师' }}</p>
    <div class="course-progress">
      <div class="progress-summary">
        <span>学习进度</span><strong>{{ progress }}%</strong>
      </div>
      <div
        class="course-track"
        role="progressbar"
        :aria-label="`${course.name}任务完成率`"
        :aria-valuenow="progress"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div :style="{ width: progress + '%' }"></div>
      </div>
      <div class="progress-meta">
        <span
          >任务 {{ tasks.length }} · 已完成 {{ completed }} · 待完成
          {{ tasks.length - completed }}</span
        ><span>{{ materialStore.ready ? `资料 ${materialCount} 份` : '资料 —' }}</span>
      </div>
    </div>
    <div class="card-actions">
      <button class="detail-btn" type="button" @click="$emit('go-detail', course.id)">
        查看详情
      </button>
      <button class="material-btn" type="button" @click="$emit('materials', course)">
        上传资料
      </button>
      <button class="text-btn" type="button" @click="$emit('edit', course)">编辑</button>
      <button class="delete-btn" type="button" @click="$emit('delete', course.id)">删除</button>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useTaskStore } from '@/stores/taskStore.js'
import { useMaterialStore } from '@/stores/materialStore.js'
const props = defineProps({
  course: {
    type: Object,
    required: true,
    properties: {
      id: String,
      name: String,
      teacher: String,
      category: String,
      color: String,
    },
  },
})

defineEmits(['edit', 'delete', 'go-detail', 'materials'])
const taskStore = useTaskStore()
const materialStore = useMaterialStore()
const tasks = computed(() => taskStore.getTasksByCourse(props.course.id))
const completed = computed(() => tasks.value.filter((task) => task.completed).length)
const progress = computed(() =>
  tasks.value.length ? Math.round((completed.value / tasks.value.length) * 100) : 0,
)
const materialCount = computed(() => materialStore.forCourse(props.course.id).length)
</script>

<style scoped>
.course-card {
  --course-accent: #711a5f;
  background: var(--theme-subtle, #f4eaf2);
  background: color-mix(in srgb, var(--course-accent) 18%, var(--color-background));
  border: 1px solid color-mix(in srgb, var(--course-accent) 32%, var(--color-background));
  border-radius: 8px;
  padding: 20px 20px 14px;
  min-height: 156px;
  display: flex;
  flex-direction: column;
  transition: border-color 0.15s;
  min-width: 0;
}
.course-card:hover {
  border-color: color-mix(in srgb, var(--course-accent) 65%, var(--color-background));
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.course-category {
  color: var(--theme-text, #374151);
  background: var(--color-background);
  font-size: 11px;
  padding: 5px 9px;
  border-radius: 4px;
  font-weight: 650;
  white-space: nowrap;
}
.card-name {
  font-size: 18px;
  font-weight: 750;
  color: var(--theme-text, #202b36);
  margin: 0;
  line-height: 1.45;
  overflow-wrap: anywhere;
  min-width: 0;
}
.card-teacher {
  color: var(--theme-text, #4b5563);
  font-size: 13px;
  margin: 8px 0 19px;
}
.card-actions {
  display: flex;
  gap: 8px;
  align-items: center;
  border-top: 1px solid color-mix(in srgb, var(--color-text) 16%, transparent);
  padding-top: 9px;
  margin-top: auto;
  flex-wrap: wrap;
}
.card-actions button {
  border: 0;
  border-radius: 5px;
  background: transparent;
  padding: 8px 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--theme-text, #435160);
  transition:
    background 0.15s,
    color 0.15s;
}
.card-actions button:hover {
  background: var(--theme-subtle, #ffffff9c);
}
.card-actions button:focus-visible {
  outline: 3px solid var(--accent-focus);
  outline-offset: 2px;
}
.card-actions .detail-btn {
  color: var(--accent-text, var(--accent));
  margin-right: auto;
}
.card-actions .detail-btn:hover {
  background: var(--theme-subtle, #ffffffba);
}
.card-actions .delete-btn:hover {
  background: var(--theme-subtle, #fff2f2);
  color: var(--theme-danger, #b42318);
}
.course-progress {
  margin: 0 0 14px;
}
.progress-summary,
.progress-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--muted);
}
.progress-summary strong {
  font-weight: 700;
  color: var(--color-heading);
  font-size: 15px;
}
.course-track {
  height: 7px;
  border-radius: 4px;
  overflow: hidden;
  background: color-mix(in srgb, var(--color-text) 16%, transparent);
  margin: 7px 0 9px;
}
.course-track > div {
  height: 100%;
  border-radius: 4px;
  background: var(--accent-text, var(--accent));
  transition: width 0.2s;
}
.card-actions .material-btn {
  color: var(--accent-text, var(--accent));
}
</style>
