<template>
  <section class="courses-page">
    <header class="courses-header">
      <div>
        <h1>我的课程</h1>
      </div>
      <button class="course-primary" type="button" @click="openAdd">
        <span aria-hidden="true">＋</span> 新增课程
      </button>
    </header>

    <div class="course-toolbar">
      <label class="course-search">
        <span aria-hidden="true">⌕</span>
        <input
          v-model="keyword"
          type="search"
          placeholder="搜索课程名称"
          aria-label="搜索课程名称"
        />
      </label>
      <label class="course-filter">
        <span>课程分类</span>
        <select v-model="filterCategory" aria-label="按课程分类筛选">
          <option value="">全部分类</option>
          <option v-for="category in COURSE_CATEGORIES" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </label>
      <span class="course-count">共 {{ showList.length }} 门课程</span>
    </div>

    <div v-if="showList.length === 0" class="courses-empty">
      <div class="empty-icon" aria-hidden="true">▤</div>
      <h2>{{ keyword || filterCategory ? '没有找到匹配的课程' : '还没有课程' }}</h2>
      <p>
        {{
          keyword || filterCategory
            ? '试试其他关键词或筛选条件。'
            : '点击“新增课程”，开始管理你的学习计划。'
        }}
      </p>
      <button
        v-if="keyword || filterCategory"
        class="clear-filter"
        type="button"
        @click="clearFilters"
      >
        清除筛选
      </button>
    </div>
    <div v-else class="course-grid">
      <CourseCard
        v-for="item in showList"
        :key="item.id"
        :course="item"
        @edit="openEdit"
        @delete="handleDelete"
        @go-detail="goDetail"
        @materials="openMaterials"
      />
    </div>

    <dialog
      ref="materialDialog"
      class="material-dialog"
      aria-label="课程资料管理"
      @close="selectedCourse = null"
    >
      <template v-if="selectedCourse">
        <div class="material-dialog-head">
          <h2>{{ selectedCourse.name }}</h2>
          <button
            type="button"
            class="close-materials"
            aria-label="关闭资料管理"
            @click="materialDialog.close()"
          >
            ×
          </button>
        </div>
        <CourseMaterials :course-id="selectedCourse.id" />
      </template>
    </dialog>
    <CourseForm
      :visible="formVisible"
      :edit-course="currentEditCourse"
      @close="formVisible = false"
      @save="handleSaveForm"
    />
  </section>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { COURSE_CATEGORIES } from '@/data/courseCategories.js'
import { useCourseStore } from '@/stores/courseStore.js'
import CourseCard from '@/components/courses/CourseCard.vue'
import CourseMaterials from '@/components/courses/CourseMaterials.vue'
import { useToastStore } from '@/stores/toastStore.js'
import { useMaterialStore } from '@/stores/materialStore.js'
import CourseForm from '@/components/courses/CourseForm.vue'

const router = useRouter()
const courseStore = useCourseStore()
const materialStore = useMaterialStore()
const toast = useToastStore()
const materialDialog = ref(null)
const selectedCourse = ref(null)
onMounted(() => materialStore.load())
async function openMaterials(course) {
  selectedCourse.value = course
  await nextTick()
  materialDialog.value.showModal()
}

// 页面状态
const keyword = ref('')
const filterCategory = ref('')
function clearFilters() {
  keyword.value = ''
  filterCategory.value = ''
}
const formVisible = ref(false)
const currentEditCourse = ref(null)

// 搜索+筛选计算属性，数据源换成 store 的 courses
const showList = computed(() => {
  let arr = [...courseStore.courses]
  if (keyword.value) {
    arr = arr.filter((item) =>
      item.name.toLocaleLowerCase().includes(keyword.value.trim().toLocaleLowerCase()),
    )
  }
  if (filterCategory.value) {
    arr = arr.filter((item) => item.category === filterCategory.value)
  }
  return arr
})

const openAdd = () => {
  currentEditCourse.value = null
  formVisible.value = true
}
const openEdit = (course) => {
  currentEditCourse.value = course
  formVisible.value = true
}

// 保存：新增 / 修改，调用 D 的 store 方法
const handleSaveForm = (course) => {
  if (currentEditCourse.value) {
    // 修改课程
    const result = courseStore.updateCourse(course.id, course)
    if (result === null) {
      toast.error('修改失败，请检查课程信息。')
      return
    }
  } else {
    // 新增课程，store 自动生成 id
    const result = courseStore.addCourse({
      name: course.name,
      teacher: course.teacher,
      category: course.category,
      color: course.color,
    })
    if (result === null) {
      toast.error('新增失败，请检查课程信息。')
      return
    }
  }
  toast.success(currentEditCourse.value ? '已保存课程修改' : '已新增课程')
  formVisible.value = false
}

