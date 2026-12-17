# StudyHub

大学生课程学习管理平台 · 软件学院前端学习小组

基于 Vue 3、Vite、Vue Router 与 Pinia，使用 localStorage 保存在当前浏览器中的课程、任务和个人设置。课程资料文件通过 IndexedDB 保存在当前浏览器中，不需要后端服务。

## 启动

使用满足 package.json engines 要求的 Node.js。

```bash
npm install
npm run dev
```

## 检查与构建

```bash
node --test tests/*.test.mjs
npx eslint src tests --no-cache
npx oxlint src tests
npm run build
npm run preview
```

## 功能

- 学习总览：课程和任务统计、近期截止任务、课程进度。
- 我的课程：新增、编辑、删除、搜索、分类筛选、课程详情、关联任务进度与课程资料上传/下载。
- 学习任务：增删改、状态切换、课程关联、紧急程度（P1/P2/P3）、截止日期、搜索、筛选与排序。
- 学习统计：完成率、待办紧急程度（P1/P2/P3）分布、未来七天截止任务和各课程进度。
- 个人中心：昵称、每周学习目标、浅色/深色主题和演示数据重置。

## 协作

- A：架构、公共布局、学习总览及整合。
- B：课程管理。
- C：学习任务管理。
- D：共享 Store、数据持久化、个人中心。
- E：学习统计、可视化和测试文档。

参见 [分工说明](docs/team-roles.md)、[数据接口](docs/api-contract.md)、[验收清单](docs/test-plan.md)。具体个人贡献以实际 Git 提交和组员记录为准。

## 数据说明

首次访问加载 Mock 数据。删除课程会同时删除关联任务；重置演示数据会恢复初始课程、任务及个人设置。完成率按任务数量而非学习时长计算。
