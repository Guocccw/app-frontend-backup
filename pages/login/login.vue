<template>
  <view
    class="login"
    :class="[screenClass, { 'login--keyboard': isKeyboardVisible }]"
    :style="loginStyle"
  >
    <image
      class="login-decor-vector"
      src="/static/image/login/vector.png"
      mode="aspectFit"
    ></image>
    <view class="login-panel">
      <view class="login-hero">
        <view class="ai-icon-container">
          <image
            class="ai-icon"
            src="/static/image/login/ai-icon.png"
            mode="aspectFit"
          ></image>
        </view>
        <view class="logo-text">
          <view class="welcome">{{ $t('system.loginWelcome') }}</view>
          <view class="platname">{{ $t('system.loginPlatname') }}</view>
        </view>
      </view>
      <view class="form-wrap">
        <view class="input-wrap select-wrap">
          <view class="select-preffix-icon">
            <image
              class="preffix-icon"
              src="/static/image/login/select-prefix-icon.png"
              mode="aspectFit"
            ></image>
          </view>
          <u-picker-data
            :key="servicePickerKey"
            class="service-picker"
            v-model="loginForm.serviceConfig"
            :options="serviceConfigList"
            value-key="id"
            label-key="name"
          />
          <view class="select-suffix-icon">
            <image
              class="suffix-icon"
              src="/static/image/login/select-suffix-icon.png"
            ></image>
          </view>
        </view>
        <view class="input-wrap">
          <up-input
            v-model="loginForm.loginName"
            class="flex1"
            :placeholder="$t('system.loginPleaseEnterAccount')"
            prefix-icon="account"
            border="none"
            font-size="28rpx"
            :custom-style="customInputStyle"
            :placeholder-style="inputPlaceholderStyle"
            :prefix-icon-style="inputPrefixIconStyle"
          />
        </view>
        <view class="input-wrap password-wrap">
          <up-input
            v-model="loginForm.passWord"
            class="flex1"
            type="password"
            :placeholder="$t('system.loginPleaseEnterPassword')"
            prefix-icon="lock"
            border="none"
            font-size="28rpx"
            :password-visibility-toggle="false"
            :custom-style="customInputStyle"
            :placeholder-style="inputPlaceholderStyle"
            :prefix-icon-style="inputPrefixIconStyle"
          />
        </view>
        <up-checkbox
          v-model:checked="isRemember"
          class="checkbox"
          active-color="#006FFF"
          inactive-color="#9CA7C7"
          :label="$t('system.loginRememberUserAndPassword')"
          label-color="#888888"
          label-size="28rpx"
          name="remember"
          used-alone
        >
        </up-checkbox>
        <up-button
          class="login-btn"
          :text="$t('system.loginLogin')"
          color="linear-gradient(to right, #5dd1fe, #508afd)"
          @tap="handleLogin"
        >
        </up-button>
        <view class="toolbar">
          <text class="config-btn" @click="goToServerConfig">
            {{ $t('system.loginServerConfig') }}
          </text>
          <u-select
            v-model:current="languageId"
            class="lang-select"
            :label="languageLabel"
            icon-color="#666"
            :options="languageList"
            key-name="value"
            label-name="label"
            @select="handleSelectLanguage"
          ></u-select>
        </view>
        <u-toast ref="uToastRef" />
      </view>
    </view>

    <!-- 租户选择弹框 -->
    <up-popup
      :show="showTenantDialog"
      @update:show="showTenantDialog = $event"
      mode="center"
      round="10"
      :closeable="false"
    >
      <view class="tenant-dialog">
        <view class="dialog-title">{{ $t('system.loginSelectTenant') }}</view>
        <u-picker-data
          :options="tenants"
          labelKey="name"
          valueKey="index"
          v-model="selectedTenantValue"
        />
        <u-button
          type="primary"
          class="dialog-buttons"
          @click="handleTenantConfirm"
          >{{ $t('common.confirm') }}</u-button
        >
      </view>
    </up-popup>

    <custom-global-modal />
  </view>
