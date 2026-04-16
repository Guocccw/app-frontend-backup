<template>
  <view class="page-container">
    <!-- 自定义导航栏 -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="nav-content">
        <view class="nav-left" @click="goBack">
          <up-icon name="arrow-left" color="#333" size="20"></up-icon>
        </view>
        <view class="nav-title">{{ $t('system.changePassword') }}</view>
        <view class="nav-right"></view>
      </view>
    </view>

    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-info">
        <image class="avatar" src="/static/image/mine/default-avatar.png" mode="aspectFill"></image>
        <view class="user-text">
          <text class="label">{{ $t('system.changePasswordCurrentUser') }}</text>
          <text class="name">{{ userName }}</text>
        </view>
      </view>
      <view class="logout-btn" @click="handleLogout">
        {{ $t('system.changePasswordLogout') }}
      </view>
    </view>

    <!-- 表单区域 -->
    <view class="form-section">
      <view class="form-item">
        <text class="form-label">{{ $t('system.changePasswordOldPassword') }}</text>
        <view class="input-wrapper">
          <up-input class="form-input" :type="showOldPassword ? 'text' : 'password'"
            :placeholder="$t('system.changePasswordPleaseEnterOldPassword')" v-model="form.oldPassword"
            :customStyle="customInputStyle" :passwordVisibilityToggle="false" />
          <view class="eye-icon" @click="showOldPassword = !showOldPassword">
            <up-icon :name="showOldPassword ? 'eye' : 'eye-off'" color="#999" size="20"></up-icon>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">{{ $t('system.changePasswordNewPassword') }}</text>
        <view class="input-wrapper">
          <up-input class="form-input" :type="showNewPassword ? 'text' : 'password'"
            :placeholder="$t('system.changePasswordPleaseEnterNewPassword')" v-model="form.newPassword"
            :customStyle="customInputStyle" :passwordVisibilityToggle="false" />
          <view class="eye-icon" @click="showNewPassword = !showNewPassword">
            <up-icon :name="showNewPassword ? 'eye' : 'eye-off'" color="#999" size="20"></up-icon>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">{{ $t('system.changePasswordConfirmPassword') }}</text>
        <view class="input-wrapper">
          <up-input class="form-input" :type="showConfirmPassword ? 'text' : 'password'"
            :placeholder="$t('system.changePasswordPleaseConfirmNewPassword')" v-model="form.confirmPassword"
            :customStyle="customInputStyle" :passwordVisibilityToggle="false" />
          <view class="eye-icon" @click="showConfirmPassword = !showConfirmPassword">
            <up-icon :name="showConfirmPassword ? 'eye' : 'eye-off'" color="#999" size="20"></up-icon>
          </view>
        </view>
      </view>
    </view>

    <!-- 保存按钮 -->
    <view class="btn-section">
      <up-button class="save-btn" :text="$t('system.changePasswordSave')" color="#006FFF" @tap="handleSave">
      </up-button>
    </view>

    <u-toast ref="uToastRef" />
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { userInfoStore } from '@/stores/user';
import { $t } from '@/locale';
import { modifyPassword, canModifyPassword } from '@/api/modules/login.js';

const userStore = userInfoStore();

// 状态栏高度
const statusBarHeight = ref(0);

// 用户名
const userName = computed(() => userStore.userInfo?.personName || '未知用户');

// 表单数据
const form = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 密码显示状态
const showOldPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// Toast 引用
const uToastRef = ref(null);

// 自定义输入框样式
const customInputStyle = ref({
  width: '100%',
  height: '88rpx',
  background: '#F5F7FA',
  border: 'none',
  borderRadius: '8rpx'
});

// 显示提示
const showToast = (msg, type = 'default') => {
  uToastRef.value.show({
    message: msg,
    type: type,
    duration: 2000
  });
};

// 返回上一页
const goBack = () => {
  uni.navigateBack();
};

