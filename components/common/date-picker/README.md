# 公共日期选择组件

业务页面统一从 `@/components/common/date-picker` 显式导入。目录内包含基础滚轮、单日期/统计粒度、日期范围和日期时间四个组件；页面只保存选中值和发起业务查询。

```js
import {
  AppDatePicker,
  AppDateSinglePicker,
  AppDateRangePicker,
  AppDateTimePicker,
} from '@/components/common/date-picker';
```

## 公共约定

- 四个组件都支持 `v-model:show`、`v-model`、`valueType`、`format`、`minDate`、`maxDate` 和 `title`。
- `valueType` 可为 `timestamp | string | date`，默认 `timestamp`。
- 确认事件始终包含 `date`、`timestamp`、`text`、`value`；取消不会修改外部值。
- 清空时，`string` 返回 `''`，`timestamp` 和 `date` 返回 `null`。
- 日期字符串按本地时区显式解析，支持 Date、10/13 位时间戳及明确的日期/时间格式。
- 每次打开都会从外部值重新计算滚轮列和索引；基础和秒级滚轮读取最新滚动快照，兼容旧 Android WebView 快速滚动后立即确认。

## 基础日期滚轮

`AppDatePicker` 支持 `year | month | week | day`。周以周一为起点，动态处理 52/53 周、闰年、大小月及精确的最小/最大边界。

```vue
<app-date-picker
  v-model:show="showPicker"
  v-model="selectedDate"
  type="month"
  value-type="string"
  format="YYYY-MM"
  :min-date="minDate"
  :max-date="maxDate"
  @confirm="onConfirm"
/>
```

确认负载：

```js
{
  type: 'month',
  date: Date,
  timestamp: 1772294400000,
  text: '2026-03',
  value: '2026-03',
}
```

## 单日期与统计粒度

`AppDateSinglePicker` 通过 `allowedTypes` 控制年、月、周、日选项，切换粒度时保留合理日期，并额外返回所选周期的开始与结束边界。

```vue
<app-date-single-picker
  v-model:show="showPeriodPicker"
  v-model="currentDate"
  v-model:type="periodType"
  :allowed-types="['year', 'month', 'day']"
  @confirm="loadData"
/>
```

```js
function loadData(payload) {
  request({
    gran: payload.type.toUpperCase(),
    startDate: payload.startTimestamp,
    endDate: payload.endTimestamp,
  });
}
```

## 日期范围与快捷项

`AppDateRangePicker` 的 `v-model` 固定为 `{ start, end }`。组件内校验开始时间不得晚于结束时间，自然日范围统一为日初至日末。

- `layout`：`default`（顶栏取消/确认 + 快捷项网格）或 `sidebar`（标题+关闭、左侧快捷项、右侧自定义起止、底栏取消/确认）。
- `startLabel` / `endLabel`：可选，覆盖起止文案（默认 `common.startDate` / `common.endDate`）。

```vue
<app-date-range-picker
  v-model:show="showRangePicker"
  v-model="dateRange"
  value-type="timestamp"
  :shortcuts="rangeShortcuts"
  clearable
  @confirm="onRangeConfirm"
/>
```

侧栏布局示例（巡检已检/漏检筛选）：

```vue
<app-date-range-picker
  v-model:show="filterPopupShow"
  layout="sidebar"
  format="YYYY/MM/DD"
  :title="$t('inspectionTask.selectPatrolTime')"
  :start-label="$t('inspectionTask.startTime')"
  :end-label="$t('inspectionTask.endTime')"
  :shortcuts="inspectionRangeShortcuts"
  @confirm="handleRangeConfirm"
/>
```

```js
const rangeShortcuts = [
  { key: 'today', label: t('common.today'), preset: 'today' },
  { key: 'last7', label: t('common.last7Days'), preset: 'naturalDays', days: 7 },
  { key: 'month', label: t('common.thisMonth'), preset: 'month' },
  { key: 'custom', label: t('common.custom'), preset: 'custom' },
];
```

可用 `preset`：`today`、`todayToNow`、`yesterday`、`naturalDays`、`rollingDays`、`month`、`monthToDate`、`lastMonth`、`year`、`yearToDate`、`custom`。`rollingDays` 保留“当前时刻向前 N×24 小时”的语义。

确认负载包含：`shortcutKey`、`startDate`、`endDate`、`startTimestamp`、`endTimestamp`、`startText`、`endText`。

## 日期时间与秒精度

分钟精度由公共层封装 `u-datetime-picker`；秒精度由公共层使用 `u-picker` 构建级联列。业务页面不直接依赖底层实现。

```vue
<app-date-time-picker
  v-model:show="showDateTimePicker"
  v-model="finishTime"
  mode="datetime"
  precision="second"
  value-type="string"
  format="YYYY-MM-DD HH:mm:ss"
  :max-date="Date.now()"
  clearable
  @confirm="onFinishTimeConfirm"
/>
```

- `mode`：`date | time | datetime`。
- `precision`：`minute | second`。
- 实际、完成、发现、查询时间由页面传 `:max-date="Date.now()"`；计划和预计时间不传即可选择未来。
- 区间内拆分点同时传入原区间的 `minDate`、`maxDate`，业务仍保留严格递增校验。

独立日期与时间可使用公共方法组合：

```js
import { combineDateAndTime } from '@/components/common/date-picker';

const scheduleStartDate = combineDateAndTime(planDate, planTime).getTime();
```

## Cursor 生成代码约束

1. 只从 `@/components/common/date-picker` 显式导入，不配置或依赖 easycom。
2. 页面不得创建年月日时分秒滚轮列、`defaultIndex` 或日期字符串解析函数。
3. 页面不得直接出现日期类 `u-datetime-picker`、`uni-datetime-picker`、原生 `picker mode="date/time"` 或手写日期 `picker-view`。
4. 接口字段、参数类型、缓存键和 eventChannel 结构由业务页面保持不变；周期边界消费公共负载或公共方法。
5. 新增标题、按钮、校验或快捷项文案必须使用中英文 i18n；样式值优先使用 `uni.scss` token。