</template>

<script setup>
import {
  ref,
  reactive,
  onMounted,
  onUnmounted,
  computed,
  watch,
} from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user';
import { useConfigStore } from '@/stores/config';
import { $t,
  applyLanguageId,
  getStoredLanguageId } from '@/locale';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import { hasValidSession } from '@/router/permission.js';
import {
  isFixedProductionEnv,
  mergeWithFixedProductionConfig,
} from '@/utils/server-config';

const userStore = userInfoStore();
const configStore = useConfigStore();
const { t } = useI18n();

const ACCOUNT_KEY = 'account_key';
const PASSWORD_KEY = 'pwd_key';
const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';
const SELECTED_SERVICE_ITEM_KEY = 'login_selected_service_config_item';

// 登录表单
const loginForm = reactive({
  serviceConfig: '',
  loginName: '',
  passWord: '',
});

const isRemember = ref(false);
const serviceConfigList = ref([]);
const uToastRef = ref(null);
const screenClass = ref('');
const screenInfo = reactive({
  height: 0,
});
const isKeyboardVisible = ref(false);

// 租户选择相关
const showTenantDialog = ref(false);
const tenants = ref([]);
const selectedTenantValue = ref(0);

const servicePickerKey = computed(() =>
  serviceConfigList.value.length
    ? serviceConfigList.value.map(item => String(item.id)).join(',')
    : 'empty'
);

// 语言选择
const languageId = ref(getStoredLanguageId());
const languageList = computed(() => [
  { value: 'zh_CN', label: t('system.loginLocaleZhCn') },
  { value: 'en_US', label: t('system.loginLocaleEnUs') },
]);
const languageLabel = computed(
  () =>
    languageList.value.find(item => item.value === languageId.value)?.label ||
    ''
);

// uview-plus 的样式属性无法使用 SCSS 变量，固定值与登录页 375px 设计基准保持一致。
const customInputStyle = {
  width: '100%',
  height: '100%',
  background: 'transparent',
  border: 'none',
  borderRadius: '0',
  padding: '0 28rpx',
};
const inputPlaceholderStyle =
  'color: #999999; font-family: PingFang SC; font-size: 28rpx;';
const inputPrefixIconStyle = {
  color: '#999999',
};

// 显示提示
const showToast = (msg, type) => {
  const message = String(msg || t('system.loginFailed'));
  if (uToastRef.value) {
    uToastRef.value.show({
      message,
      type: type || 'default',
      duration: 2000,
    });
    return;
  }
  showNoticeModal({ title: message, icon: 'none', duration: 2000 });
};

const updateScreenClass = () => {
  const info = uni.getSystemInfoSync();
  const height = info.windowHeight || info.screenHeight || 0;
  screenInfo.height = height;
  screenClass.value =
    height <= 560 ? 'login--tiny' : height <= 700 ? 'login--compact' : '';
};

const loginStyle = computed(() =>
  screenInfo.height
    ? {
        minHeight: `${screenInfo.height}px`,
      }
    : {}
);

const handleKeyboardHeightChange = ({ height = 0 } = {}) => {
  isKeyboardVisible.value = height > 0;
};

const loadServiceConfigListFromCache = () => {
  try {
    const raw = uni.getStorageSync(SERVICE_CONFIG_LIST_KEY);
    const list = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : [];
    serviceConfigList.value = mergeWithFixedProductionConfig(
      Array.isArray(list) ? list : []
    );
  } catch (e) {
    console.log(e);
    serviceConfigList.value = mergeWithFixedProductionConfig([]);
  }
};

