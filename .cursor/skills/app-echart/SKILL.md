---
name: app-echart
description: IMOM 项目 ECharts 统一封装：所有图表必须通过 components/app-echart/app-echart.vue 渲染。在新增/改造图表、从 l-echart 迁移、编写 composables 图表配置，或排查图表不刷新、tooltip 闪烁/一闪而过/完全不显示时使用。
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
| Props | `option: Object`，标准 ECharts option；`dataCursor: Boolean`，分类轴手势数据游标，默认关闭 |
| 渲染 | H5 在组件内直接初始化 Canvas；App 使用 renderjs；两端都由 `option` 驱动 |
| 尺寸 | 组件自身 `width/height: 100%`，**父容器必须给定明确高度** |
| 实例 API | 不对外暴露 ref / `init` / `resize`，由 `option` 驱动 |
| Events | `chartClick`；开启 `dataCursor` 后通过 `chartDataChange` 回传 `{ dataIndex, name }` |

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

**为何需要 `JSON.parse(JSON.stringify(...))`：** App 端仍通过 `payload` 变更通知 renderjs；赋值新引用可保证重绘。H5 端同时监听 option 的深层变化。

子组件若封装图表，通过 `defineExpose` 暴露刷新方法，内部同样走上述模式（参考 `EnergyOverviewStructureCard.refreshPie`）。

分类轴图表需要让页面数据随手指移动联动时，开启数据游标并在业务页按索引读取原始数据：

```vue
<app-echart
  :option="chartOption"
  data-cursor
  @chart-data-change="onChartDataChange"
/>
```

`dataCursor` 只负责回传分类轴索引，不把整份业务数据塞进通用组件；同一索引连续移动只触发一次。移动端仍保留 `touch-action: pan-y`，不阻断页面纵向滚动。

## Composables 约定

- 图表初始 option 抽到 `pages/<模块>/composables/useXxxCharts.js`。
- 导出 `createXxxOption()` 工厂函数，返回完整 option 骨架（tooltip、grid、axis、series 等）。
- 页面负责填数据与 `refresh`；composable **不**引用 `app-echart`、不操作 DOM。

## Tooltip 统一交互

### 组件注入的默认值

只要业务 option 存在 `tooltip`，组件必须在克隆后统一注入：

```js
{
  triggerOn: 'none',
  renderMode: 'richText',
  transitionDuration: 0,
  confine: true, // 仅业务未显式配置时
}
```

- 不修改业务传入的原 option。
- formatter 返回字符串时将 `<br>` 转为 `\n`；richText 不使用 HTML 换行。
- 业务层只配置 `trigger`、`formatter`、颜色等内容，不配置触摸/DOM 事件。

### `axis` 与 `item` 必须分流

`axis` 用于线图、柱图等直角坐标系；`item` 用于饼图、环图等数据图元。两者不能共用同一套 `showTip({ x, y })` 逻辑。

```text
原生 pointer/touch 事件
  ├─ tooltip.trigger === 'axis'
  │    └─ dispatchAction({ type: 'showTip', x, y })
  └─ tooltip.trigger === 'item'
       └─ zr.findHover(x, y)
            └─ 沿 __hostTarget / parent 向上查找
                 └─ getECData(target)
                      └─ dispatchAction({
                           type: 'showTip',
                           seriesIndex,
                           dataIndexInside,
                           dataType
                         })
```

`item` 必须在原生事件的第一次命中中读取索引。richText tooltip 本身也是 ZRender 图元；如果持续按坐标 `findHover`，后续可能命中 tooltip 而不是饼图扇区，从而出现一闪一闪。

### 事件生命周期

- 指针按下：显示当前 tooltip。
- 鼠标移动：更新命中的坐标轴或数据项。
- 移出图表（仅鼠标）：隐藏 tooltip。
- 点击图表外：隐藏 tooltip。
- 移动端事件监听使用 `passive: true`，图表容器保留 `touch-action: pan-y`，不阻断页面纵向滚动。
- 部分旧 Android WebView 会在触摸结束后派发 `pointerleave`，但 `pointerType` 是空字符串；只能在 `pointerType === 'mouse'` 或原生 `mouseleave` 时执行 `hideTip`。

### renderjs 实例必须跳过响应式代理

App 端 renderjs 的 `data()` 同样会被 Vue 响应式化。ECharts 实例必须在写入 `this.chart` 前使用 `markRaw`：

```js
import { markRaw } from 'vue';

this.chart = markRaw(echarts.init(dom, null, { renderer: 'canvas' }));
```

不能把未处理的 ECharts 实例直接放进 `data()`。被 Proxy 后，图表可能仍能画出来，但会出现以下真机特有症状：

