# CustomDateSinglePicker 单日期选择器

底部弹出的**单点时间**选择：支持按年 / 按月 / 按日粒度切换，滚轮选具体日期，确认后回传标准日期与时间戳。

## 适用场景

- 列表按年/月/日筛选（如设备报警统计）
- 只需选一个时间点而非区间的业务

## 注册方式

easycom 自动注册；部分页面显式 import 亦可：

```js
import CustomDateSinglePicker from '@/components/custom-date-single-picker/custom-date-single-picker.vue';
```

## 基本用法

```vue
<template>
  <custom-date-single-picker
    v-model:show="showDatePicker"
    :title="$t('device.selectDate')"
    type="month"
    :date="currentDate"
    @confirm="onDateConfirm"
  />
</template>

<script setup>
const onDateConfirm = ({ type, date, timestamp, text }) => {
  // type: 'year' | 'month' | 'day'
  // date: 'YYYY-MM-DD' 规范化字符串
  // timestamp: 当日 00:00 时间戳
  // text: 展示用文案，如 '2024-03'、'2024年'
};
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| show | 是否显示，支持 `v-model:show` | `Boolean` | `false` |
| title | 标题 | `String` | `'选择日期'` |
| type | 初始粒度：`year` / `month` / `day` | `String` | `'month'` |
| date | 当前日期 `YYYY-MM-DD` | `String` | `''` |
| minDate | 可选最小日期 | `String` | `'2020-01-01'` |
| maxDate | 可选最大日期 | `String` | `'2030-12-31'` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| update:show | 显示状态变更 | `boolean` |
| confirm | 点击确定 | `{ type, date, timestamp, text }` |

## 交互说明

1. 顶部快捷切换：按年 / 按月 / 按日
2. 点击日期行打开 `u-picker` 三列（年/月/日，按粒度截取）
3. 超出 `minDate`～`maxDate` 时 Toast 提示并阻止确认

## 注意事项

1. 面板内「取消」「确定」及快捷标签目前为硬编码中文，业务侧 `title` 应 i18n
2. 接口若需要时间戳区间，页面需按 `type` 将 `date` 换算为起止时间

## 参考实现

- `pages/device-alarm/device-alarm.vue`
- `pages/device-alarm/device-status-detail.vue`
