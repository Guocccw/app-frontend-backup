# 日期选择组件迁移盘点

## 基线

- 基线分支：`feature/init`
- 基线提交：`45d094d573db2be5fb4abc3f3852b6c0988cb533`
- 任务开始时已有 14 个修改文件和 2 个未跟踪日期选择器草稿，均作为迁移输入保留，没有重置。
- 基线命令：`CI=true npm run build:h5`
- 基线结果：通过。已有警告为 Vite 配置弃用提示和 Sass `lighten()` 弃用提示；日期组件迁移不得新增编译错误。
- 接入约定：业务页面从 `@/components/common/date-picker` 显式导入，不配置 easycom。

## 日期组件引用与迁移映射

### 单日期和统计粒度

| 页面 | 迁移前实现/交互 | 输入与展示 | 输出与接口字段 | 迁移目标 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 能源概况 `energy-overview.vue` | `EnergyPeriodPicker`，日/月 | `currentDatetime` 毫秒；`YYYY-MM-DD` / `YYYY-MM` | `datetime` 毫秒、`sourceSpanCode` | `AppDateSinglePicker` | 已迁移 |
| 峰谷分析 `energy-peak-valley.vue` | `EnergyPeriodPicker`，日/月 | 毫秒；日/月文本 | `datetime`、`sourceSpanCode` | `AppDateSinglePicker` | 已迁移 |
| 能效对比 `energy-compare.vue` | `EnergyPeriodPicker`，日 | 毫秒；`YYYY-MM-DD` | 原查询时间戳与对比参数不变 | `AppDateSinglePicker` | 已迁移 |
| 热力分析 `energy-thermal-analysis.vue` | `EnergyPeriodPicker`，日/月 | 毫秒；日/月文本 | `datetime`、`sourceSpanCode` | `AppDateSinglePicker` | 已迁移 |
| 电费账单 `energy-peak-account.vue` | 月滚轮 | 月时间戳；中文年月 | `startDate/endDate` 毫秒 | `AppDateSinglePicker` 周期负载 | 已迁移 |
| 避峰管理 `energy-peak-avoidance.vue` | 年/月滚轮 | Date；中文年/月 | `gran/date/startDate/endDate` 毫秒 | `AppDateSinglePicker` + 公共周期边界 | 已迁移 |
| 避峰明细 `energy-peak-avoidance-detail.vue` | 年/月滚轮 | Date；中文年/月 | `gran/date`，storage 详情结构不变 | `AppDateSinglePicker` | 已迁移 |
| 避峰设备明细 `energy-peak-avoidance-device.vue` | 年/月滚轮 | Date；中文年/月 | `gran/date`，storage 跳转结构不变 | `AppDateSinglePicker` | 已迁移 |
| 班组绩效 `energy-class.vue` | 月滚轮 | Date；`YYYY-MM` / `YYYY-MM-01` | 原班组查询日期字符串 | `AppDateSinglePicker` | 已迁移 |
| 班组绩效明细 `energy-class-detail.vue` | 月滚轮 | 中文年月字符串 | 页面展示值 | `AppDateSinglePicker` | 已迁移 |
| 统计分析 `stat-analysis.vue` | `StatDateSpanPopup`，年/月/日 | `currentDate` 毫秒、`curSpan` | `gran/startTime/endTime` 毫秒 | `AppDateSinglePicker` + 公共周期边界 | 已迁移 |
| 设备报警 `device-alarm.vue` | `CustomDateSinglePicker`，年/月/日 | `YYYY-MM-DD` | `startDate/endDate` 毫秒 | `AppDateSinglePicker` | 已迁移 |
| 设备状态明细 `device-status-detail.vue` | `CustomDateSinglePicker`，年/月/日 | `YYYY-MM-DD` | `startDate/endDate` 毫秒 | `AppDateSinglePicker` | 已迁移 |

### 日期范围

| 页面 | 迁移前实现/快捷项 | 输入与展示 | 输出与接口/跳转协议 | 迁移目标 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 生产交接历史 `shift-handover-history.vue` | `CustomDateRangePicker`；近 7/30/90 天、本月、本年、自定义 | `{start,end}` 日期字符串 | 列表保留字符串日期，统计保留数字时间戳 | `AppDateRangePicker` | 已迁移 |
| 能源运行报告 `energy-running-report.vue` | `EnergyRunningReportRangePanel`；今日、昨日、近 7/30 天、本月、上月、自定义 | `{start,end}` Date | 详情 storage 及查询字段不变 | `AppDateRangePicker` | 已迁移 |
| 生产查询 `production-panel-query.vue` | 原生开始/结束日期 picker + 页面预设计算 | `{periodKey,gran,startDate,endDate}` | storage、eventChannel `confirm` 结构保持不变 | `AppDateRangePicker` | 已迁移 |
| 生产看板详情 `useProductionPanelDetail.js` | 页面内重复预设范围 | Date | `startDate/endDate` 毫秒 | 公共快捷范围方法 | 已迁移 |
| 电量分析 `energy-electricity-analysis.vue` | 页面内重复预设范围 | 毫秒 | 生产查询 storage/eventChannel 结构不变 | 公共快捷范围方法 | 已迁移 |
| 巡检任务 `inspection-task.vue` | `InspectionTaskTimeRangePopup`；今日、昨日、滚动 3/7/30 天、自定义 | `[start,end]` 毫秒 | 筛选 `dateRange` 保持数组时间戳 | `AppDateRangePicker` | 已迁移 |

