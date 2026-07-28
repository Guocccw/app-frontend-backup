# CustomVoiceInputPopup 语音录入弹窗

底部弹出的语音录入面板：文字描述、点击录音、试听播放、重录与确认。

## 适用场景

- 隐患/报修/点检等需要「文字 + 录音」补充说明的表单
- 需要统一录音交互（点击开始/结束、最长时长、播放预览）的业务页
- 替代各业务页内联长按录音或自建弹窗

## 注册方式

easycom 自动注册，模板直接使用：

```vue
<custom-voice-input-popup
  :show="voiceVisible"
  :initial-text="form.description"
  @close="voiceVisible = false"
  @confirm="onVoiceConfirm"
/>
```

## 基本用法

```vue
<template>
  <custom-voice-input-popup
    :show="voiceVisible"
    :title="$t('ehs.hiddenDanger.voicePopupTitle')"
    :initial-text="description"
    :max-record-sec="60"
    @close="voiceVisible = false"
    @confirm="onVoiceConfirm"
  />
</template>

<script setup>
import { ref } from 'vue';

const voiceVisible = ref(false);
const description = ref('');

function onVoiceConfirm({ text, audioItem }) {
  description.value = text;
  // audioItem: { url, filePath, duration, durationSec, fileName, blob, file, attachment }
  voiceVisible.value = false;
}
</script>
```

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| show | 是否显示 | `Boolean` | `false` |
| title | 弹窗标题，空则用 `common.voiceInput.title` | `String` | `''` |
| textLabel | 文字区标题 | `String` | `''` |
| textPlaceholder | 文字输入占位 | `String` | `''` |
| initialText | 打开时初始文字 | `String` | `''` |
| maxTextLength | 文字最大长度 | `Number` | `500` |
| maxRecordSec | 最长录音秒数；`0` 表示不限制（App/小程序受平台约 10 分钟上限） | `Number` | `60` |
| showTextSection | 是否显示文字描述区 | `Boolean` | `true` |
| closeOnClickOverlay | 点击遮罩是否关闭 | `Boolean` | `false` |

## Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| close | 关闭弹窗 | — |
| update:show | 显示状态变更 | `boolean` |
| confirm | 点击确定 | `{ text: string, audioItem: object \| null }` |

`audioItem` 结构由 `@/utils/voice-input-recorder.js` 的 `buildLocalAudioItem` 生成，可直接用于业务附件上传逻辑。

## 注意事项

- 录音能力封装在 `@/utils/voice-input-recorder.js`，支持 App/小程序 `getRecorderManager` 与 H5 `MediaRecorder`。
- 文案默认走 `common.voiceInput.*`；业务专属标题可通过 `title` prop 覆盖。
- 关闭弹窗会停止录音与播放，未点「确定」的草稿不会回传。
- 录音进行中点击「确认」会拦截并提示先「点击取消录音」，不会关闭弹窗或提交。

## 参考实现

- `pages/hidden-danger-manage/components/add-hidden-danger-popups.vue`
- `pages/inspection-task/inspection-task-detail.vue`
- `pages/repair/components/repair-pending-exec-audit-popups.vue`
