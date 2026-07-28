<template>
  <view class="login" :class="screenClass" :style="loginStyle">
    <image class="login-decor-vector" src="/static/image/login/vector.png" mode="aspectFit"></image>
    <view class="login-panel" :style="loginPanelStyle">
      <view class="login-hero">
        <view class="ai-icon-container">
          <image class="ai-icon" src="/static/image/login/ai-icon.png" mode="aspectFit"></image>
        </view>
        <view class="logo-text">
          <view class="welcome">{{ $t('system.loginWelcome') }}</view>
          <view class="platname">{{ $t('system.loginPlatname') }}</view>
        </view>
      </view>
      <view class="form-wrap">
        <view class="input-wrap select-wrap">
          <view class="select-preffix-icon">
            <image class="preffix-icon" src="/static/image/login/select-prefix-icon.png" mode="aspectFit"></image>
          </view>
          <up-picker-data :key="servicePickerKey" class="service-picker" v-model="loginForm.serviceConfig"
            :options="serviceConfigList" valueKey="id" labelKey="name" />
          <view class="select-suffix-icon">
            <image class="suffix-icon" src="/static/image/login/select-suffix-icon.png"></image>
          </view>
        </view>
        <view class="input-wrap">
          <up-input class="flex1" :placeholder="$t('system.loginPleaseEnterAccount')" prefixIcon="account"
            v-model="loginForm.loginName" :customStyle="customInputStyle" />
        </view>
        <view class="input-wrap">
          <up-input class="flex1" :type="isShowPassword ? 'text' : 'password'"
            :placeholder="$t('system.loginPleaseEnterPassword')" prefixIcon="lock" v-model="loginForm.passWord"
            :customStyle="customInputStyle" />
        </view>
        <up-checkbox class="checkbox" activeColor="#006FFF" :label="$t('system.loginRememberUserAndPassword')"
          labelColor="#888888" labelSize="28rpx" name="remember" usedAlone v-model:checked="isRemember">
        </up-checkbox>
        <up-button class="login-btn" :text="$t('system.loginLogin')"
          color="linear-gradient(to right, #29c8ffb3, #1562ffb3)" @tap="handleLogin">
        </up-button>
        <view class="toolbar">
          <text class="config-btn" @click="goToServerConfig">{{ $t('system.loginServerConfig') }}</text>
          <u-select class="lang-select" v-model:current="languageId" :label="languageLabel" iconColor="#666"
            :options="languageList" keyName="value" labelName="label" @select="handleSelectLanguage"></u-select>
        </view>
        <u-toast ref="uToastRef" />
      </view>
    </view>

    <!-- 租户选择弹框 -->
    <up-popup :show="showTenantDialog" @update:show="showTenantDialog = $event" mode="center" round="10"
      :closeable="false">
      <view class="tenant-dialog">
        <view class="dialog-title">{{ $t('system.loginSelectTenant') }}</view>
        <u-picker-data :options="tenants" labelKey="name" valueKey="index" v-model="selectedTenantValue" />
        <u-button type="primary" class="dialog-buttons" @click="handleTenantConfirm">{{ $t('common.confirm')
        }}</u-button>
      </view>
    </up-popup>

    <custom-global-modal />
  </view>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user';
import { useConfigStore } from '@/stores/config';
import { $t, applyLanguageId, getStoredLanguageId } from '@/locale';
import { showConfirmModal } from '@/utils/modal.js';
import { hasValidSession } from '@/router/permission.js';
import { mergeWithFixedProductionConfig } from '@/utils/server-config';

const userStore = userInfoStore();
const configStore = useConfigStore();
const { t } = useI18n();

// 服务器配置缓存 KEY
const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';
const SELECTED_SERVICE_ITEM_KEY = 'login_selected_service_config_item';
const ACCOUNT_KEY = 'account_key';
const PASSWORD_KEY = 'pwd_key';

// 登录表单
const loginForm = reactive({
  serviceConfig: '',
  loginName: '',
  passWord: '',
});

const serviceConfigList = ref([]);
const isShowPassword = ref(false);
const isRemember = ref(false);
const uToastRef = ref(null);
const screenClass = ref('');
const screenInfo = reactive({
  width: 0,
  height: 0,
});

// 租户选择相关
const showTenantDialog = ref(false);
const tenants = ref([]);
const selectedTenantValue = ref(0);