范围语义：自然日使用 `00:00:00.000` 至 `23:59:59.999`；巡检滚动范围继续使用当前时刻向前 `N×24` 小时。

### 日期时间录入

| 页面/流程 | 迁移前实现 | 精度与限制 | 输出/接口字段 | 迁移目标 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 驾驶舱头部日期 | `u-datetime-picker` | 日期；原默认日期及展示格式 | `YYYY-MM-DD` 与毫秒值 | `AppDateTimePicker(mode=date)` | 已迁移 |
| 隐患登记发现/预计处理 | `u-datetime-picker` | 秒；发现时间禁未来；预计时间晚于发现时间 | `findDate/expectDate` 最终提交毫秒 | `AppDateTimePicker` | 已迁移 |
| 维修列表批量实际时间 | `u-datetime-picker` | 分钟；实际时间禁未来，结束晚于开始 | `maintTaskStartDate/maintTaskEndDate` | `AppDateTimePicker` | 已迁移 |
| 新建维修计划 | `u-datetime-picker` | 分钟；计划时间允许未来，结束晚于开始 | `scheduleStartDate/scheduleEndDate` | `AppDateTimePicker` | 已迁移 |
| 维修详情计划时间 | `u-datetime-picker` | 分钟；计划时间允许未来，结束晚于开始 | 原 update payload 字段不变 | `AppDateTimePicker` | 已迁移 |
| 维修执行/验收 | `u-datetime-picker` | 分钟；实际时间禁未来，结束晚于开始 | 原执行/验收 payload 不变 | `AppDateTimePicker` | 已迁移 |
| 维修派工 | 原生 `picker mode="date/time"` | 独立日期/时间；计划允许未来 | 公共组合后仍提交 `scheduleStartDate` 毫秒 | `AppDateTimePicker` + `combineDateAndTime` | 已迁移 |
| 维修完成 | `uni-datetime-picker` | 秒；完成时间禁未来 | 原完成时间字符串/接口字段不变 | `AppDateTimePicker` | 已迁移 |
| 快速维修 | `uni-datetime-picker` | 秒；完成时间禁未来 | 原完成时间字符串/接口字段不变 | `AppDateTimePicker` | 已迁移 |
| 停机记录拆分 | 两个 `uni-datetime-picker` | 秒；拆分点严格位于原区间且递增 | 原拆分 payload 和顺序校验不变 | `AppDateTimePicker` | 已迁移 |

### 已删除的重复实现

- `components/app-date-picker/`
- `components/custom-date-single-picker/`
- `components/custom-date-range-picker/`
- `pages/energy/components/EnergyPeriodPicker.vue`
- `pages/energy/components/EnergyRunningReportRangePanel.vue`
- `pages/stat-analysis/components/stat-date-span-popup.vue`
- `pages/inspection-task/components/inspection-task-time-range-popup.vue`
- `utils/date-picker.js`
- `utils/energy-date-picker.js`

## 非日期普通选择器排除项

以下选择器不属于本次日期统一范围，继续保留原交互和数据协议：

| 类型 | 代表实现/页面 | 排除原因 |
| --- | --- | --- |
| 生产组织、产线、设备树 | `custom-scope-picker`、能源/生产/驾驶舱范围入口 | 普通树形或列表选择，不生成日期值 |
| 组织人员 | `org-account-picker`、维修人/负责人选择 | 人员 ID 与名称选择 |
| 状态、来源、专业、原因 | 业务 `u-picker` / selector popup | 枚举选择，继续使用普通 picker |
| 模板、工单、隐患、设备 | 各业务 selector / 跳转选择页 | 返回业务实体 ID，不是日期输入 |
| 班次、粒度等业务枚举 | 普通 `u-picker` | 粒度若不携带日期滚轮则保持枚举选择 |

## 静态完成条件

- 业务页面日期输入只显式导入 `components/common/date-picker`。
- 业务页面无日期类 `u-datetime-picker`、`uni-datetime-picker`、原生 `picker mode="date/time"` 或手写日期 `picker-view`。
- 业务页面无年月日时分秒滚轮列、`defaultIndex` 和日期字符串解析实现。
- 旧组件和旧工具零引用并删除；中英文新增 key 对齐。
- 最终 `CI=true npm run build:h5` 通过；页面效果与 Android 新/旧机由实机矩阵验收。
