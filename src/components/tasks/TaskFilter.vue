<script setup>
defineProps({ courses: { type: Array, default: () => [] } })
const status = defineModel('status', { type: String, required: true })
const sort = defineModel('sort', { type: String, required: true })
const courseId = defineModel('courseId', { type: String, required: true })
const keyword = defineModel('keyword', { type: String, required: true })
</script>

<template>
  <div class="filters">
    <div class="filter">
      <label for="task-status-filter">完成状态</label>
      <select id="task-status-filter" v-model="status">
        <option value="all">全部任务</option>
        <option value="pending">待完成</option>
        <option value="completed">已完成</option>
      </select>
    </div>
    <div class="filter">
      <label for="task-sort-filter">排序方式</label>
      <select id="task-sort-filter" v-model="sort">
        <option value="dueDate">截止日期从早到晚</option>
        <option value="dueDateDesc">截止日期从晚到早</option>
        <option value="priority">紧急程度从高到低</option>
        <option value="priorityAsc">紧急程度从低到高</option>
      </select>
    </div>
    <div class="filter">
      <label for="task-course-filter">课程</label>
      <select id="task-course-filter" v-model="courseId">
        <option value="">全部课程</option>
        <option v-for="course in courses" :key="course.id" :value="course.id">
          {{ course.name }}
        </option>
      </select>
    </div>
    <div class="filter">
      <label for="task-keyword-filter">搜索任务</label>
      <input id="task-keyword-filter" v-model="keyword" type="search" placeholder="输入任务名称" />
    </div>
    <div class="filter-action"><slot /></div>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr)) auto;
  gap: 12px;
  align-items: end;
  width: 100%;
  min-width: 0;
}
.filter {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 6px;
  min-width: 0;
}
.filter label {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
  line-height: 1.5;
}
select,
input {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 44px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--color-background);
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
}
.filter-action {
  display: flex;
  align-items: end;
  min-width: 0;
}
.filter-action :slotted(button) {
  height: 44px;
  white-space: nowrap;
  border-radius: 6px;
}
@container (max-width: 900px) {
  .filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .filter-action {
    grid-column: 1/-1;
    justify-content: flex-end;
  }
}
@container (max-width: 380px) {
  .filters {
    grid-template-columns: minmax(0, 1fr);
  }
  .filter-action :slotted(button) {
    width: 100%;
  }
}
</style>
