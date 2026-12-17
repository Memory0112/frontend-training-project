# StudyHub 数据接口与模块协作规范

**项目名称：** StudyHub 课程学习管理平台  
**技术栈：** Vue 3 + JavaScript + Pinia + Vue Router  
**文档版本：** v1.0  
**主要负责人：** 成员 D  
**审核负责人：** 组长 A

## 1. 设计原则

为保证五人并行开发，所有业务模块必须遵守以下原则：

1. 使用 Pinia 管理跨页面共享数据。
2. 不允许每个页面单独维护一套课程或任务数据。
3. 使用 localStorage 保存用户操作后的数据。
4. 使用 Mock 数据初始化演示环境。
5. 所有业务对象必须包含唯一 ID。
6. 组件之间通过统一 Store 接口共享数据。
7. 修改数据结构或接口前，必须通知受影响的成员。

本项目暂不使用后端服务器和数据库。

## 2. 数据结构

### 2.1 课程 Course

| 字段     | 类型   | 说明           |
| -------- | ------ | -------------- |
| id       | string | 课程唯一 ID    |
| name     | string | 课程名称，必填 |
| teacher  | string | 教师名称       |
| category | string | 课程分类       |
| color    | string | 课程展示颜色   |

示例：

```js
{
  id: 'course-001',
  name: '数据结构',
  teacher: '张老师',
  category: '专业课',
  color: '#3B82F6'
}
```

### 2.2 学习任务 Task

| 字段      | 类型    | 说明                 |
| --------- | ------- | -------------------- |
| id        | string  | 任务唯一 ID          |
| courseId  | string  | 关联课程 ID          |
| title     | string  | 任务标题，必填       |
| dueDate   | string  | 截止日期，YYYY-MM-DD |
| priority  | string  | high / medium / low  |
| completed | boolean | 是否已完成           |

示例：

```js
{
  id: 'task-001',
  courseId: 'course-001',
  title: '完成哈夫曼树实验',
  dueDate: '2026-12-01',
  priority: 'high',
  completed: false
}
```

任务必须关联一门已存在的课程。删除课程时，应向用户提示其关联任务将被一并删除，并在确认后统一处理，避免产生无效的课程引用。

### 2.3 用户 User

| 字段       | 类型   | 说明               |
| ---------- | ------ | ------------------ |
| id         | string | 用户 ID            |
| nickname   | string | 昵称               |
| weeklyGoal | number | 每周目标学习小时数 |
| theme      | string | light / dark       |

示例：

```js
{
  id: 'user-001',
  nickname: '学习者',
  weeklyGoal: 10,
  theme: 'light'
}
```

初版暂不实现登录和多用户账户系统。

## 3. Pinia Store 接口约定

以下接口名称和行为为团队约定，成员 D 负责实现。

### 3.1 useCourseStore

文件：`src/stores/courseStore.js`

状态：

- `courses`：课程数组

操作：

- `addCourse(courseData)`：新增课程，返回创建后的课程对象
- `updateCourse(id, updates)`：更新课程
- `deleteCourse(id)`：删除课程及其关联任务
- `getCourseById(id)`：按 ID 查询课程

其中新增课程时由 Store 负责生成 ID，业务页面不直接生成 ID。

### 3.2 useTaskStore

文件：`src/stores/taskStore.js`

状态：

- `tasks`：任务数组

操作：

- `addTask(taskData)`：新增任务
- `updateTask(id, updates)`：修改任务
- `deleteTask(id)`：删除任务
- `toggleTask(id)`：切换任务完成状态
- `getTasksByCourse(courseId)`：查询指定课程的任务

### 3.3 useUserStore

文件：`src/stores/userStore.js`

状态：

- `user`：用户资料对象

操作：

- `updateProfile(updates)`：更新个人信息
- `resetProfile()`：恢复默认个人设置

### 3.4 接口通用规则

- 所有写入操作应校验数据有效性。
- 不允许新增关联不存在课程的任务。
- 修改不存在的 ID 时应返回明确的失败结果或抛出可识别的错误。
- 页面必须处理操作失败的提示。
- 不允许直接修改 Store 中的数组来绕过已约定的业务操作。
- 接口实现完成后，成员 D 应提供调用示例。

### 3.5 调用示例（成员 D 提供，接口已实现）

写入类操作失败时返回 `null` 或 `false`，不抛出异常，页面需对返回值做判断。

```js
import { useCourseStore } from '@/stores/courseStore.js'
import { useTaskStore } from '@/stores/taskStore.js'
import { useUserStore } from '@/stores/userStore.js'

const courseStore = useCourseStore()
const taskStore = useTaskStore()
const userStore = useUserStore()

// 新增课程（ID 由 Store 生成，name 必填；失败返回 null）
const course = courseStore.addCourse({
  name: '操作系统',
  teacher: '陈老师',
  category: '专业课',
  color: '#EF4444',
})

// 更新课程（ID 不存在返回 null）
courseStore.updateCourse(course.id, { teacher: '陈老师' })

// 查询课程（不存在返回 undefined）
courseStore.getCourseById('course-001')

// 新增任务（title 必填，courseId 必须是已存在的课程；失败返回 null）
const task = taskStore.addTask({
  courseId: course.id,
  title: '完成进程调度实验',
  dueDate: '2026-12-25',
  priority: 'high',
})

// 切换任务完成状态
taskStore.toggleTask(task.id)

// 查询指定课程的任务
taskStore.getTasksByCourse(course.id)

// 删除课程（会级联删除其关联任务）
courseStore.deleteCourse(course.id)

// 更新个人资料（weeklyGoal 范围 1~168，theme 为 light/dark；失败返回 null）
userStore.updateProfile({ nickname: '小明', weeklyGoal: 12, theme: 'dark' })

// 恢复默认个人设置
userStore.resetProfile()
```