// 服务选择器 key
const servicePickerKey = computed(() =>
  serviceConfigList.value.length
    ? serviceConfigList.value.map(item => String(item.id)).join(',')
    : 'empty',
);

// 语言选择
const languageId = ref(getStoredLanguageId());
const languageList = computed(() => [
  { value: 'zh_CN', label: t('system.localeZhCn') },
  { value: 'en_US', label: t('system.localeEnUs') },
]);
const languageLabel = computed(() => languageList.value.find(item => item.value === languageId.value)?.label || '');

// 自定义 input 样式
const customInputStyle = ref({
  width: '100%',
  height: '100%',
  background: 'transparent',
  border: 'none',
  borderRadius: '8rpx',
});

// 显示提示
const showToast = (msg, type) => {
  uToastRef.value.show({
    message: msg,
    type: type || 'default',
    duration: 2000,
  });
};

const updateScreenClass = () => {
  const info = uni.getSystemInfoSync();
  const width = info.windowWidth || info.screenWidth || 0;
  const height = info.windowHeight || info.screenHeight || 0;
  screenInfo.width = width;
  screenInfo.height = height;
  screenClass.value = width <= 360 || height <= 620 ? 'login--tiny' : width <= 430 || height <= 760 ? 'login--compact' : '';
};

const loginStyle = computed(() => screenInfo.height ? {
  minHeight: `${screenInfo.height}px`,
} : {});

const loginPanelStyle = computed(() => {
  if (!screenInfo.height || screenClass.value) return {};
  return {
    minHeight: `${Math.max(screenInfo.height - 100, 480)}px`,
  };
});

// 从缓存加载服务器配置列表
const loadServiceConfigListFromCache = () => {
  try {
    const raw = uni.getStorageSync(SERVICE_CONFIG_LIST_KEY);
    if (!raw) {
      serviceConfigList.value = mergeWithFixedProductionConfig([]);
      return;
    }
    const list = typeof raw === 'string' ? JSON.parse(raw) : raw;
    serviceConfigList.value = mergeWithFixedProductionConfig(Array.isArray(list) ? list : []);
  } catch (e) {
    console.log(e);
    serviceConfigList.value = mergeWithFixedProductionConfig([]);
  }
};

/** 将当前选中的服务器配置同步到 configStore，确保请求层能拿到 baseUrl */
const syncSelectedServiceToConfigStore = () => {
  const list = serviceConfigList.value;
  const id = loginForm.serviceConfig;
  if (!id || !list.length) return;
  const item = list.find(x => String(x.id) === String(id));
  if (item?.serverIp && item?.serverPort) {
    configStore.updateServerConfig(item.serverIp, item.serverPort);
    console.log('[Login] 已同步服务器配置到 configStore:', `${item.serverIp}:${item.serverPort}`);
  } else if (item?.ip) {
    configStore.updateBaseUrl(item.ip);
    console.log('[Login] 已同步服务器地址到 configStore:', item.ip);
  }
};

// 初始化选中的服务器配置
const applyServiceSelectionFromCache = () => {
  const list = serviceConfigList.value;
  if (!list.length) {
    loginForm.serviceConfig = '';
    return;
  }
  try {
    const raw = uni.getStorageSync(SELECTED_SERVICE_ITEM_KEY);
    if (raw) {
      const saved = typeof raw === 'string' ? JSON.parse(raw) : raw;
      const match = list.find(x => String(x.id) === String(saved?.id));
      if (match) {
        loginForm.serviceConfig = match.id;
        persistSelectedServiceConfigItem();
        syncSelectedServiceToConfigStore();
        return;
      }
    }
  } catch (e) {
    console.log(e);
  }
  loginForm.serviceConfig = list[0].id;
  // 同步到 configStore
  syncSelectedServiceToConfigStore();
};

// 持久化选中的服务器配置
const persistSelectedServiceConfigItem = () => {
  const list = serviceConfigList.value;
  const id = loginForm.serviceConfig;
  if (!id) return;
  const item = list.find(x => String(x.id) === String(id));
  if (!item) return;
  try {
    uni.setStorageSync(SELECTED_SERVICE_ITEM_KEY, JSON.stringify(item));
  } catch (e) {
    console.log(e);
  }
};

watch(() => loginForm.serviceConfig, () => {
  persistSelectedServiceConfigItem();
  syncSelectedServiceToConfigStore();
});

