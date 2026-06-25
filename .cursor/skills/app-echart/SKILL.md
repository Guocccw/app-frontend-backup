---
name: app-echart
description: IMOM 项目 ECharts 统一封装：所有图表必须通过 components/app-echart/app-echart.vue 渲染。在新增/改造图表、从 l-echart 迁移、编写 composables 图表配置或排查图表不刷新时使用。
---

# App EChart（IMOM 图表统一入口）

## 硬规则

- **所有 ECharts 图表必须走 `components/app-echart/app-echart.vue`**，不得在页面或业务组件中直接使用 `l-echart`、`lime-echart`，也不得在业务层自行 `echarts.init`。
- 组件路径：`components/app-echart/app-echart.vue`（通用组件，符合 `05-components-scope.mdc`）。
- **显式 import**（与能源模块已落地写法一致，避免 easycom / 全局注册不确定性）：

```js
import AppEchart from '@/components/app-echart/app-echart.vue';
```

## 组件契约

| 项 | 说明 |
|---|---|
| Props | `option: Object`，标准 ECharts option |
| 渲染 | renderjs + `echarts`，内部 `setOption(option, true)` 全量替换 |
| 尺寸 | 组件自身 `width/height: 100%`，**父容器必须给定明确高度** |
| 实例 API | 不对外暴露 ref / `init` / `resize`，由 `option` 驱动 |

## 标准用法

### 模板

```vue
<view class="chart-container">
  <app-echart :option="chartOption"></app-echart>
</view>
```

```scss
.chart-container {
  height: 400rpx; /* 或 px，必须有具体高度 */
}
```

可按需给 `app-echart` 加 `class` 做定位（如仪表盘 `position: absolute`），高度仍由外层 `.chart-container` / `.gauge` 等容器约束。

### 脚本：配置 + 刷新

1. 在 composable 或页面内定义 **可变的 option 对象**（可用 `reactive`）。
2. 用 **单独的 `ref`** 绑定到 `:option`，数据变更后触发刷新。

```js
import { ref } from 'vue';
import { createTrendOption } from './composables/useEnergyOverviewCharts.js';

const trendOption = createTrendOption();
const chartOption = ref(trendOption);

function updateChartData(apiData) {
  trendOption.xAxis.data = apiData.labels;
  trendOption.series[0].data = apiData.values;
  refreshChart();
}

function refreshChart() {
  chartOption.value = JSON.parse(JSON.stringify(trendOption));
}
```

**为何需要 `JSON.parse(JSON.stringify(...))`：** `app-echart` 通过 `payload` 变更通知 renderjs；仅深层修改 reactive 对象有时不足以触发更新，赋值新引用可保证重绘。

子组件若封装图表，通过 `defineExpose` 暴露刷新方法，内部同样走上述模式（参考 `EnergyOverviewStructureCard.refreshPie`）。

## Composables 约定

- 图表初始 option 抽到 `pages/<模块>/composables/useXxxCharts.js`。
- 导出 `createXxxOption()` 工厂函数，返回完整 option 骨架（tooltip、grid、axis、series 等）。
- 页面负责填数据与 `refresh`；composable **不**引用 `app-echart`、不操作 DOM。

## 从 `l-echart` 迁移清单

旧写法（禁止在新代码中延续）：

```vue
<l-echart ref="chartRef"></l-echart>
```

```js
chartRef.value.init(echarts, (chart) => {
  chart.setOption(option);
});
```

迁移步骤：

1. 模板改为 `<app-echart :option="chartOption" />` 并 `import AppEchart`。
2. 删除 `ref`、`init` 回调、`onMounted` 里对 chart 实例的持有。
3. 将原 `setOption` 的数据写入 option 对象，末尾调用 `chartOption.value = JSON.parse(JSON.stringify(option))`。
4. 确认外层容器有高度；移除仅服务于 `l-echart` 的 canvas / web-view 样式。

存量模块（如 `production`、`stat-analysis`、`maintenance`）改造图表时按此清单执行。

## 禁止事项

- 不要在业务代码 `import * as echarts from 'echarts'` 后自行初始化。
- 不要为单个页面再包一层与 `app-echart` 等价的 renderjs 图表组件（除非有明确跨项目复用需求且已与负责人确认）。
- 不要依赖 `chart.resize()` 的手动调用；布局变化时更新 `option` 或保证容器尺寸稳定，组件内部会在 `setOption` 后 `resize`。
- 不要把图表配置工厂放进通用 `components/`（业务配置留在 `pages/<模块>/composables/`）。

## 参考实现

- 组件源码：`components/app-echart/app-echart.vue`（`cloneOption` 解除 Vue 响应式代理；DOM 未就绪时最多重试 30 次）
- 已落地示例：`pages/energy/` 下各页面与 `pages/energy/components/Energy*Card.vue`
- 配置工厂示例：`pages/energy/composables/useEnergyOverviewCharts.js`

## 与相关技能的分工

- 组件目录边界与 easycom：`uniapp-components` + `05-components-scope.mdc`
- App 全局注册限制：`uniapp-app-global-components`（图表同样建议页面/业务组件内显式 import）
