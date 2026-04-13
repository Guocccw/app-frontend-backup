<template>
  <view class="login">
    <!-- 给class名字为ai-icon的图片添加宽度为92rpx，高度为88rpx的父容器，并设置背景颜色为#00000000 -->
    <view class="ai-icon-container">
      <image class="ai-icon" src="/static/image/login/ai-icon.png" mode="aspectFit"></image>
    </view>
    <view class="logo-text">
      <view class="welcome">{{ $t('login.welcome') }}</view>
      <view class="platname">{{ $t('login.platname') }}</view>
    </view>
    <view class="form-wrap">
      <view class="input-wrap select-wrap">
        <view class="select-preffix-icon">
          <image class="preffix-icon" src="/static/image/login/select-prefix-icon.png" mode="aspectFit"></image>
        </view>
        <up-picker-data :key="servicePickerKey" class="service-picker" v-model="loginForm.serviceConfig"
          :options="serviceConfigList" valueKey="id" labelKey="name" />
        <!-- <view class="service-config-name" @tap="showServicePicker = true">{{ loginForm.serviceConfig }}</view> -->
        <view class="select-suffix-icon">
          <image class="suffix-icon" src="/static/image/login/select-suffix-icon.png"></image>
        </view>
      </view>
      <view class="input-wrap">
        <up-input class="flex1" :placeholder="$t('login.pleaseEnterAccount')" prefixIcon="account"
          v-model="loginForm.loginName" :customStyle="customInputStyle" />
      </view>
      <view class="input-wrap">
        <up-input class="flex1" :type="isShowPassword ? 'text' : 'password'"
          :placeholder="$t('login.pleaseEnterPassword')" prefixIcon="lock" v-model="loginForm.passWord"
          :customStyle="customInputStyle" />
        <!-- <view @tap="switchEye" :class="`eye ${isShowPassword ? 'open' : ''}`"></view> -->
      </view>
      <up-checkbox class="checkbox" activeColor="#006FFF" :label="$t('login.rememberUserAndPassword')"
        labelColor="#888888" labelSize="28rpx" name="remember" usedAlone v-model:checked="isRemember">
      </up-checkbox>
      <!-- uView Plus 按钮组件 -->
      <up-button class="login-btn" :text="$t('login.login')" color="linear-gradient(to right, #29c8ffb3, #1562ffb3)"
        @tap="login"></up-button>
      <view class="toolbar">
        <text class="config-btn" @click="goToServerConfig">{{ $t('login.serverConfig') }}</text>
        <u-select class="lang-select" v-model:current="languageId" :label="languageLabel" iconColor="#666"
          :options="languageList" keyName="value" labelName="label" @select="handleSelectLanguage"></u-select>
      </view>
      <!-- uView Plus 提示框组件 -->
      <u-toast ref="uToastRef" />
    </view>

    <!-- 租户选择弹框 -->
    <up-popup :show="showTenantDialog" @update:show="showTenantDialog = $event" mode="center" round="10"
      :closeable="false">
      <view class="tenant-dialog">
        <view class="dialog-title">{{ $t('login.selectTenant') }}</view>
        <u-picker-data :options="tenants" labelKey="name" valueKey="uuid" v-model="selectedTenantValue" />
        <u-button type="primary" class="dialog-buttons" @click="tenantDialogClick">{{ $t('common.confirm') }}</u-button>
      </view>
    </up-popup>

    <!-- 确认登录弹框 -->
    <up-modal :show="showConfirmDialog" @update:show="showConfirmDialog = $event" :title="$t('login.confirmLogin')"
      :content="$t('login.confirmTenant', { tenant: selectedTenant?.name })" :confirm-text="$t('common.confirm')"
      :cancel-text="$t('common.cancel')" @confirm="handleConfirmLogin" @cancel="showConfirmDialog = false" />
  </view>
</template>
<script setup>
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { userInfoStore } from '@/stores/user';
import { $t, applyLanguageId, getStoredLanguageId } from '@/locale';
const userStore = userInfoStore();
const { t } = useI18n();
let isShowPassword = ref(false);
/** 与 pages/server-config 一致，缓存服务器列表 */
const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';
const LEGACY_SERVICE_LIST_KEY = 'SERVICE_CONFIG_LIST_KEY';
/** 当前选中的服务器配置项（与 serviceConfigList 中某项一致） */
const SELECTED_SERVICE_ITEM_KEY = 'login_selected_service_config_item';

const loginForm = reactive({
  serviceConfig: '',
  loginName: '',
  passWord: '',
});

const serviceConfigList = ref([]);

/** 列表从缓存就绪后变更 key，强制 up-picker-data 重挂载以同步展示（组件未 watch options） */
const servicePickerKey = computed(() =>
  serviceConfigList.value.length
    ? serviceConfigList.value.map(item => String(item.id)).join(',')
    : 'empty',
);

