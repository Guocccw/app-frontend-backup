<template>
  <view class='tab-page'>
    <text class='title'>我的页（Demo）</text>
    <up-button @tap="logout">退出登录</up-button>
  </view>
</template>

<script setup>
const logout = () => {
  uni.$API.login.logout().then(res => {
    if (res.status === 'success') {
      uni.reLaunch({
        url: '/pages/index/index',
      });
    }
  });
};
</script>

<style lang='scss' scoped>
.tab-page {
  min-height: 100vh;
  background: $appBgColor;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.title {
  color: $textColor;
  font-size: 32rpx;
}
</style>