## 4. 数据持久化

使用 localStorage 保存以下数据：

| 存储键           | 数据内容 |
| ---------------- | -------- |
| studyhub:courses | 课程数组 |
| studyhub:tasks   | 任务数组 |
| studyhub:user    | 用户资料 |

首次访问且没有已保存数据时，使用 `src/data/mockData.js` 中的演示数据。

刷新页面后应恢复此前保存的数据。

需要考虑 localStorage 数据损坏或解析失败的情况，使用异常处理避免页面崩溃。

## 5. 页面路由统一约定

| 路由           | 页面               | 负责人 |
| -------------- | ------------------ | ------ |
| `/`            | 学习总览 Dashboard | A      |
| `/courses`     | 课程列表           | B      |
| `/courses/:id` | 课程详情           | B      |
| `/tasks`       | 学习任务           | C      |
| `/statistics`  | 学习统计           | E      |
| `/profile`     | 个人中心           | D      |

由 A 统一维护 `src/router/index.js`。

其他成员需要增加或修改路由时，应先与 A 沟通。

## 6. 统计指标

成员 E 负责统计模块，应直接基于 Pinia 中的数据计算。

**任务总数：** 所有任务数量。

**已完成任务数：** `completed === true` 的任务数量。

**待完成任务数：** 任务总数减去已完成任务数。

**任务完成率：**

完成率 = 已完成任务数 / 任务总数 × 100%

当任务总数为 0 时，完成率显示为 0%，不能产生 NaN。

**课程任务完成率：**

指定课程已完成任务数 / 指定课程任务总数 × 100%。

没有关联任务的课程显示 0%。

本版本暂不计算实际学习时长，因为当前 Task 数据模型没有记录学习时间。

## 7. 五人模块对接

| 成员 | 使用的数据       | 需要对接的模块 |
| ---- | ---------------- | -------------- |
| A    | 课程、任务       | D              |
| B    | 课程             | D              |
| C    | 课程、任务       | B、D           |
| D    | 课程、任务、用户 | 全体成员       |
| E    | 课程、任务       | B、C、D        |

在成员 D 的 Store 尚未开发完成前，各模块可以先使用本地示例数据开发界面，但合并前必须切换为统一 Store。

## 8. 接口变更流程

如果需要增加字段、修改 Store 方法名称或者改变数据类型：

1. 在小组内提出变更需求。
2. 说明受影响的页面和组件。
3. 由 D 与受影响模块负责人确认。
4. 更新本文件。
5. 修改相关代码并测试。
6. 通过 Pull Request 合并。

未经沟通，不得随意修改公共接口。

## 9. 数据接口验收标准

- [ ] 课程新增后，课程列表与首页同步更新
- [ ] 任务新增后，任务列表与首页同步更新
- [ ] 修改任务完成状态后，统计页面同步更新
- [ ] 删除课程后，其关联任务得到正确处理
- [ ] 刷新网页后数据仍然存在
- [ ] 首次打开网页能够加载演示数据
- [ ] 无课程、无任务时页面能够正常显示
- [ ] 输入无效数据时能够显示错误反馈
- [ ] 无效的 localStorage 内容不会导致页面崩溃
- [ ] 所有模块使用一致的数据字段与接口

---

本规范由团队共同遵守。实际接口实现应与文档保持一致，若有调整，需要同步更新文档和相关测试。

## 10. 最终整合补充

- 课程分类选项统一为专业课、公共课、选修课；历史分类在编辑时需重新选择。
- 保留 D 的 Store 定义及原有存储键，E 的统计组件直接读取共享数据，不另建 Store。
- `resetCourses()`、`resetTasks()` 供个人中心重置演示数据时调用，与 `resetProfile()` 配套使用。
- 写入失败继续返回 null 或 false；用户资料校验全部通过后才提交更新。
- 截止日期为有效 YYYY-MM-DD 日期，Store 兼容未设置日期的空字符串，任务表单要求填写日期。

## 11. 课程资料扩展

资料实体包含 id、courseId、name、type、size、createdAt、blob，文件内容与元数据存于 IndexedDB（studyhub-materials / files），Pinia 仅维护界面所需的元数据。单文件上限 20 MiB，每门课程资料上限 100 MiB。文件保留于当前浏览器、站点来源和设备，不上传服务器或跨设备同步。删除课程和重置演示数据前会清理对应资料，失败时停止操作。课程卡片的任务数和完成率始终由 taskStore 实时派生。

## 12. 任务紧急程度与排序

界面将 high、medium、low 分别显示为 P1（红，紧急）、P2（黄，一般）、P3（绿，不紧急）。存储字段 priority 和既有值不变。排序支持截止日期升降序及紧急程度高低双向；无日期的任务在日期排序中始终置于末尾。
