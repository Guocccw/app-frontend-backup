<template>
  <view class="login">
    <!-- 给class名字为ai-icon的图片添加宽度为92rpx，高度为88rpx的父容器，并设置背景颜色为#00000000 -->
    <view class="ai-icon-container">
      <image class="ai-icon" src="/static/image/login/ai-icon.png" mode="aspectFit"></image>
    </view>
    <view class="logo-text">
      <view class="welcome">{{ $t('system.loginWelcome') }}</view>
      <view class="platname">{{ $t('system.loginPlatname') }}</view>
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
        <!-- <view @tap="switchEye" :class="`eye ${isShowPassword ? 'open' : ''}`"></view> -->
      </view>
      <up-checkbox class="checkbox" activeColor="#006FFF" :label="$t('system.loginRememberUserAndPassword')"
        labelColor="#888888" labelSize="28rpx" name="remember" usedAlone v-model:checked="isRemember">
      </up-checkbox>
      <!-- 登录按钮：根据状态显示不同文案 -->
      <up-button class="login-btn" :text="loginButtonText" color="linear-gradient(to right, #29c8ffb3, #1562ffb3)"
        @tap="handleLogin">
      </up-button>
      <view class="toolbar">
        <text class="config-btn" @click="goToServerConfig">{{ $t('system.loginServerConfig') }}</text>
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
        <view class="dialog-title">{{ $t('system.loginSelectTenant') }}</view>
        <u-picker-data :options="tenants" labelKey="name" valueKey="uuid" v-model="selectedTenantValue" />
        <u-button type="primary" class="dialog-buttons" @click="tenantDialogClick">{{ $t('common.confirm') }}</u-button>
      </view>
    </up-popup>

    <!-- 确认登录弹框 -->
    <up-modal :show="showConfirmDialog" @update:show="showConfirmDialog = $event"
      :title="$t('system.loginConfirmLogin')"
      :content="$t('system.loginConfirmTenant', { tenant: selectedTenant?.name })" :confirm-text="$t('common.confirm')"
      :cancel-text="$t('common.cancel')" @confirm="handleConfirmLogin" @cancel="showConfirmDialog = false" />

    <!-- 切换机构确认弹框 -->
    <up-modal :show="showSwitchOrgDialog" @update:show="showSwitchOrgDialog = $event"
      :title="$t('system.loginSwitchOrg')" :content="switchOrgDialogContent" :confirm-text="$t('common.confirm')"
      :cancel-text="$t('common.cancel')" @confirm="handleConfirmSwitchOrg" @cancel="showSwitchOrgDialog = false" />

    <!-- 无账号提示弹框（非扫码入口） -->
    <up-modal :show="showNoAccountDialog" @update:show="showNoAccountDialog = $event" :title="$t('system.message')"
      :content="$t('system.loginNeedRegisterFirst')" :confirm-text="$t('common.confirm')" :show-cancel="false"
      @confirm="showNoAccountDialog = false" />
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

  /** ========== 业务逻辑相关缓存 KEY ========== */
  /** 上次登录的机构 ID */
  const LAST_LOGIN_ORG_KEY = 'last_login_org_id';
  /** 上次登录的机构名称 */
  const LAST_LOGIN_ORG_NAME_KEY = 'last_login_org_name';
  /** 已访问过的机构列表（JSON 字符串） */
  const VISITED_ORGS_KEY = 'visited_orgs_list';
  /** 账号密码缓存 */
  const ACCOUNT_KEY = 'account_key';
  const PASSWORD_KEY = 'pwd_key';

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

  /** ========== 扫码入口相关状态 ========== */
  /** 是否通过扫码进入（从 URL 参数判断） */
  const isScanEntry = ref(false);
  /** 目标机构 ID（从 URL 参数获取） */
  const targetOrgId = ref('');
  /** 目标机构名称（从 URL 参数获取） */
  const targetOrgName = ref('');
  /** 是否首次进入该机构 */
  const isFirstVisitOrg = ref(true);
  /** 上次登录的机构 ID */
  const lastLoginOrgId = ref('');
  /** 登录模式：login-普通登录, bind-绑定登录, register-注册登录 */
  const loginMode = ref('login');
  /** 是否正在自动登录中 */
  const isAutoLoggingIn = ref(false);

  /** 弹框状态 */
  const showTenantDialog = ref(false);
  const showConfirmDialog = ref(false);
  const showSwitchOrgDialog = ref(false);
  const showNoAccountDialog = ref(false);
  const tenants = ref([]);
  const selectedTenantValue = ref('');
  const selectedTenant = computed(() => {
    const res = tenants.value.find(ele => ele.uuid == selectedTenantValue.value);
    return res || {};
  });

  /** 切换机构弹框内容 */
  const switchOrgDialogContent = computed(() => {
    return $t('system.loginConfirmSwitchOrg', { org: targetOrgName.value || targetOrgId.value });
  });

  /** 登录按钮文案 */
  const loginButtonText = computed(() => {
    if (loginMode.value === 'register') {
      return $t('system.loginRegisterAndLogin');
    } else if (loginMode.value === 'bind') {
      return $t('system.loginBindAndLogin');
    }
    return $t('system.loginLogin');
  });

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
    { value: 'zh_CN', label: t('system.localeZhCn') },
    { value: 'en_US', label: t('system.localeEnUs') },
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

  /** ========== 机构缓存管理 ========== */

  /** 获取上次登录的机构 ID */
  const getLastLoginOrg = () => {
    try {
      return uni.getStorageSync(LAST_LOGIN_ORG_KEY) || '';
    } catch (e) {
      return '';
    }
  };

  /** 设置上次登录的机构 */
  const setLastLoginOrg = (orgId, orgName = '') => {
    try {
      uni.setStorageSync(LAST_LOGIN_ORG_KEY, orgId);
      if (orgName) {
        uni.setStorageSync(LAST_LOGIN_ORG_NAME_KEY, orgName);
      }
      lastLoginOrgId.value = orgId;
    } catch (e) {
      console.log(e);
    }
  };

  /** 获取已访问过的机构列表 */
  const getVisitedOrgs = () => {
    try {
      const raw = uni.getStorageSync(VISITED_ORGS_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.log(e);
    }
    return [];
  };

  /** 添加到已访问机构列表 */
  const addToVisitedOrgs = (orgId, orgName = '') => {
    try {
      const list = getVisitedOrgs();
      const index = list.findIndex(item => item.orgId === orgId);
      if (index >= 0) {
        // 更新访问时间
        list[index].lastVisitTime = Date.now();
        if (orgName) {
          list[index].orgName = orgName;
        }
      } else {
        list.push({
          orgId,
          orgName: orgName || '',
          firstVisitTime: Date.now(),
          lastVisitTime: Date.now(),
        });
      }
      uni.setStorageSync(VISITED_ORGS_KEY, JSON.stringify(list));
    } catch (e) {
      console.log(e);
    }
  };

  /** 检查是否首次访问该机构 */
  const checkIsFirstVisitOrg = (orgId) => {
    const list = getVisitedOrgs();
    return !list.some(item => item.orgId === orgId);
  };

  /** ========== 登录流程实现 ========== */

  /** 解析 URL 参数，判断入口类型 */
  const parseUrlParams = () => {
    // 获取当前页面实例
    const pages = getCurrentPages();
    if (pages.length) {
      const currentPage = pages[pages.length - 1];
      const options = currentPage.options || currentPage.$page?.options || {};

      // 判断是否扫码进入
      isScanEntry.value = options.scanCode === 'true' || options.scanCode === true;

      // 获取目标机构信息
      targetOrgId.value = options.orgId || options.org_id || '';
      targetOrgName.value = options.orgName || options.org_name || '';

      console.log('URL 参数解析:', {
        isScanEntry: isScanEntry.value,
        targetOrgId: targetOrgId.value,
        targetOrgName: targetOrgName.value,
        options
      });
    }
  };

  /** 处理自动登录逻辑 */
  const handleAutoLogin = async () => {
    const token = uni.getStorageSync('token');
    if (!token) {
      return false;
    }

    try {
      uni.showLoading({ mask: true, title: $t('common.loading') });

      // 验证 token 有效性
      const res = await uni.$API.login.getMenuPermissions();
      uni.hideLoading();

      // token 有效，判断是否需要切换机构
      if (targetOrgId.value) {
        const lastOrg = getLastLoginOrg();

        if (lastOrg === targetOrgId.value) {
          // 同一机构，直接进入首页（状态1：AutoLogin）
          console.log('自动登录：同一机构，直接进入首页');
          uni.reLaunch({ url: '/pages/home/home' });
          return true;
        } else {
          // 不同机构，需要重新绑定
          console.log('自动登录：不同机构，需要重新绑定');
          uni.hideLoading();
          showSwitchOrgDialog.value = true;
          return false;
        }
      } else {
        // 无目标机构，直接进入首页
        uni.reLaunch({ url: '/pages/home/home' });
        return true;
      }
    } catch (err) {
      uni.hideLoading();
      // token 失效
      userStore.setUserInfo({});
      uni.removeStorageSync('token');
      console.log('自动登录失败:', err);
      return false;
    }
  };

  /** 处理扫码入口流程 */
  const handleScanEntryFlow = async () => {
    const isFirstVisit = checkIsFirstVisitOrg(targetOrgId.value);
    isFirstVisitOrg.value = isFirstVisit;

    if (isFirstVisit) {
      // 首次进入该机构，需要检查是否有账号
      // 由于 preLogin 接口会返回账号信息，我们暂时显示登录表单
      // 在登录时根据返回结果决定是注册还是绑定
      loginMode.value = 'login';
    } else {
      // 非首次进入
      const lastOrg = getLastLoginOrg();

      if (lastOrg === targetOrgId.value) {
        // 上次登录的就是此机构，尝试自动登录
        isAutoLoggingIn.value = true;
        const success = await handleAutoLogin();
        isAutoLoggingIn.value = false;

        if (!success) {
          // 自动登录失败，显示登录表单
          loginMode.value = 'login';
          showToast($t('system.loginAutoLoginFailed'), 'error');
        }
      } else {
        // 上次登录的是其他机构，需要重新绑定
        loginMode.value = 'bind';
      }
    }
  };

  /** 处理非扫码入口流程 */
  const handleNonScanEntryFlow = async () => {
    if (targetOrgId.value) {
      // 有目标机构
      const isFirstVisit = checkIsFirstVisitOrg(targetOrgId.value);
      isFirstVisitOrg.value = isFirstVisit;

      if (isFirstVisit) {
        // 首次进入，需要检查账号是否存在
        loginMode.value = 'login';
      } else {
        // 非首次进入
        const lastOrg = getLastLoginOrg();

        if (lastOrg === targetOrgId.value) {
          // 上次登录的就是此机构，尝试自动登录
          isAutoLoggingIn.value = true;
          const success = await handleAutoLogin();
          isAutoLoggingIn.value = false;

          if (!success) {
            loginMode.value = 'login';
            showToast($t('system.loginAutoLoginFailed'), 'error');
          }
        } else {
          // 上次登录的是其他机构，需要重新绑定
          loginMode.value = 'bind';
        }
      }
    } else {
      // 无目标机构，显示普通登录表单
      loginMode.value = 'login';

      // 检查是否有 token，尝试自动登录
      const token = uni.getStorageSync('token');
      if (token) {
        isAutoLoggingIn.value = true;
        const success = await handleAutoLogin();
        isAutoLoggingIn.value = false;
      }
    }
  };

  /** 登录成功后的处理 */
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

        // 记录登录机构
        const orgId = targetOrgId.value || res.data?.org?.uuid || res.data?.orgId || '';
        const orgName = targetOrgName.value || res.data?.org?.name || '';
        setLastLoginOrg(orgId, orgName);
        addToVisitedOrgs(orgId, orgName);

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
            title: $t('system.message'),
            content: $t('system.loginAccountLoggedIn'),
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
            url: '/pages/login/login',
          });
        }
      });
  };

  const getMenuPermissions = () => {
    uni.$API.login.getMenuPermissions().then(res => {
      const menuPermissions = res.data || [];
      userStore.setMenuPermissions && userStore.setMenuPermissions(menuPermissions);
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

  // 处理切换机构确认
  const handleConfirmSwitchOrg = () => {
    showSwitchOrgDialog.value = false;
    loginMode.value = 'bind';
  };

  /** 处理注册并登录（扫码入口无账号时） */
  const handleRegisterAndLogin = async () => {
    // 数据验证
    if (loginForm.loginName === '') {
      showToast($t('system.loginPleaseEnterAccount'));
      return;
    }
    if (loginForm.passWord === '') {
      showToast($t('system.loginPleaseEnterPassword'));
      return;
    }

    uni.showLoading({ mask: true, title: $t('common.loading') });

    try {
      const res = await uni.$API.login.registerAndBind({
        loginName: loginForm.loginName,
        password: loginForm.passWord,
        orgId: targetOrgId.value,
      });

      userStore.setUserInfo(res.data);
      uni.setStorageSync('token', res.data.token);
      persistRememberedCredentials();

      // 记录登录机构
      setLastLoginOrg(targetOrgId.value, targetOrgName.value);
      addToVisitedOrgs(targetOrgId.value, targetOrgName.value);

      uni.hideLoading();
      getMenuPermissions();
      uni.reLaunch({ url: '/pages/home/home' });
    } catch (err) {
      uni.hideLoading();
      const firstErr = err?.errors?.[0];
      showToast(firstErr?.errmsg || err?.message || '注册失败', 'error');
    }
  };

  /** 处理绑定并登录 */
  const handleBindAndLogin = async () => {
    // 数据验证
    if (loginForm.loginName === '') {
      showToast($t('system.loginPleaseEnterAccount'));
      return;
    }
    if (loginForm.passWord === '') {
      showToast($t('system.loginPleaseEnterPassword'));
      return;
    }

    uni.showLoading({ mask: true, title: $t('common.loading') });

    try {
      const res = await uni.$API.login.bindAccount({
        loginName: loginForm.loginName,
        password: loginForm.passWord,
        orgId: targetOrgId.value,
      });

      userStore.setUserInfo(res.data);
      uni.setStorageSync('token', res.data.token);
      persistRememberedCredentials();

      // 记录登录机构
      setLastLoginOrg(targetOrgId.value, targetOrgName.value);
      addToVisitedOrgs(targetOrgId.value, targetOrgName.value);

      uni.hideLoading();
      getMenuPermissions();
      uni.reLaunch({ url: '/pages/home/home' });
    } catch (err) {
      uni.hideLoading();
      const firstErr = err?.errors?.[0];
      showToast(firstErr?.errmsg || err?.message || '绑定失败', 'error');
    }
  };

  /** 普通登录流程 */
  const handleNormalLogin = async () => {
    // 数据检测
    if (loginForm.serviceConfig === '') {
      showToast($t('system.loginPleaseSelectServerConfig'));
      return;
    }
    if (loginForm.loginName === '') {
      showToast($t('system.loginPleaseEnterAccount'));
      return;
    }
    if (loginForm.passWord === '') {
      showToast($t('system.loginPleaseEnterPassword'));
      return;
    }

    uni.showLoading({
      mask: true,
      title: $t('common.loading'),
    });

    try {
      const res = await uni.$API.login.preLogin({
        loginName: loginForm.loginName,
        passWord: loginForm.passWord,
      });

      console.log('data', res);
      const data = res.data;

      // 判断是否有账号
      const hasAccount = data && (data.children?.length > 0);

      // 非扫码入口且首次进入该机构且无账号，拦截提示
      if (!isScanEntry.value && isFirstVisitOrg.value && targetOrgId.value && !hasAccount) {
        uni.hideLoading();
        showNoAccountDialog.value = true;
        return;
      }

      // 扫码入口且首次进入且无账号，切换到注册模式
      if (isScanEntry.value && isFirstVisitOrg.value && !hasAccount) {
        uni.hideLoading();
        loginMode.value = 'register';
        showToast('该机构暂无您的账号，请注册后登录', 'default');
        return;
      }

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
          uni.$toast($t('system.loginNoAvailableTenant'));
          uni.hideLoading();
        }
      }
    } catch (err) {
      showToast(err.message, 'false');
      uni.hideLoading();
    }
  };

  /** 主登录按钮点击处理 */
  const handleLogin = async () => {
    switch (loginMode.value) {
      case 'register':
        await handleRegisterAndLogin();
        break;
      case 'bind':
        await handleBindAndLogin();
        break;
      default:
        await handleNormalLogin();
        break;
    }
  };

  onMounted(async () => {
    loadServiceConfigListFromCache();
    applyServiceSelectionFromCache();

    // 恢复记住的账号密码
    const account = uni.getStorageSync(ACCOUNT_KEY) || '';
    const pwd = uni.getStorageSync(PASSWORD_KEY) || '';
    loginForm.loginName = account;
    loginForm.passWord = pwd;
    isRemember.value = !!(account || pwd);

    // 获取上次登录机构
    lastLoginOrgId.value = getLastLoginOrg();

    // 解析 URL 参数
    parseUrlParams();

    // 根据入口类型处理登录流程
    if (isScanEntry.value) {
      await handleScanEntryFlow();
    } else {
      await handleNonScanEntryFlow();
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
