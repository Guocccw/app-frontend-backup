# WorkflowProgressTimeline 工作流流程记录时间轴

多分组、可折叠的**工作流流程记录时间轴**（纯展示）。左侧节点连线 + 右侧卡片（头像、节点标题、操作/时间、处理人），适用于维修、隐患等工作流「流程记录」Tab。

## 适用场景

- 工作流实例的多来源流程历史（如巡检、报修、点检计划、点检任务等分组）
- 每个分组内按时间顺序展示已办/待办节点
- 需要统一「分组折叠 + 纵向时间轴 + 人员卡片」样式的业务页

**本组件不包含接口请求与数据映射**，请在业务层拉取接口、转换字段后传入 `sections`。

## 注册方式

目录符合 `components/<组件名>/<组件名>.vue`，由 easycom `autoscan` 自动注册，模板直接使用：

```vue
<workflow-progress-timeline
  :sections="sections"
  :loading="loading"
  :empty-text="$t('repair.repairPendingExecFlowEmpty')"
/>
```

无需在页面 `import`。

## 基本用法

```vue
<template>
  <scroll-view class="flow-scroll" scroll-y>
    <workflow-progress-timeline
      :sections="timelineSections"
      :loading="loading"
      :empty-text="$t('repair.repairPendingExecFlowEmpty')"
    />
  </scroll-view>
</template>

<script setup>
import { ref } from 'vue';

const loading = ref(false);
const timelineSections = ref([
  {
    key: 'INSPECTWORK',
    title: '点检任务',
    steps: [
      {
        title: '点检任务done',
        actionLabel: 'done：',
        timeText: '2026/06/18 14:30',
        personName: 'wangqk',
        done: true,
      },
      {
        title: '点检任务审批',
        actionLabel: '审批：',
        timeText: '',
        personName: 'zhangsan',
        done: false,
      },
    ],
  },
]);
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| sections | 分组列表，见下方数据结构 | `Array` | `[]` |
| loading | 是否显示加载态 | `Boolean` | `false` |
| emptyText | 空列表文案；为空时使用 `common.noData` | `String` | `''` |

## 数据结构

### Section（分组）

| 字段 | 说明 | 必填 |
|------|------|------|
| `key` | 分组唯一标识，用于展开/收起状态 | 是 |
| `title` | 分组标题（如「点检任务」） | 是 |
| `steps` | 该分组下的步骤数组 | 是 |

### Step（步骤）

| 字段 | 说明 | 必填 |
|------|------|------|
| `title` | 卡片主标题（如「维修任务done」） | 是 |
| `actionLabel` | 副标题前缀（如 `done：`、`审批：`） | 否 |
| `timeText` | 时间文案，通常拼接在 `actionLabel` 后 | 否 |
| `personName` | 处理人姓名 | 否 |
| `done` | 是否已办：`true` 绿色勾选节点，`false` 灰色待办节点 | 是 |

## 交互说明

- 每个分组头部可点击展开/收起；**新出现的分组默认展开**。
- 已办节点：绿色圆点 + 勾选图标 + 蓝色头像。
- 待办节点：灰色圆点 + `...` + 浅色头像。
- 节点间竖线颜色随当前步骤 `done` 状态变化。

## 与业务组件的分工

| 层级 | 职责 |
|------|------|
| `workflow-progress-timeline`（本组件） | 加载/空态/分组折叠/时间轴 UI |
| 业务 wrapper（如 `repair-workflow-progress`） | 调 API、i18n 分组标题、字段映射、错误 toast |

维修模块示例：接口 `getAllWorkFlowInfo` → `mapRepairWorkFlowProgressSections`（`pages/repair/utils/repair-workflow-progress.js`）→ 将 `source` 映射为 `key` 后传入本组件。

```js
// 业务 mapped section: { source, title, steps }
// 传入通用组件前转换：
sections.map(section => ({
  key: section.source,
  title: section.title,
  steps: section.steps,
}));
```

## 注意事项

1. **纯展示**：无 `emit` 事件；步骤卡片不可点击，扩展交互请在业务层包裹或 fork。
2. **外层滚动**：组件自身不设 `scroll-view`，通常由父级 `scroll-view` 或页面滚动容器包裹（见维修待执行流程 Tab）。
3. **空态与 loading**：`loading === true` 时优先展示加载图标；`loading === false` 且 `sections` 为空时展示空态。
4. **样式 token**：颜色与间距使用 `uni.scss` 变量（`$mainColor`、`$uni-color-success` 等），与维修流程记录 UI 稿一致。
5. 与 `pages/hidden-danger-manage/components/hidden-danger-progress.vue` 结构类似但为单分组业务实现；新页面优先复用本组件，避免重复维护时间轴样式。

## 参考实现

- `pages/repair/components/repair-workflow-progress.vue` — 维修流程记录（接口 + 映射 + 本组件）
- `pages/repair/components/repair-pending-exec-flow-panel.vue` — 待执行维修单「流程记录」Tab 容器
- `pages/repair/utils/repair-workflow-progress.js` — `getAllWorkFlowInfo` 数据映射工具