const loadServiceConfigListFromCache = () => {
  try {
    let raw = uni.getStorageSync(SERVICE_CONFIG_LIST_KEY);
    if (raw == null || raw === '') {
      const legacy = uni.getStorageSync(LEGACY_SERVICE_LIST_KEY);
      if (legacy != null && legacy !== '') {
        raw = legacy;
      }
    }
    if (raw == null || raw === '') {
      serviceConfigList.value = [];
      return;
    }
    const list = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (Array.isArray(list) && list.length) {
      serviceConfigList.value = list;
    } else {
      serviceConfigList.value = [];
    }
  } catch (e) {
    console.log(e);
    serviceConfigList.value = [];
  }
};

/** 初始化选中：优先本地缓存项，否则第一项 */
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
      const id = saved?.id;
      if (id != null && id !== '') {
        const match = list.find(x => String(x.id) === String(id) || x.id == id);
        if (match) {
          loginForm.serviceConfig = match.id;
          return;
        }
      }
    }
  } catch (e) {
    console.log(e);
  }
  loginForm.serviceConfig = list[0].id;
};

const persistSelectedServiceConfigItem = () => {
  const list = serviceConfigList.value;
  const id = loginForm.serviceConfig;
  if (id === '' || id == null) {
    return;
  }
  const item = list.find(x => String(x.id) === String(id) || x.id == id);
  if (!item) {
    return;
  }
  try {
    uni.setStorageSync(SELECTED_SERVICE_ITEM_KEY, JSON.stringify(item));
  } catch (e) {
    console.log(e);
  }
};

watch(
  () => loginForm.serviceConfig,
  () => {
    persistSelectedServiceConfigItem();
  },
);
// 是否记住密码
const isRemember = ref(false);
// const switchEye = () => {
//   isShowPassword.value = !isShowPassword.value;
// };

// 自定义的input样式
const customInputStyle = ref({
  width: '100%',
  height: '100%',
  background: 'transparent',
  border: 'none',
  borderRadius: '8rpx',
});

// 语言（与 locale/index.js 中 languageIdToLocale 的 value 一致）
const languageId = ref(getStoredLanguageId());
const languageList = computed(() => [
  { value: 'zh_CN', label: t('locale.zh-hans') },
  { value: 'en', label: t('locale.en') },
]);
const languageLabel = computed(() => languageList.value.find(item => item.value === languageId.value)?.label || '');

const handleSelectLanguage = item => {
  if (!item?.value) {
    return;
  }
  applyLanguageId(item.value);
};

// 跳转到服务器配置页面
const goToServerConfig = () => {
  uni.navigateTo({
    url: '/pages/server-config/server-config',
  });
};
const uToastRef = ref(null);

const showToast = (msg, type) => {
  uToastRef.value.show({
    message: msg,
    type: type || 'default',
    duration: 2000,
  });
};
const ACCOUNT_KEY = 'account_key';
const PASSWORD_KEY = 'pwd_key';

/** 登录成功后再写入；取消「记住」时仅清本地缓存（不打断当前输入） */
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

// 租户选择相关变量
const showTenantDialog = ref(false);
const showConfirmDialog = ref(false);
const tenants = ref([]);
const selectedTenantValue = ref('');
const selectedTenant = computed(() => {
  const res = tenants.value.find(ele => ele.uuid == selectedTenantValue.value);
  return res || {};
});

const dologin = (account, force) => {
  uni.$API.login
    .login({
      force: force,
      accountName: account.accountName,
      password: loginForm.passWord,
    })
    .then(res => {
      console.log(res.data);
      userStore.setUserInfo(res.data);
      uni.setStorageSync('token', res.data.token);
      persistRememberedCredentials();
      uni.hideLoading();
      getMenuPermissions();
      uni.reLaunch({
        url: '/pages/home/home',
      });
    })
    .catch(err => {
      const firstErr = err?.errors?.[0];
      if (firstErr?.errcode === 'sys_errormsg_common_20013') {
        uni.hideLoading();
        uni.showModal({
          title: $t('api.message'),
          content: $t('other.login_accountLoggedIn'),
          confirmText: $t('common.confirm'),
          cancelText: $t('common.cancel'),
          success: ({ confirm }) => {
            if (confirm) {
              dologin(account, true);
            }
          },
        });
      } else {
        uni.hideLoading();
        showToast(firstErr?.errmsg || err?.message || '登录失败', 'false');
        uni.reLaunch({
          url: '/pages/index/index',
        });
      }
    });
};

const getMenuPermissions = () => {
  uni.$API.login.getMenuPermissions().then(res => {
    // 这是APP的菜单权限，根据权限在路由跳转的时候实现鉴权
    const menuPermissions = res.data || [];
    // 可以将权限存入state或本地存储，后续路由跳转时校验访问权限
    userStore.setMenuPermissions &&
      userStore.setMenuPermissions(menuPermissions);
    uni.setStorageSync('menuPermissions', menuPermissions);
  });
};

// 租户选择弹框点击确认按钮
const tenantDialogClick = () => {
  showConfirmDialog.value = true;
  showTenantDialog.value = false;
};

// 处理确认登录
const handleConfirmLogin = () => {
  showConfirmDialog.value = false;
  dologin({
    uuid: selectedTenant.value.uuid,
    accountName: selectedTenant.value.accountName,
  });
};

