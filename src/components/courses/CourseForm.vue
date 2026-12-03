<template>
  <div class="mask" v-if="visible">
    <div class="dialog">
      <h3>{{ isEdit ? '编辑课程' : '新增课程' }}</h3>
      <div>
        <label>课程名称（必填）</label>
        <input v-model="form.name" />
        <p class="err" v-if="!form.name">课程名称不能为空</p>
      </div>
      <div>
        <label>教师</label>
        <input v-model="form.teacher" />
      </div>
      <div>
        <label>分类</label>
        <input v-model="form.category" />
      </div>
      <div>
        <label>颜色</label>
        <input type="color" v-model="form.color" />
      </div>
      <div class="btns">
        <button @click="handleCancel">取消</button>
        <button @click="handleSave">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: Boolean,
  editCourse: Object
})
const emit = defineEmits(['close','save'])

const form = ref({
  id:'',
  name:'',
  teacher:'',
  category:'',
  color:'#3B82F6'
})

const isEdit = ref(false)

// 如果传进来编辑课程，填充表单
watch(()=>props.editCourse, (val)=>{
  if(val){
    form.value = {...val}
    isEdit.value = true
  }else{
    form.value = {id:'', name:'', teacher:'', category:'', color:'#3B82F6'}
    isEdit.value = false
  }
},{immediate:true})

const handleCancel = ()=>{
  emit('close')
}

const handleSave = ()=>{
  if(!form.value.name.trim()) return
  emit('save', {...form.value})
}
</script>

<style scoped>
.mask{
  position:fixed;
  left:0;top:0;right:0;bottom:0;
  background:rgba(0,0,0,0.4);
  display:flex;
  align-items:center;
  justify-content:center;
}
.dialog{
  background:white;
  padding:20px;
  border-radius:8px;
  width:420px;
  max-width:90%;
}
.err{
  color:red;
  margin:4px 0;
}
.btns{
  margin-top:12px;
  display:flex;
  gap:8px;
  justify-content:flex-end;
}
label{
  display:block;
  margin-top:8px;
}
input{
  width:100%;
  box-sizing:border-box;
  padding:6px;
}
</style>