// 切换语言
const handleSelectLanguage = item => {
  if (!item?.value) return;
  applyLanguageId(item.value);
};

// 跳转到服务器配置页面
const goToServerConfig = () => {
  uni.navigateTo({
    url: '/pages/login/server-config',
  });
};

// 保存/清除记住的账号密码
const persistRememberedCredentials = () => {
  try {
    if (isRemember.value) {
      uni.setStorageSync(ACCOUNT_KEY, loginForm.loginName);
      uni.setStorageSync(PASSWORD_KEY, loginForm.passWord);
    } else {
      uni.removeStorageSync(ACCOUNT_KEY);
      uni.removeStorageSync(PASSWORD_KEY);
    }
  } catch (e) {
    console.log(e);
  }
};

watch(isRemember, checked => {
  if (!checked) {
    try {
      uni.removeStorageSync(ACCOUNT_KEY);
      uni.removeStorageSync(PASSWORD_KEY);
    } catch (e) {
      console.log(e);
    }
  }
});

// 登录接口调用
const doLogin = (accountName, force = false) => {
  uni.$API.login
    .login({
      force: force,
      accountName: accountName,
      password: loginForm.passWord,
    })
    .then(res => {
      console.log('登录成功:', res.data);
      userStore.setToken(res.data.token);
      userStore.setUserInfo(res.data);
      persistRememberedCredentials();
      uni.hideLoading();
      uni.reLaunch({
        url: '/pages/home/home',
      });
    })
    .catch(err => {
      const firstErr = err?.errors?.[0];
      // 强制登录处理
      if (firstErr?.errcode === 'sys_errormsg_common_20013') {
        uni.hideLoading();
        showConfirmModal({
          title: t('common.tip'),
          // 该错误的后端 errmsg 可能是英文固定句，前端按当前语言展示确认提示。
          content: t('system.loginAccountLoggedIn'),
          confirmText: t('common.confirm'),
          cancelText: t('common.cancel')
        }).then(({ confirm }) => {
          if (confirm) {
            doLogin(accountName, true);
          }
        });
      } else {
        uni.hideLoading();
        showToast(firstErr?.errmsg || err?.errmsg || err?.message || err?.msg || t('system.loginFailed'), 'error');
      }
    });
};

// 租户选择确认
const handleTenantConfirm = () => {
  showTenantDialog.value = false;
  const selectedTenant = tenants.value.find(item => item.index === selectedTenantValue.value);
  if (selectedTenant) {
    doLogin(selectedTenant.accountName);
  }
};

// 主登录处理
const handleLogin = async () => {
  // 数据校验
  if (loginForm.serviceConfig === '') {
    showToast(t('system.loginPleaseSelectServerConfig'));
    return;
  }
  if (loginForm.loginName === '') {
    showToast(t('system.loginPleaseEnterAccount'));
    return;
  }
  if (loginForm.passWord === '') {
    showToast(t('system.loginPleaseEnterPassword'));
    return;
  }

  uni.showLoading({
    mask: true,
    title: t('common.loading'),
  });

  try {
    // 1. 调用 preLogin 接口
    const res = await uni.$API.login.preLogin({
      loginName: loginForm.loginName,
      passWord: loginForm.passWord,
    });

    const data = res.data;

    // 2. 处理 children 数组
    if (!data.children || data.children.length === 0) {
      uni.hideLoading();
      showToast(t('system.loginNoAvailableTenant'), 'error');
      return;
    }

    if (data.children.length === 1) {
      // 只有一个子账号，直接登录
      doLogin(data.children[0].accountName);
    } else {
      // 多个子账号，弹出选择框
      uni.hideLoading();
      tenants.value = data.children.map((item, index) => ({
        name: item.org?.orgName || item.org?.name || '',
        index: index,
        accountName: item.accountName,
      }));
      selectedTenantValue.value = 0;
      showTenantDialog.value = true;
    }
  } catch (err) {
    uni.hideLoading();
    const errMsg = err?.errmsg || err?.message || err?.msg || '';
    showToast(errMsg || t('system.loginFailed'), 'error');
  }
};

// #ifdef H5
// 浏览器环境下监听回车键触发登录
const handleKeydown = (e) => {
  if (e.key === 'Enter' && !showTenantDialog.value) {
    handleLogin();
  }
};
// #endif