const persistSelectedServiceConfigItem = () => {
  const item = serviceConfigList.value.find(
    config => String(config.id) === String(loginForm.serviceConfig)
  );
  if (item) {
    const previousRaw = uni.getStorageSync(SELECTED_SERVICE_ITEM_KEY);
    const previous = previousRaw
      ? typeof previousRaw === 'string'
        ? JSON.parse(previousRaw)
        : previousRaw
      : null;
    if (String(previous?.id) !== String(item.id)) {
      // 切换服务器先由 store 停止实时连接，再清理旧用户数据。
      userStore.clearUserData();
    }
    uni.setStorageSync(SELECTED_SERVICE_ITEM_KEY, JSON.stringify(item));
    // App 已启动时不会再次走 App.vue 的启动同步；登录前必须立即更新请求地址。
    if (item.serverIp && item.serverPort) {
      configStore.updateServerConfig(item.serverIp, item.serverPort);
    } else if (item.ip) {
      configStore.updateBaseUrl(item.ip);
    }
  }
};

const applyServiceSelectionFromCache = () => {
  const raw = uni.getStorageSync(SELECTED_SERVICE_ITEM_KEY);
  const saved = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : null;
  const match = serviceConfigList.value.find(
    config => String(config.id) === String(saved?.id)
  );
  const fallback =
    serviceConfigList.value.find(config => !isFixedProductionEnv(config)) ||
    serviceConfigList.value[0];
  loginForm.serviceConfig = match?.id || fallback?.id || '';
  persistSelectedServiceConfigItem();
};

watch(
  () => loginForm.serviceConfig,
  () => persistSelectedServiceConfigItem()
);

// 切换语言
const handleSelectLanguage = item => {
  if (!item?.value) return;
  applyLanguageId(item.value);
};

const goToServerConfig = () => {
  uni.navigateTo({ url: '/pages/login/server-config' });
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
          cancelText: t('common.cancel'),
        }).then(({ confirm }) => {
          if (confirm) {
            doLogin(accountName, true);
          }
        });
      } else {
        uni.hideLoading();
        showToast(
          firstErr?.errmsg ||
            err?.errmsg ||
            err?.message ||
            err?.msg ||
            t('system.loginFailed'),
          'error'
        );
      }
    });
};

// 租户选择确认
const handleTenantConfirm = () => {
  showTenantDialog.value = false;
  const selectedTenant = tenants.value.find(
    item => item.index === selectedTenantValue.value
  );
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
    const firstErr = err?.errors?.[0];
    const errMsg =
      firstErr?.errmsg ||
      err?.errmsg ||
      err?.message ||
      err?.msg ||
      '';
    showToast(errMsg || t('system.loginFailed'), 'error');
  }
};

// #ifdef H5
// 浏览器环境下监听回车键触发登录
const handleKeydown = e => {
  if (e.key === 'Enter' && !showTenantDialog.value) {
    handleLogin();
  }
};
// #endif

