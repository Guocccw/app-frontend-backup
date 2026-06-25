# CustomDateRangePicker 日期范围选择器

底部弹出的**起止日期**选择：快捷近 7/30/90 天、本月、本年，或自定义开始/结束日期。

## 适用场景

- 报表、历史记录按时间段查询
- 需要明确 `start` / `end` 两个 `YYYY-MM-DD` 的业务

## 注册方式

easycom 自动注册：

```vue
<custom-date-range-picker
  v-model:show="showRangePicker"
  :start="rangeStart"
  :end="rangeEnd"
  @confirm="onRangeConfirm"
/>
```

## 基本用法

```vue
<script setup>
const onRangeConfirm = ({ start, end }) => {
  rangeStart.value = start;
  rangeEnd.value = end;
  reloadList();
};
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| show | 是否显示，支持 `v-model:show` | `Boolean` | `false` |
| title | 标题 | `String` | `'日期范围'` |
| start | 开始日期 `YYYY-MM-DD` | `String` | `''` |
| end | 结束日期 `YYYY-MM-DD` | `String` | `''` |
| minDate | 可选最小日期 | `String` | `'2020-01-01'` |
| maxDate | 可选最大日期 | `String` | `'2030-12-31'` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:show | 显示状态变更 | `boolean` |
| confirm | 点击确定 | `{ start, end }` |

## 快捷选项

| key | 说明 |
|-----|------|
| 7d | 近 7 天 |
| 30d | 近 30 天 |
| 90d | 近 90 天 |
| month | 本月 1 日至今 |
| year | 本年 1 月 1 日至今 |
| custom | 手动选开始/结束 |

## 注意事项

1. 开始日期晚于结束日期时 Toast 提示，不触发 `confirm`
2. 面板内文案部分硬编码中文，`title` 建议 i18n
3. 打开弹层时用当前 `start`/`end` 同步内部待选状态

## 参考实现

- `pages/production/shift-handover-history.vue`
