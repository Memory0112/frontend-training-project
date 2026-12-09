<script setup>
const status = defineModel('status', { type: String, required: true })
const sort = defineModel('sort', { type: String, required: true })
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
        <option value="priority">优先级从高到低</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 20px;
}
.filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}
select {
  min-height: 44px;
  max-width: 100%;
  padding: 0 10px;
  border: 1px solid #a8b4c3;
  border-radius: 8px;
  background: #fff;
  color: #17263a;
  font: inherit;
}
@media (max-width: 420px) {
  .filter {
    display: grid;
    flex: 1 1 100%;
  }
}
</style>
