<template>
  <view class="demo-page">
    <!-- 示例1: 基本用法 -->
    <view class="demo-section">
      <text class="section-title">1. 基本用法</text>
      <view class="nav-preview">
        <custom-nav-bar title="默认导航栏" />
      </view>
    </view>

    <!-- 示例2: 隐藏返回按钮 -->
    <view class="demo-section">
      <text class="section-title">2. 隐藏返回按钮</text>
      <view class="nav-preview">
        <custom-nav-bar title="无返回按钮" :show-back="false" />
      </view>
    </view>

    <!-- 示例3: 带返回文字 -->
    <view class="demo-section">
      <text class="section-title">3. 带返回文字</text>
      <view class="nav-preview">
        <custom-nav-bar title="返回上一页" back-text="返回" />
      </view>
    </view>

    <!-- 示例4: 深色背景 -->
    <view class="demo-section">
      <text class="section-title">4. 深色背景</text>
      <view class="nav-preview dark-bg">
        <custom-nav-bar title="深色导航栏" bg-color="rgba(0, 111, 255, 0.9)" tint-color="#ffffff" back-text="返回" />
      </view>
    </view>

    <!-- 示例5: 无模糊效果 -->
    <view class="demo-section">
      <text class="section-title">5. 无模糊效果</text>
      <view class="nav-preview">
        <custom-nav-bar title="无模糊背景" :blur="false" bg-color="#f5f5f5" />
      </view>
    </view>

    <!-- 示例6: 自定义左侧内容 -->
    <view class="demo-section">
      <text class="section-title">6. 自定义左侧内容</text>
      <view class="nav-preview">
        <custom-nav-bar title="自定义左侧" :custom-left="true" :show-back="false">
          <template #left>
            <view class="custom-left">
              <uni-icons type="bars" size="22" color="#333" />
              <text class="custom-left-text">菜单</text>
            </view>
          </template>
        </custom-nav-bar>
      </view>
    </view>

    <!-- 示例7: 自定义中间内容 -->
    <view class="demo-section">
      <text class="section-title">7. 自定义中间内容</text>
      <view class="nav-preview">
        <custom-nav-bar :show-back="false">
          <template #center>
            <view class="custom-center">
              <text class="custom-title">自定义标题</text>
              <text class="custom-subtitle">副标题</text>
            </view>
          </template>
        </custom-nav-bar>
      </view>
    </view>

    <!-- 示例8: 自定义右侧内容 -->
    <view class="demo-section">
      <text class="section-title">8. 自定义右侧内容</text>
      <view class="nav-preview">
        <custom-nav-bar title="带右侧按钮">
          <template #right>
            <view class="custom-right">
              <uni-icons type="plus" size="24" color="#006FFF" />
            </view>
          </template>
        </custom-nav-bar>
      </view>
    </view>

    <!-- 示例9: 完整自定义 -->
    <view class="demo-section">
      <text class="section-title">9. 完整自定义</text>
      <view class="nav-preview gradient-bg">
        <custom-nav-bar bg-color="transparent" tint-color="#ffffff" :blur="false" :custom-left="true"
          :show-back="false">
          <template #left>
            <view class="custom-left-white">
              <uni-icons type="back" size="22" color="#fff" />
              <text class="custom-left-text-white">返回</text>
            </view>
          </template>
          <template #center>
            <text class="white-title">渐变导航栏</text>
          </template>
          <template #right>
            <view class="custom-right">
              <uni-icons type="more-filled" size="24" color="#fff" />
            </view>
          </template>
        </custom-nav-bar>
      </view>
    </view>

    <!-- 示例10: 监听返回事件 -->
    <view class="demo-section">
      <text class="section-title">10. 监听返回事件</text>
      <view class="nav-preview">
        <custom-nav-bar title="点击返回测试" back-text="返回" @back="onBack" />
      </view>
      <text class="hint-text">点击返回按钮触发自定义事件</text>
    </view>

    <view class="demo-section">
      <text class="section-title">属性说明</text>
      <view class="props-table">
        <view class="props-row props-header">
          <text class="props-cell">属性名</text>
          <text class="props-cell">类型</text>
          <text class="props-cell">默认值</text>
          <text class="props-cell">说明</text>
        </view>
        <view class="props-row">
          <text class="props-cell">title</text>
          <text class="props-cell">String</text>
          <text class="props-cell">'标题'</text>
          <text class="props-cell">导航栏标题</text>
        </view>
        <view class="props-row">
          <text class="props-cell">showBack</text>
          <text class="props-cell">Boolean</text>
          <text class="props-cell">true</text>
          <text class="props-cell">是否显示返回按钮</text>
        </view>
        <view class="props-row">
          <text class="props-cell">backText</text>
          <text class="props-cell">String</text>
          <text class="props-cell">''</text>
          <text class="props-cell">返回按钮文字</text>
        </view>
        <view class="props-row">
          <text class="props-cell">tintColor</text>
          <text class="props-cell">String</text>
          <text class="props-cell">'#1a1a1a'</text>
          <text class="props-cell">文字颜色</text>
        </view>
        <view class="props-row">
          <text class="props-cell">bgColor</text>
          <text class="props-cell">String</text>
          <text class="props-cell">'rgba(255, 255, 255, 0.8)'</text>
          <text class="props-cell">背景颜色</text>
        </view>
        <view class="props-row">
          <text class="props-cell">blur</text>
          <text class="props-cell">Boolean</text>
          <text class="props-cell">true</text>
          <text class="props-cell">是否开启模糊效果</text>
        </view>
        <view class="props-row">
          <text class="props-cell">customLeft</text>
          <text class="props-cell">Boolean</text>
          <text class="props-cell">false</text>
          <text class="props-cell">是否使用自定义左侧内容</text>
        </view>
      </view>
    </view>

    <view class="demo-section">
      <text class="section-title">事件说明</text>
      <view class="props-table">
        <view class="props-row props-header">
          <text class="props-cell">事件名</text>
          <text class="props-cell">参数</text>
          <text class="props-cell-desc">说明</text>
        </view>
        <view class="props-row">
          <text class="props-cell">back</text>
          <text class="props-cell">-</text>
          <text class="props-cell-desc">点击返回按钮时触发，可通过此事件自定义返回逻辑</text>
        </view>
      </view>
    </view>

    <view class="demo-section">
      <text class="section-title">插槽说明</text>
      <view class="props-table">
        <view class="props-row props-header">
          <text class="props-cell">插槽名</text>
          <text class="props-cell-desc">说明</text>
        </view>
        <view class="props-row">
          <text class="props-cell">left</text>
          <text class="props-cell-desc">自定义左侧内容，使用时需设置 customLeft 为 true</text>
        </view>
        <view class="props-row">
          <text class="props-cell">center</text>
          <text class="props-cell-desc">自定义中间标题区域内容</text>
        </view>
        <view class="props-row">
          <text class="props-cell">right</text>
          <text class="props-cell-desc">自定义右侧内容</text>
        </view>
      </view>
    </view>

    <view class="page-bottom-space"></view>
  </view>
