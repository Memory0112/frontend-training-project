/**
 * mockData.js — 演示用初始数据
 * 负责人：成员 D
 *
 * 首次访问且 localStorage 中没有已保存数据时，
 * 各 Store 使用本文件的 Mock 数据初始化。
 * 数据结构必须与 docs/api-contract.md 第 2 节一致，不得随意修改字段。
 */

/** 演示课程列表 */
export const mockCourses = [
  {
    id: 'course-001',
    name: '数据结构',
    teacher: '张老师',
    category: '专业课',
    color: '#3B82F6',
  },
  {
    id: 'course-002',
    name: '高等数学',
    teacher: '李老师',
    category: '基础课',
    color: '#F59E0B',
  },
  {
    id: 'course-003',
    name: '大学英语',
    teacher: '王老师',
    category: '通识课',
    color: '#10B981',
  },
  {
    id: 'course-004',
    name: 'Web 前端开发',
    teacher: '刘老师',
    category: '实践课',
    color: '#8B5CF6',
  },
]

/** 演示学习任务列表 */
export const mockTasks = [
  {
    id: 'task-001',
    courseId: 'course-001',
    title: '完成哈夫曼树实验',
    dueDate: '2026-12-14',
    priority: 'high',
    completed: false,
  },
  {
    id: 'task-002',
    courseId: 'course-001',
    title: '复习图的遍历算法',
    dueDate: '2026-12-18',
    priority: 'medium',
    completed: false,
  },
  {
    id: 'task-003',
    courseId: 'course-002',
    title: '完成定积分习题第 5 章',
    dueDate: '2026-12-12',
    priority: 'high',
    completed: true,
  },
  {
    id: 'task-004',
    courseId: 'course-002',
    title: '准备期中模拟测验',
    dueDate: '2026-12-20',
    priority: 'medium',
    completed: false,
  },
  {
    id: 'task-005',
    courseId: 'course-003',
    title: '背诵 Unit 6 单词并完成听力练习',
    dueDate: '2026-12-13',
    priority: 'low',
    completed: true,
  },
  {
    id: 'task-006',
    courseId: 'course-004',
    title: '搭建 Vue 3 学习项目并完成课程列表页',
    dueDate: '2026-12-16',
    priority: 'high',
    completed: false,
  },
  {
    id: 'task-007',
    courseId: 'course-004',
    title: '完成组件化练习：卡片组件封装',
    dueDate: '2026-12-22',
    priority: 'medium',
    completed: false,
  },
]

/** 默认用户资料 */
export const mockUser = {
  id: 'user-001',
  nickname: '学习者',
  weeklyGoal: 10,
  theme: 'light',
}
