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
| dataCursor | 是否在分类轴手势移动时回传数据索引 | `Boolean` | `false` |

## Events

| 事件 | 说明 |
|------|------|
| chartClick | 点击图表数据项时触发 |
| chartDataChange | 开启 `dataCursor` 后，手指/鼠标移动到新的分类轴点位时触发，参数包含 `dataIndex`、`name` |

分类轴图表需要让页面数据随手势联动时，可按索引读取页面保留的原始业务数据：

```vue
<app-echart
  :option="chartOption"
  data-cursor
  @chart-data-change="onChartDataChange"
></app-echart>
```

## 渲染实现

- H5：组件内使用 Vue 生命周期初始化 Canvas ECharts，不经过 renderjs 通信。
- App：使用 renderjs 初始化 Canvas ECharts，由 `payload` 通知更新。
- App 端 ECharts 实例使用 `markRaw` 保持为原始对象，避免 renderjs 的 Vue 响应式 Proxy 破坏坐标系和 `dispatchAction`。
- App 端 renderjs 通过 `ownerInstance.callMethod()` 回调逻辑层时，目标入口必须定义在 Options API `methods` 中；`<script setup>` 中的函数即使经过 `defineExpose`，也不能作为真机跨层回调入口。
- 移动端按下图表时，组件会主动派发 `showTip`，同时保留页面纵向滚动。桌面端保留鼠标悬停，移出或点击图表外部时关闭。

所有已配置的 tooltip 由组件统一改为 `richText` 画布渲染和手动事件控制，业务 option 无需重复设置 `renderMode` 或 `triggerOn`。线/柱等 `axis` 提示按坐标定位，饼图等 `item` 提示从 ZRender 命中图元读取数据项索引定位。

业务仅需配置提示内容：

```js
tooltip: {
  trigger: 'axis',
}
```

自定义 formatter 需要换行时使用 `\n`，不使用 HTML `<br>`。

### Tooltip 定位规则

| 类型 | 典型图表 | 定位方式 |
|------|------|------|
| `axis` | 折线图、柱状图 | 使用指针在图表内的 `x/y` 坐标 |
| `item` | 饼图、环图 | 命中 ZRender 图元后使用 `seriesIndex + dataIndexInside` |

不要将饼图也实现为持续 `showTip({ x, y })`。richText tooltip 本身也是画布图元，后续命中可能落到 tooltip 而不是扇区，表现为提示框反复闪烁。

### Tooltip 排查顺序

1. 确认图表通过 `app-echart` 渲染。
2. 确认业务 option 存在 `tooltip` 且 `trigger` 与图表类型匹配。
3. 一闪而过：检查统一注入的 `triggerOn: 'none'`。
4. 饼图闪烁：检查是否走 `dataIndexInside` 分支，不要增大 `hideDelay`。
5. 饼图完全不显示：检查原生 pointer/touch 命中，不要只依赖 ECharts `mousedown/mouseover`。
6. H5 正常但 App 真机不显示：检查 renderjs 的 ECharts 实例是否经过 `markRaw`；被 Proxy 时图表可能可见，但 `coordinateSystem`、`containPixel` 和 `showTip` 会异常。
7. 真机出现 `Converting circular structure to JSON`：检查是否向逻辑层回传了完整 ECharts 事件对象，只保留可序列化业务字段。
8. 饼图按下后抬手消失：检查旧 WebView 是否发出了 `pointerType` 为空的 `pointerleave`；只有真实鼠标移出才调用 `hideTip`。
9. tooltip 正常但图表点击不能更新页面：检查 `ownerInstance.callMethod()` 的目标是否定义在 Options API `methods` 中，不要只定义在 `<script setup>` 里。
10. 验证图表外点击关闭、鼠标移出关闭和移动端纵向滚动。

## 数据刷新

深层修改 reactive 对象后，建议赋值新引用，确保 H5 和 App 都稳定重绘：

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