</template>

<script setup>

/**
 * custom-nav-bar 组件演示页面
 * 展示导航栏组件的各种使用方式
 */

const onBack = () => {
  showNoticeModal({
    title: '自定义返回事件触发',
    icon: 'none',
    duration: 1500
  });
};
</script>

<style lang="scss" scoped>
.demo-page {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 0 24rpx;
}

.demo-section {
  padding: 32rpx 0;
  border-bottom: 1rpx solid #e8e8e8;
}

.section-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #333;
  margin-bottom: 24rpx;
  display: block;
}

.nav-preview {
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
  border: 1rpx solid #e8e8e8;
}

.dark-bg {
  background: linear-gradient(135deg, #006FFF 0%, #0055cc 100%);
}

.gradient-bg {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.hint-text {
  font-size: 24rpx;
  color: #999;
  margin-top: 16rpx;
  display: block;
}

.custom-left {
  display: flex;
  align-items: center;
  padding-left: 16rpx;
}

.custom-left-text {
  font-size: 28rpx;
  color: #333;
  margin-left: 8rpx;
}

.custom-left-white {
  display: flex;
  align-items: center;
  padding-left: 16rpx;
}

.custom-left-text-white {
  font-size: 28rpx;
  color: #fff;
  margin-left: 8rpx;
}

.custom-center {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.custom-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #333;
}

.custom-subtitle {
  font-size: 22rpx;
  color: #999;
  margin-top: 4rpx;
}

.custom-right {
  display: flex;
  align-items: center;
  padding-right: 16rpx;
}

.white-title {
  font-size: 32rpx;
  font-weight: 700;
  color: #fff;
}

.props-table {
  background: #fff;
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid #e8e8e8;
}

.props-row {
  display: flex;
  border-bottom: 1rpx solid #e8e8e8;

  &:last-child {
    border-bottom: none;
  }
}

.props-header {
  background: #f5f7fa;

  .props-cell,
  .props-cell-desc {
    font-weight: 700;
    color: #333;
  }
}

.props-cell {
  flex: 1;
  padding: 20rpx 16rpx;
  font-size: 26rpx;
  color: #666;
  border-right: 1rpx solid #e8e8e8;

  &:last-child {
    border-right: none;
  }
}

.props-cell-desc {
  flex: 2;
  padding: 20rpx 16rpx;
  font-size: 26rpx;
  color: #666;
}

.page-bottom-space {
  height: calc(40rpx + env(safe-area-inset-bottom));
}
</style>
