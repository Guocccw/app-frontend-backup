<template>
  <!-- H5 开发态 mock 顶栏：示意状态栏与灵动岛，便于对齐真机布局；仅装饰，不拦截点击 -->
  <view class="dev-status-bar-mock">
    <text class="dev-status-bar-time">9:41</text>
    <view class="dev-dynamic-island"></view>
    <view class="dev-status-bar-indicators">
      <view class="dev-signal-bars">
        <view v-for="i in 4" :key="i" class="dev-signal-bar" :style="{ height: 4 + i * 2 + 'px' }"></view>
      </view>
      <view class="dev-battery">
        <view class="dev-battery-body">
          <view class="dev-battery-level"></view>
        </view>
        <view class="dev-battery-cap"></view>
      </view>
    </view>
  </view>
</template>

<script setup>
// 无 props：开发示意 UI 固定样式，由父级 status-bar-slot 提供高度与定位上下文
</script>

<style lang="scss" scoped>
.dev-status-bar-mock {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding: 0 24px 8px;
  box-sizing: border-box;
  pointer-events: none;
}

.dev-status-bar-time {
  min-width: 48px;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  color: #1a1a1a;
}

.dev-dynamic-island {
  position: absolute;
  top: 10px;
  left: 50%;
  width: 120px;
  height: 32px;
  background: #000;
  border-radius: 18px;
  transform: translateX(-50%);
}

.dev-status-bar-indicators {
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  min-width: 48px;
  gap: 6px;
}

.dev-signal-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 12px;
}

.dev-signal-bar {
  width: 3px;
  background: #1a1a1a;
  border-radius: 1px;
}

.dev-battery {
  display: flex;
  align-items: center;
}

.dev-battery-body {
  width: 22px;
  height: 11px;
  padding: 1px;
  border: 1.5px solid #1a1a1a;
  border-radius: 3px;
  box-sizing: border-box;
}

.dev-battery-level {
  width: 100%;
  height: 100%;
  background: #1a1a1a;
  border-radius: 1px;
}

.dev-battery-cap {
  width: 2px;
  height: 5px;
  margin-left: 1px;
  background: #1a1a1a;
  border-radius: 0 1px 1px 0;
}
</style>