- `series.coordinateSystem` 为空；
- `chart.containPixel(...)` 恒为 `false`；
- `dispatchAction({ type: 'showTip' })` 只画出轴指示线或完全无效；
- H5 正常、App 真机 tooltip 不显示。

renderjs 向逻辑层回传事件时，`ownerInstance.callMethod()` 的目标函数必须定义在组件 Options API 的 `methods` 中。不要将 `<script setup>` + `defineExpose` 当作 App renderjs 的跨层方法桥，否则真机上可能已计算出点击索引，但逻辑层完全收不到回调。

回传点击事件时，只传 `dataIndex/name/value/data` 等可序列化字段，不得直接把完整 ECharts `params` 传给 `ownerInstance.callMethod`，否则可能报 `Converting circular structure to JSON`。

## Tooltip 故障排查

| 现象 | 原因 | 处理 |
|---|---|---|
| 线/柱图按下出现后立即消失 | 手动 `showTip` 后又被 ECharts 默认 `click/leave` 隐藏 | 统一注入 `triggerOn: 'none'` |
| 饼图 tooltip 反复闪烁 | `showTip({ x, y })` 的二次命中落到 richText tooltip 图元 | 改用 `getECData` 取 `seriesIndex + dataIndexInside` |
| 饼图从闪烁变成完全不显示 | 只监听 ECharts `mousedown/mouseover`，移动端没有稳定产生数据项事件 | 在原生 pointer/touch 阶段直接读 ZRender 命中图元 |
| H5 正常、App 真机完全不显示 | renderjs 中的 ECharts 实例被 Vue Proxy | 使用 `markRaw(echarts.init(...))`，并确认 `series.coordinateSystem` 与 `containPixel` 正常 |
| tooltip 显示正常但点击不能更新页面 | `callMethod` 目标只在 `<script setup>` / `defineExpose` 中 | 在组件 Options API `methods` 中提供可序列化跨层入口 |
| 真机点击后报循环 JSON | renderjs 跨层传了完整 ECharts 事件参数 | 回传前裁剪为 `dataIndex/name/value/data` 等可序列化字段 |
| 饼图按下能生成内容但抬手即隐藏 | 旧 WebView 的触摸 `pointerleave.pointerType` 为空，被误判为鼠标移出 | 仅对 `pointerType === 'mouse'` 或 `mouseleave` 隐藏 tooltip |
| H5 提示框受 DOM 层级/裁剪影响 | 默认 HTML tooltip | 统一使用 `renderMode: 'richText'` + `confine` |
| formatter 显示 `<br>` 文本 | HTML formatter 直接切到 richText | 使用 `\n`，或在组件克隆阶段转换 |

### 禁止的修复方式

- 不得对 `item` tooltip 反复调用 `showTip({ x, y })`。
- 不得只依赖 ECharts `mousedown`、`mouseover` 来恢复移动端饼图 tooltip。
- 不得在各业务页重复添加 pointer/touch 监听；修复统一收口到 `app-echart.vue`。
- 不得通过超长 `hideDelay` 掩盖命中错误。
- 不得把未经 `markRaw` 处理的 ECharts 实例写入 renderjs 的响应式 `data()`。
- 不得将 `<script setup>` 中的函数作为 `ownerInstance.callMethod` 的目标，跨层入口必须放在 Options API `methods` 中。
- 不得通过 `ownerInstance.callMethod` 回传完整 ECharts 事件对象。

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

- 组件源码：`components/app-echart/app-echart.vue`（H5/App 分平台 Canvas 渲染；`cloneOption` 解除 Vue 响应式代理；DOM 未就绪时最多重试 30 次）
- 已落地示例：`pages/energy/` 下各页面与 `pages/energy/components/Energy*Card.vue`
- 配置工厂示例：`pages/energy/composables/useEnergyOverviewCharts.js`

## 验收清单

1. 线图/柱图的 `axis` tooltip 在鼠标移动、按下和触摸时稳定显示。
2. 饼图/环图的 `item` tooltip 点击扇区后持续显示，不闪烁，切换扇区时内容跟随更新。
3. 点击图表外部或鼠标移出后 tooltip 关闭。
4. 移动端在图表区域纵向滑动时页面仍可滚动。
5. formatter 换行正常，不显示 HTML 标签。
6. `npm run build:h5` 通过，并说明是仅构建验证还是已完成真机/浏览器交互验证。
7. App 真机可确认 ECharts 实例未被响应式代理，坐标轴图的 `containPixel` 能正确命中。

## 与相关技能的分工

- 组件目录边界与 easycom：`uniapp-components` + `05-components-scope.mdc`
- App 全局注册限制：`uniapp-app-global-components`（图表同样建议页面/业务组件内显式 import）
