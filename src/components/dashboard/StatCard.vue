<script setup>
defineProps({ label: { type: String, required: true }, value: { type: [Number, String], required: true }, description: { type: String, default: '' }, symbol: { type: String, default: '▦' }, tone: { type: String, default: 'blue' } })
</script>
<template>
  <article class="stat-card" :class="`stat-${tone}`">
    <div class="stat-top">{{ label }}</div>
    <div class="stat-value">{{ value }}</div>
  </article>
</template>