onMounted(() => {
  updateScreenClass();
  uni.onKeyboardHeightChange?.(handleKeyboardHeightChange);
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

onUnmounted(() => {
  uni.offKeyboardHeightChange?.(handleKeyboardHeightChange);
});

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
  padding: $loginPageTopSpace $loginPageRightSpace
    calc($loginPageBottomSpace + env(safe-area-inset-bottom))
    $loginPageSideSpace;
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
  top: $loginDecorTopSpace;
  right: $loginDecorRightSpace;
  width: $loginDecorSize;
  height: $loginDecorSize;
  opacity: 0.02;
  pointer-events: none;
}

.login-panel {
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  box-sizing: border-box;
}

.login-hero {
  width: 100%;
}

.ai-icon-container {
  position: relative;
  width: 100%;
  height: $loginLogoHeight;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.ai-icon {
  width: $loginLogoWidth;
  height: $loginLogoHeight;
}

.logo-text {
  font-family: 'DingTalk JinBuTi';
  font-size: $loginTitleSize;
  font-style: normal;
  font-weight: 400;
  line-height: 1.16;
  margin-bottom: $loginHeroFormGap;
  letter-spacing: 0;

  .welcome {
    color: $loginHeadingColor;
    margin: $loginHeroTopGap 0 $loginHeroLineGap;
  }

  .platname {
    color: $loginBrandColor;
    word-break: break-word;
  }
}

.lang-select {
  color: $selectColor;
  font-size: $loginBodySize;
  min-width: 0;

  :deep(.u-select__label) {
    align-items: center;
  }

  :deep(.u-select__text) {
    margin-right: 8rpx;
    color: $selectColor;
    font-family: 'PingFang SC';
    font-size: $loginBodySize;
    line-height: 40rpx;
  }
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
  height: $loginControlHeight;
  align-items: center;
  box-sizing: border-box;
  border-radius: $loginControlRadius;
  background: $loginFieldBgColor;
  justify-content: space-between;
  overflow: hidden;
  margin-bottom: $loginControlGap;

  .flex1 {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
  }

  :deep(.u-input) {
    box-sizing: border-box;
    border-radius: $loginControlRadius;
    background: transparent;
  }

  :deep(.u-input__content__field-wrapper__field) {
    height: $loginControlHeight;
    color: $textColor;
    font-family: 'PingFang SC';
    font-size: $loginBodySize;
    line-height: $loginControlHeight;
    background: transparent;
  }

  :deep(.uni-input-input) {
    background-color: transparent !important;
  }

  :deep(input:-webkit-autofill) {
    box-shadow: inset 0 0 0 1000px $loginFieldBgColor !important;
    transition: background-color 99999s ease-out 0s;
  }
}

.password-wrap {
  margin-bottom: $loginPasswordToRememberGap;
}

.select-wrap {
  padding: 0 $loginCompanyPaddingRight 0 $loginControlPaddingX;

  .service-picker {
    flex: 1;
    min-width: 0;
  }
}

.select-preffix-icon,
.select-suffix-icon {
  position: relative;
  flex: 0 0 32rpx;
  width: 32rpx;
  height: 32rpx;
}

.select-suffix-icon {
  flex-basis: 24rpx;
  width: 24rpx;
  height: 24rpx;
}

.preffix-icon,
.suffix-icon {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.config-btn {
  color: $loginBrandColor;
  font-size: $loginBodySize;
  white-space: nowrap;
}

.company-trigger {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  padding: 0 $loginCompanyPaddingRight 0 $loginControlPaddingX;
  display: flex;
  align-items: center;
}

.company-prefix-icon {
  width: 32rpx;
  height: 32rpx;
  flex: 0 0 32rpx;
}

.company-label {
  flex: 1;
  min-width: 0;
  margin: 0 10rpx;
  overflow: hidden;
  color: $textColor;
  font-family: 'PingFang SC';
  font-size: $loginBodySize;
  line-height: 40rpx;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.company-suffix-icon {
  width: 24rpx;
  height: 24rpx;
  flex: 0 0 24rpx;
}

.login-btn {
  height: $loginControlHeight;
  margin-bottom: $loginButtonToToolbarGap;
  border-radius: $loginControlRadius;

  :deep(.u-button__text) {
    color: $uni-text-color-inverse;
    font-family: 'PingFang SC';
    font-size: 32rpx !important;
    font-weight: 600;
  }
}

.checkbox {
  margin: 0 0 $loginRememberToButtonGap;

  :deep(.u-checkbox__icon-wrap) {
    box-sizing: border-box;
    width: 28rpx !important;
    height: 28rpx !important;
    border-radius: 4rpx !important;
    border-width: 2rpx !important;
    border-style: solid !important;
  }

  :deep(.u-checkbox__label-wrap text) {
    color: $loginMutedTextColor !important;
    font-family: 'PingFang SC';
    font-size: $loginBodySize !important;
    line-height: $loginBodySize !important;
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

.login--compact {
  padding-top: calc(148rpx + env(safe-area-inset-top));
  padding-bottom: calc(22rpx + env(safe-area-inset-bottom));

  .login-panel {
    justify-content: center;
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

.login--tiny,
.login--keyboard {
  padding-left: 30rpx;
  padding-right: 30rpx;
  padding-top: calc(72rpx + env(safe-area-inset-top));
  padding-bottom: calc(18rpx + env(safe-area-inset-bottom));

  .login-panel {
    min-height: auto;
    justify-content: flex-start;
    padding-bottom: 0;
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
    padding-bottom: 0;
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