onMounted(() => {
  updateScreenClass();
  // 恢复记住的账号密码
  const account = uni.getStorageSync(ACCOUNT_KEY) || '';
  const pwd = uni.getStorageSync(PASSWORD_KEY) || '';
  loginForm.loginName = account;
  loginForm.passWord = pwd;
  isRemember.value = !!(account || pwd);

  // #ifdef H5
  document.addEventListener('keydown', handleKeydown);
  // #endif
});

// #ifdef H5
onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown);
});
// #endif

// 每次页面显示时重新加载服务器配置列表（从配置页面返回时需要）
onShow(() => {
  updateScreenClass();
  loadServiceConfigListFromCache();
  applyServiceSelectionFromCache();
  if (hasValidSession()) {
    uni.reLaunch({ url: '/pages/home/home' });
  }
});
</script>

<style lang="scss" scoped>
.login {
  min-height: 100vh;
  min-height: 100dvh;
  padding: calc(64rpx + env(safe-area-inset-top)) 40rpx calc(36rpx + env(safe-area-inset-bottom));
  background-image: url('/static/image/login/login-bg-2.png');
  background-size: cover;
  background-position: center top;
  background-repeat: no-repeat;
  position: relative;
  box-sizing: border-box;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.login-decor-vector {
  position: absolute;
  top: calc(44rpx + env(safe-area-inset-top));
  right: 52rpx;
  width: 114rpx;
  height: 114rpx;
  opacity: 0.02;
  pointer-events: none;
}

.login-panel {
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}

.login-hero {
  width: 100%;
}

.ai-icon-container {
  position: relative;
  width: 100%;
  height: 80rpx;
  max-height: 44px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.ai-icon {
  width: 84rpx;
  max-width: 46px;
  height: 80rpx;
  max-height: 44px;
}

.logo-text {
  font-family: 'DingTalk JinBuTi';
  font-size: 46rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 1.16;
  margin-bottom: 48rpx;
  letter-spacing: 0;

  .welcome {
    color: #333333;
    margin: 30rpx 0 22rpx;
  }

  .platname {
    color: #1456f0;
    word-break: break-word;
  }
}

.config-btn {
  font-size: 28rpx;
  color: #1456f0;
  white-space: nowrap;
}

.lang-select {
  color: #666;
  min-width: 0;
}

.form-wrap {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 0;
}

.input-wrap {
  display: flex;
  width: 100%;
  max-width: 100%;
  height: 86rpx;
  align-items: center;
  gap: 12rpx;
  box-sizing: border-box;
  border-radius: 8rpx;
  background: #fbfdff;
  justify-content: space-between;
  overflow: hidden;
  margin-bottom: 24rpx;

  .flex1 {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
  }

  .select-preffix-icon {
    width: 32rpx;
    height: 32rpx;
    flex: 0 0 32rpx;
    position: relative;

    .preffix-icon {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
  }

  .select-suffix-icon {
    width: 24rpx;
    height: 24rpx;
    flex: 0 0 24rpx;
    position: relative;

    .suffix-icon {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
  }
}

.select-wrap {
  padding: 0 36rpx 0 28rpx;

  .service-picker {
    flex: 1;
    min-width: 0;
  }
}

.login-btn {
  height: 86rpx;
  margin-bottom: 24rpx;
}

.checkbox {
  margin: 0 0 24rpx;

  :deep(.u-checkbox__icon-wrap) {
    box-sizing: border-box;
    width: 28rpx !important;
    height: 28rpx !important;
    border-radius: 4rpx !important;
    border-width: 2rpx !important;
    border-style: solid !important;
  }
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx 24rpx;
  flex-wrap: wrap;
}

.tenant-dialog {
  width: 640rpx;
  max-width: 360px;
  padding: 40rpx;
  background-color: #fff;
  border-radius: 10rpx;
  box-sizing: border-box;

  .dialog-title {
    font-size: 24rpx;
    font-weight: 600;
    color: #333333;
    text-align: center;
    margin-bottom: 40rpx;
  }

  .dialog-buttons {
    display: flex;
    justify-content: center;
    font-size: 18rpx;
    font-weight: 600;
    text-align: center;
    margin-top: 40rpx;
  }
}

@media screen and (max-width: 360px) {
  .login {
    padding-left: 32rpx;
    padding-right: 32rpx;
  }

  .logo-text {
    font-size: 42rpx;
  }

  .toolbar {
    gap: 14rpx 18rpx;
  }
}

.login--compact {
  padding-top: calc(148rpx + env(safe-area-inset-top));
  padding-bottom: calc(22rpx + env(safe-area-inset-bottom));

  .login-panel {
    min-height: auto;
    justify-content: flex-start;
  }

  .ai-icon-container {
    height: 72rpx;
  }

  .ai-icon {
    width: 76rpx;
    height: 72rpx;
  }

  .logo-text {
    font-size: 40rpx;
    margin-bottom: 44rpx;

    .welcome {
      margin: 18rpx 0 12rpx;
    }
  }

  .form-wrap {
    gap: 0;
  }

  .input-wrap,
  .login-btn {
    height: 82rpx;
  }

  .input-wrap,
  .checkbox,
  .login-btn {
    margin-bottom: 32rpx;
  }

  .select-wrap {
    padding: 0 32rpx 0 26rpx;
  }
}

.login--tiny {
  padding-left: 30rpx;
  padding-right: 30rpx;
  padding-top: calc(72rpx + env(safe-area-inset-top));
  padding-bottom: calc(18rpx + env(safe-area-inset-bottom));

  .login-panel {
    min-height: auto;
    justify-content: flex-start;
  }

  .ai-icon-container {
    display: none;
  }

  .logo-text {
    font-size: 30rpx;
    line-height: 1.12;
    margin-bottom: 28rpx;

    .welcome {
      margin: 0 0 10rpx;
    }
  }

  .form-wrap {
    gap: 0;
  }

  .input-wrap,
  .login-btn {
    height: 72rpx;
  }

  .input-wrap,
  .checkbox,
  .login-btn {
    margin-bottom: 24rpx;
  }

  .select-wrap {
    padding: 0 28rpx 0 24rpx;
  }

  .checkbox {
    :deep(.u-checkbox__label) {
      font-size: 24rpx !important;
    }
  }

  .toolbar {
    gap: 10rpx 16rpx;
  }
}

/* 登录页无导航栏，小屏和键盘抬起时需要主动压缩视觉区，避免按钮被遮挡。 */
@media screen and (max-height: 700px) {
  .login {
    padding-top: calc(40rpx + env(safe-area-inset-top));
    padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  }

  .login-panel {
    min-height: auto;
    justify-content: flex-start;
  }

  .ai-icon-container {
    height: 68rpx;
  }

  .ai-icon {
    width: 72rpx;
    height: 68rpx;
  }

  .logo-text {
    font-size: 38rpx;
    line-height: 1.16;
    margin-bottom: 28rpx;

    .welcome {
      margin: 20rpx 0 14rpx;
    }
  }

  .form-wrap {
    gap: 0;
  }

  .input-wrap,
  .login-btn {
    height: 78rpx;
  }

  .input-wrap,
  .checkbox,
  .login-btn {
    margin-bottom: 20rpx;
  }
}

@media screen and (max-height: 600px) {
  .login {
    padding-top: calc(24rpx + env(safe-area-inset-top));
    padding-bottom: calc(18rpx + env(safe-area-inset-bottom));
  }

  .ai-icon-container {
    display: none;
  }

  .logo-text {
    font-size: 34rpx;
    line-height: 1.14;
    margin-bottom: 20rpx;

    .welcome {
      margin: 0 0 10rpx;
    }
  }

  .form-wrap {
    gap: 0;
  }

  .input-wrap,
  .login-btn {
    height: 72rpx;
  }

  .input-wrap,
  .checkbox,
  .login-btn {
    margin-bottom: 18rpx;
  }

  .select-wrap {
    padding: 0 28rpx 0 24rpx;
  }
}

@media screen and (max-height: 520px) {
  .login {
    padding-left: 30rpx;
    padding-right: 30rpx;
    padding-top: calc(18rpx + env(safe-area-inset-top));
  }

  .logo-text {
    font-size: 30rpx;
    line-height: 1.12;
    margin-bottom: 14rpx;
  }

  .form-wrap {
    gap: 0;
  }

  .input-wrap,
  .login-btn {
    height: 66rpx;
  }

  .input-wrap,
  .checkbox,
  .login-btn {
    margin-bottom: 14rpx;
  }

  .checkbox {
    :deep(.u-checkbox__label) {
      font-size: 24rpx !important;
    }
  }

  .toolbar {
    gap: 10rpx 16rpx;
  }
}
</style>
