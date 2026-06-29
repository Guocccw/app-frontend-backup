# AppEchart 图表组件

项目 **ECharts 唯一入口**。所有业务图表必须通过本组件渲染，禁止在页面或业务组件中直接使用 `l-echart` 或自行 `echarts.init`。

## 适用场景

- 折线图、柱状图、饼图、仪表盘等任意 ECharts 图表
- 能源、设备、统计等各业务模块的数据可视化

## 注册方式

**须显式 import**（不走 easycom）：

```js
import AppEchart from '@/components/app-echart/app-echart.vue';
```

## 基本用法

```vue
<template>
  <view class="chart-container">
    <app-echart :option="chartOption"></app-echart>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import AppEchart from '@/components/app-echart/app-echart.vue';

const chartOption = ref({
  xAxis: { type: 'category', data: ['Mon', 'Tue'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: [120, 200] }],
});
</script>

<style scoped>
.chart-container {
  height: 400rpx; /* 父容器必须有明确高度 */
}
</style>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| option | 标准 ECharts option 对象 | `Object` | `{}` |

## Events

无。图表完全由 `option` 驱动更新。

## 数据刷新

深层修改 reactive 对象后，建议赋值新引用以触发 renderjs 重绘：

```js
function refreshChart() {
  chartOption.value = JSON.parse(JSON.stringify(trendOption));
}
```

## Composables 约定

- 初始 option 抽到 `pages/<模块>/composables/useXxxCharts.js`
- 导出 `createXxxOption()` 工厂函数；composable 不引用本组件

## 注意事项

1. 组件自身 `width/height: 100%`，**父容器必须给定具体高度**
2. 不对外暴露 ref、`init`、`resize`；布局变化时更新 `option` 即可
3. 禁止在业务代码中 `import * as echarts` 后自行初始化
4. 从 `l-echart` 迁移步骤见 `.cursor/skills/app-echart/SKILL.md`

## 参考实现

- `pages/energy/energy-overview.vue`
- `pages/energy/composables/useEnergyOverviewCharts.js`