async function login() {
  // 数据检测
  if (loginForm.serviceConfig === '') {
    showToast($t('login.pleaseSelectServerConfig'));
    return;
  }
  if (loginForm.loginName === '') {
    showToast($t('login.pleaseEnterAccount'));
    return;
  }
  if (loginForm.passWord === '') {
    showToast($t('login.pleaseEnterPassword'));
    return;
  }
  uni.showLoading({
    mask: true,
    title: $t('common.loading'),
  });
  uni.$API.login
    .preLogin({
      loginName: loginForm.loginName,
      passWord: loginForm.passWord,
    })
    .then(res => {
      console.log('data', res);
      const data = res.data;
      if (data.children && data.children.length == 1) {
        dologin({
          uuid: data.children[0].uuid,
          accountName: data.children[0].accountName,
        });
      } else {
        uni.hideLoading();
        if (data.children && data.children.length > 0) {
          tenants.value = data.children.map(item => ({
            ...item.org,
            accountName: item.accountName,
          }));
          showTenantDialog.value = true;
          console.log(tenants.value[0]);
          selectedTenantValue.value = tenants.value[0].uuid;
          showConfirmDialog.value = false;
        } else {
          uni.$toast($t('login.noAvailableTenant'));
          uni.hideLoading();
        }
        // 多租户登录
        // _this.accounts = data.children;
        // _this.showOrgs = true;
        // _this.doing = false;
      }
    })
    .catch(err => {
      showToast(err.message, 'false');
      uni.hideLoading();
    });
}
onMounted(() => {
  loadServiceConfigListFromCache();
  applyServiceSelectionFromCache();

  const token = uni.getStorageSync('token');
  const account = uni.getStorageSync(ACCOUNT_KEY) || '';
  const pwd = uni.getStorageSync(PASSWORD_KEY) || '';
  loginForm.loginName = account;
  loginForm.passWord = pwd;
  isRemember.value = !!(account || pwd);

  // 使用菜单权限接口判断token有效性
  if (token) {
    uni.$API.login
      .getMenuPermissions()
      .then(res => {
        // token有效，直接跳转主页
        uni.reLaunch({
          url: '/pages/home/home',
        });
      })
      .catch(() => {
        // token失效，清楚相关信息
        userStore.setUserInfo({});
        uni.removeStorageSync('token');
      });
  }
});
</script>
<style lang="scss" scoped>
.login {
  height: 100vh;
  padding: 162rpx 54rpx 0;
  background-image: url('/static/image/login/login-bg.png');
  background-size: 100%;
  background-repeat: no-repeat;
  position: relative;
  box-sizing: border-box;
}

.ai-icon-container {
  position: relative;
  width: 92rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ai-icon {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.logo-text {
  align-self: stretch;
  font-family: "DingTalk JinBuTi";
  font-size: 48rpx;
  font-style: normal;
  font-weight: 400;
  line-height: 44rpx;
  margin-bottom: 68rpx;
  letter-spacing: -2rpx;

  .welcome {
    color: #333333;
    margin: 38rpx 0;
  }

  .platname {
    color: #1456f0;
  }
}

.config-btn {
  font-size: 28rpx;
  color: #1456f0;
}

.lang-select {
  color: #666;
}

.form-wrap {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.input-wrap {
  display: flex;
  width: 640rpx;
  max-width: 100%;
  height: 88rpx;
  align-items: center;
  gap: 12rpx;
  box-sizing: border-box;
  border-radius: 8rpx;
  background: #fbfdff;
  justify-content: space-between;

  .flex1 {
    flex: 1;
    min-width: 0;
    height: 100%;
    background: transparent;
  }

  .title {
    font-size: 32rpx;
    font-weight: 600;
    color: #333333;
    font-family: 'PingFang SC', 'Courier New', Courier, monospace;
    margin-right: 100rpx;
  }

  .select-preffix-icon {
    width: 32rpx;
    height: 32rpx;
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
  padding: 0 40rpx 0 28rpx;

  .service-config-name {
    flex: 1;
    height: 100%;
  }

  .service-picker {
    flex: 1;
  }
}

.login-btn {
  height: 88rpx;
  margin-bottom: 0;
}

.checkbox {
  margin: 0;

  /* 本页复选框外框：尺寸/圆角/边框/未选中底（选中态背景与边框由内联样式配合 activeColor 控制） */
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
}

.button-wrap {
  margin-top: 120rpx;
  border-radius: 40rpx;
  background-color: #eb5344;

  &:active,
  &:hover {
    background-color: #eb3030;
  }
}

.sign-in-button {
  margin-top: 24rpx;
  border-radius: 40rpx;
  border: 2rpx solid #eb5344;
  background: $appLightBgColor;
  color: #eb5344;

  &:active,
  &:hover {
    background-color: #ffeeee;
  }
}

.eye {
  width: 80rpx;
  height: 40rpx;
  background-size: auto 40rpx;
  background-position: center center;
  background-repeat: no-repeat;
}

/* 租户选择弹框样式 */
.tenant-dialog {
  width: 80%;
  padding: 40rpx;
  background-color: #fff;
  border-radius: 10rpx;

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
</style>
