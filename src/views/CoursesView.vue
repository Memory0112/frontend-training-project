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
import { useCourseStore } from '@/stores/courseStore.js'
import CourseCard from '@/components/courses/CourseCard.vue'
import CourseForm from '@/components/courses/CourseForm.vue'

const router = useRouter()
const courseStore = useCourseStore()

// 页面状态
const keyword = ref('')
const filterCategory = ref('')
const formVisible = ref(false)
const currentEditCourse = ref(null)

// 搜索+筛选计算属性，数据源换成 store 的 courses
const showList = computed(()=>{
  let arr = [...courseStore.courses]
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

// 保存：新增 / 修改，调用 D 的 store 方法
const handleSaveForm = (course)=>{
  if(currentEditCourse.value){
    // 修改课程
    const result = courseStore.updateCourse(course.id, course)
    if(result === null){
      alert("修改失败！")
    }
  }else{
    // 新增课程，store 自动生成 id
    const result = courseStore.addCourse({
      name: course.name,
      teacher: course.teacher,
      category: course.category,
      color: course.color
    })
    if(result === null){
      alert("新增失败，课程名称不能为空！")
    }
  }
  formVisible.value = false
}

const handleDelete = (id)=>{
  if(window.confirm('确定要删除这个课程吗？该课程下所有任务也会一起删除！')){
    const ok = courseStore.deleteCourse(id)
    if(!ok){
      alert("删除失败，找不到课程")
    }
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

/* ==========移动端适配========== */
@media (max-width: 600px) {
  .search-bar {
    flex-direction: column;
  }
  .search-bar input,
  .search-bar select {
    width: 100%;
  }
}
</style>
