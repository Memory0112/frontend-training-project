<template>
  <div class="courses-page">
    <h2>课程管理</h2>

    <div class="search-bar">
      <input placeholder="搜索课程名称" v-model="keyword"/>
      <select v-model="filterCategory">
        <option value="">全部分类</option>
        <option value="专业课">专业课</option>
        <option value="公共课">公共课</option>
      </select>
      <button @click="openAdd">新增课程</button>
    </div>

    <!-- 空状态 -->
    <div v-if="showList.length ===0" class="empty">暂无课程，请新增</div>

    <div v-else>
      <CourseCard
        v-for="item in showList"
        :key="item.id"
        :course="item"
        @edit="openEdit"
        @delete="handleDelete"
        @go-detail="goDetail"
      />
    </div>

    <!-- 表单弹窗组件 -->
    <CourseForm
      :visible="formVisible"
      :edit-course="currentEditCourse"
      @close="formVisible=false"
      @save="handleSaveForm"
    />

    <!-- 测试跳转按钮，因为A还没配路由，直接访问404，仅本地调试 -->
    <div style="margin-top:20px;color:#888">
      <p>【测试提示：路由尚未配置，详情页只能代码内部跳转】</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import CourseCard from '@/components/courses/CourseCard.vue'
import CourseForm from '@/components/courses/CourseForm.vue'

const router = useRouter()

// ============【这里全部是MOCK模拟数据！后续对接store要删除这一块】============
// mock模拟课程数据，严格遵循文档结构
const mockCourses = ref([
  {id:'c001', name:'数据结构', teacher:'张老师', category:'专业课', color:'#3B82F6'},
  {id:'c002', name:'大学英语', teacher:'李老师', category:'公共课', color:'#10b981'}
])

// mock模拟新增
function mockAddCourse(course){
  course.id = 'c-' + Date.now()
  mockCourses.value.push(course)
}
// mock模拟修改
function mockUpdateCourse(course){
  const idx = mockCourses.value.findIndex(i=>i.id === course.id)
  if(idx>-1) mockCourses.value[idx] = course
}
// mock模拟删除
function mockDeleteCourse(id){
  mockCourses.value = mockCourses.value.filter(i=>i.id !== id)
}
// =====================================================================

// 页面状态
const keyword = ref('')
const filterCategory = ref('')
const formVisible = ref(false)
const currentEditCourse = ref(null)

// 搜索+筛选计算属性
const showList = computed(()=>{
  let arr = [...mockCourses.value]
  if(keyword.value){
    arr = arr.filter(item=> item.name.includes(keyword.value))
  }
  if(filterCategory.value){
    arr = arr.filter(item=> item.category === filterCategory.value)
  }
  return arr
})

const openAdd = ()=>{
  currentEditCourse.value = null
  formVisible.value = true
}
const openEdit = (course)=>{
  currentEditCourse.value = course
  formVisible.value = true
}

const handleSaveForm = (course)=>{
  if(currentEditCourse.value){
    mockUpdateCourse(course)
  }else{
    mockAddCourse(course)
  }
  formVisible.value = false
}

const handleDelete = (id)=>{
  if(window.confirm('确定要删除这个课程吗？')){
    mockDeleteCourse(id)
  }
}

// 跳详情，路由没配，会404，仅作为组件逻辑测试
const goDetail = (courseId)=>{
  router.push(`/courses/${courseId}`)
}
</script>

<style scoped>
.search-bar{
  display:flex;
  gap:8px;
  flex-wrap:wrap;
  margin-bottom:12px;
}
.search-bar input,.search-bar select{
  padding:6px;
}
.empty{
  padding:30px;
  text-align:center;
  color:#666;
}
</style>