const handleDelete = async (id) => {
  if (window.confirm('确定要删除这个课程吗？该课程下所有任务和资料也会一起删除！')) {
    if (!(await materialStore.removeCourse(id))) {
      toast.error(materialStore.error || '资料正在处理，请稍后重试。')
      return
    }
    const ok = courseStore.deleteCourse(id)
    if (!ok) {
      toast.error('删除失败，找不到课程')
    } else toast.success('已删除课程及关联数据')
  }
}

// 跳转课程详情
const goDetail = (courseId) => {
  router.push(`/courses/${courseId}`)
}
</script>

<style scoped>
.courses-page {
  width: 100%;
  max-width: 1180px;
  margin: 0;
}
.courses-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin: 2px 0 26px;
}
.courses-kicker {
  margin: 0 0 9px;
  color: var(--theme-muted, #7989c5);
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 800;
}
.courses-header h1 {
  font-size: 29px;
  letter-spacing: -0.7px;
  line-height: 1.2;
  font-weight: 800;
  margin: 0 0 9px;
  color: var(--theme-text, #26354f);
}
.courses-subtitle {
  font-size: 13px;
  color: var(--theme-muted, #8995a8);
  margin: 0;
}
.course-primary {
  border: 0;
  border-radius: 6px;
  background: var(--accent);
  color: white;
  padding: 12px 19px;
  font-size: 13px;
  font-weight: 750;
  white-space: nowrap;
  transition: background 0.15s;
}
.course-primary:hover {
  background: var(--accent-hover);
}
.course-primary:focus-visible,
.course-toolbar :focus-visible,
.clear-filter:focus-visible {
  outline: 3px solid var(--accent-focus);
  outline-offset: 2px;
}
.course-primary span {
  font-size: 18px;
  line-height: 0;
  vertical-align: -1px;
  margin-right: 3px;
}
.course-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  background: var(--theme-surface, #fff);
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 15px 17px;
  margin-bottom: 22px;
}
.course-search {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 190px;
  height: 43px;
  padding: 0 14px;
  border: 1px solid var(--line);
  background: var(--theme-surface, #fff);
  border-radius: 6px;
}
.course-search span {
  font-size: 25px;
  color: var(--theme-muted, #9aa6bb);
  line-height: 1;
}
.course-search input {
  width: 100%;
  min-width: 0;
  background: transparent;
  border: 0;
  outline: 0;
  color: var(--theme-text, #324159);
  font-size: 13px;
}
.course-search input::placeholder {
  color: var(--theme-muted, #a2acbc);
}
.course-filter {
  height: 43px;
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid var(--line);
  background: var(--theme-surface, #fff);
  border-radius: 6px;
  padding: 0 12px;
  white-space: nowrap;
  font-size: 12px;
  color: var(--theme-muted, #8592a7);
}
.course-filter select {
  max-width: 140px;
  color: var(--theme-text, #34435e);
  background: transparent;
  border: 0;
  outline: 0;
  font-size: 13px;
  cursor: pointer;
}
.course-count {
  font-size: 12px;
  color: var(--theme-muted, #91a0b5);
  white-space: nowrap;
  margin-left: auto;
  padding: 0 4px;
}
.course-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 17px;
  align-items: stretch;
}
.courses-empty {
  text-align: center;
  border: 1px dashed #cbd4ea;
  background: var(--theme-surface, #fff);
  border-radius: 6px;
  padding: 65px 20px;
  color: var(--theme-muted, #8391aa);
}
.empty-icon {
  font-size: 35px;
  color: var(--accent-text, var(--accent));
}
.courses-empty h2 {
  font-size: 18px;
  color: var(--theme-text, #35445e);
  margin: 10px 0;
}
.courses-empty p {
  font-size: 13px;
}
.clear-filter {
  border: 0;
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-text, var(--accent));
  padding: 10px 17px;
  font-weight: 700;
  margin-top: 8px;
}
@media (max-width: 850px) {
  .course-grid {
    grid-template-columns: 1fr;
  }
  .course-toolbar {
    align-items: stretch;
  }
  .course-count {
    align-self: center;
  }
}
@media (max-width: 550px) {
  .courses-header {
    align-items: flex-start;
    flex-direction: column;
  }
  .course-primary {
    width: 100%;
  }
  .course-search,
  .course-filter {
    width: 100%;
  }
  .course-filter select {
    flex: 1;
    max-width: unset;
  }
  .course-count {
    margin-left: 0;
  }
  .courses-header h1 {
    font-size: 25px;
  }
}
.material-dialog {
  width: min(650px, calc(100% - 24px));
  max-height: calc(100% - 32px);
  margin: auto;
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--color-background);
  color: var(--color-heading);
  overflow: auto;
}
.material-dialog::backdrop {
  background: #11182788;
}
.material-dialog-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 12px;
  border-bottom: 1px solid var(--line);
}
.material-dialog-head h2 {
  font-size: 20px;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.close-materials {
  border: 0;
  background: transparent;
  color: var(--muted);
  font-size: 25px;
  padding: 0 8px;
}
</style>
