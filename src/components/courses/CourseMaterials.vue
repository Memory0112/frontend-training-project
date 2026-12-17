<script setup>
import { computed, onMounted, ref } from 'vue'
import { useToastStore } from '@/stores/toastStore.js'
import { useMaterialStore } from '@/stores/materialStore.js'
import { validateFiles } from '@/utils/materialStorage.js'
const props = defineProps({ courseId: { type: String, required: true } })
const store = useMaterialStore()
const toast = useToastStore()
const picker = ref(null)
const error = ref('')
const files = computed(() =>
  store
    .forCourse(props.courseId)
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
)
const bytes = computed(() => files.value.reduce((sum, file) => sum + file.size, 0))
onMounted(() => store.load())
function sizeText(size) {
  return size < 1024 * 1024
    ? `${Math.max(1, Math.round(size / 1024))} KB`
    : `${(size / 1024 / 1024).toFixed(1)} MB`
}
async function upload(event) {
  const selected = Array.from(event.target.files || [])
  event.target.value = ''
  if (!selected.length) return
  error.value = validateFiles(selected, bytes.value)
  if (error.value) {
    toast.error(error.value)
    return
  }
  if (await store.add(props.courseId, selected)) toast.success(`已添加 ${selected.length} 份资料`)
  else toast.error(store.error || '添加资料失败')
}
async function remove(file) {
  if (!window.confirm(`删除资料「${file.name}」？`)) return
  error.value = ''
  if (await store.remove(file.id)) toast.success('已删除资料')
  else toast.error(store.error || '删除资料失败')
}
async function download(file) {
  error.value = ''
  if (await store.download(file.id)) toast.success('已开始下载')
  else toast.error(store.error || '下载失败')
}
</script>

<template>
  <section class="materials-section" aria-label="课程资料">
    <div class="materials-heading">
      <div>
        <h2>
          课程资料 <span v-if="store.ready">{{ files.length }} 份</span>
        </h2>
        <p>保存在当前浏览器，单文件 ≤ 20 MB，每门课 ≤ 100 MB。</p>
      </div>
      <button
        type="button"
        class="upload-button"
        :disabled="store.busy || !store.ready"
        @click="picker.click()"
      >
        ＋ 上传资料
      </button>
      <input ref="picker" type="file" multiple hidden aria-label="选择课程资料" @change="upload" />
    </div>
    <p v-if="error || store.error" class="material-error" role="alert">
      {{ error || store.error }}
    </p>
    <p v-if="!store.ready && !store.error" class="material-empty">正在读取资料…</p>
    <p v-else-if="store.ready && !files.length" class="material-empty">
      还没有资料，可上传课件、讲义及学习笔记。
    </p>
    <ul v-else-if="files.length" class="material-list">
      <li v-for="file in files" :key="file.id">
        <div class="file-info">
          <strong>{{ file.name }}</strong
          ><small
            >{{ sizeText(file.size) }} ·
            {{ new Date(file.createdAt).toLocaleDateString('zh-CN') }}</small
          >
        </div>
        <div class="file-actions">
          <button type="button" :disabled="store.busy" @click="download(file)">下载</button
          ><button type="button" class="remove-file" :disabled="store.busy" @click="remove(file)">
            删除
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.materials-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  padding-bottom: 12px;
}
.materials-heading h2 {
  font-size: 17px;
  font-weight: 650;
  color: var(--color-heading);
}
.materials-heading h2 span {
  font-size: 12px;
  color: var(--muted);
  margin-left: 5px;
}
.materials-heading p,
.material-empty {
  font-size: 13px;
  color: var(--muted);
}
.material-empty {
  padding: 20px 0;
  border-top: 1px solid var(--line);
}
.upload-button {
  border: 0;
  background: var(--accent);
  color: #fff;
  padding: 8px 13px;
  border-radius: 5px;
  font-size: 13px;
  font-weight: 600;
}
button:disabled {
  opacity: 0.5;
  cursor: default;
}
.material-list {
  list-style: none;
  padding: 0;
  margin: 0;
}
.material-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid var(--line);
}
.file-info {
  min-width: 0;
}
.file-info strong {
  display: block;
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.file-info small {
  font-size: 12px;
  color: var(--muted);
}
.file-actions {
  display: flex;
  gap: 6px;
  flex: none;
}
.file-actions button {
  border: 0;
  background: transparent;
  color: var(--accent-text, var(--accent));
  padding: 6px;
  font-size: 13px;
}
.file-actions .remove-file {
  color: var(--muted);
}
.file-actions .remove-file:hover {
  color: var(--theme-danger, #b42318);
}
.material-error {
  color: var(--theme-danger, #b42318);
  font-size: 13px;
  margin-bottom: 8px;
}
.material-message {
  color: var(--theme-success, #16734b);
  font-size: 13px;
  margin-bottom: 8px;
}
</style>