// 注销登录
const handleLogout = () => {
  uni.showModal({
    title: $t('system.message'),
    content: $t('system.changePasswordLogoutConfirm'),
    confirmText: $t('common.confirm'),
    cancelText: $t('common.cancel'),
    success: (res) => {
      if (res.confirm) {
        // 清除用户状态
        userStore.setToken(null);
        userStore.setUserInfo({});
        userStore.setMenuPermissions([]);

        // 跳转登录页
        uni.reLaunch({
          url: '/pages/login/login'
        });
      }
    }
  });
};

// 表单验证
const validateForm = () => {
  if (!form.oldPassword) {
    showToast($t('system.changePasswordPleaseEnterOldPassword'), 'error');
    return false;
  }
  if (!form.newPassword) {
    showToast($t('system.changePasswordPleaseEnterNewPassword'), 'error');
    return false;
  }
  if (form.newPassword.length < 6) {
    showToast($t('system.changePasswordMinLength'), 'error');
    return false;
  }
  if (!form.confirmPassword) {
    showToast($t('system.changePasswordPleaseConfirmNewPassword'), 'error');
    return false;
  }
  if (form.newPassword !== form.confirmPassword) {
    showToast($t('system.changePasswordMismatch'), 'error');
    return false;
  }
  return true;
};

// 保存密码
const handleSave = async () => {
  if (!validateForm()) return;

  uni.showLoading({
    mask: true,
    title: $t('common.loading')
  });

  try {
    // 检查是否允许修改密码
    const canModifyRes = await canModifyPassword();
    if (!canModifyRes?.data) {
      uni.hideLoading();
      showToast($t('system.changePasswordCannotModify'), 'error');
      return;
    }

    // 调用修改密码接口
    await modifyPassword({
      oldPassword: form.oldPassword,
      newPassword: form.newPassword
    });

    uni.hideLoading();
    showToast($t('system.changePasswordSuccess'), 'success');

    // 清除用户状态
    userStore.setToken(null);
    userStore.setUserInfo({});
    userStore.setMenuPermissions([]);

    // 延迟跳转登录页
    setTimeout(() => {
      uni.reLaunch({
        url: '/pages/login/login'
      });
    }, 1500);
  } catch (error) {
    uni.hideLoading();
    const errMsg = error?.errors?.[0]?.errmsg || error?.message || $t('system.changePasswordFailed');
    showToast(errMsg, 'error');
  }
};

// 初始化
const init = () => {
  // 获取状态栏高度
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 20;
};

init();
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #F4F5F7;
  font-family: "PingFang SC", sans-serif;
}

/* 导航栏 */
.nav-bar {
  background-color: #FFFFFF;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 32rpx;
}

.nav-left {
  width: 60rpx;
  display: flex;
  align-items: center;
}

.nav-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.nav-right {
  width: 60rpx;
}

/* 用户信息卡片 */
.user-card {
  margin: 24rpx;
  padding: 32rpx;
  background-color: #FFFFFF;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.avatar {
  width: 80rpx;
  height: 80rpx;
  border-radius: 50%;
  border: 2rpx solid rgba(0, 111, 255, 0.2);
}

.user-text {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.label {
  font-size: 24rpx;
  color: #999999;
}

.name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
}

.logout-btn {
  padding: 16rpx 32rpx;
  background: linear-gradient(135deg, #FF6B6B 0%, #FF4757 100%);
  border-radius: 32rpx;
  font-size: 26rpx;
  color: #FFFFFF;
}

/* 表单区域 */
.form-section {
  margin: 24rpx;
  padding: 32rpx;
  background-color: #FFFFFF;
  border-radius: 16rpx;
}

.form-item {
  margin-bottom: 32rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333333;
  margin-bottom: 16rpx;
  font-weight: 500;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.form-input {
  flex: 1;
}

.eye-icon {
  position: absolute;
  right: 24rpx;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  padding: 10rpx;
}

/* 按钮区域 */
.btn-section {
  margin: 48rpx 24rpx;
}

.save-btn {
  height: 88rpx;
  border-radius: 44rpx;
  font-size: 32rpx;
  font-weight: 600;
}
</style>
