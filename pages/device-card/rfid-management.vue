<template>
  <view class="rfid-management-container">
    <!-- 自定义导航栏 -->
    <custom-nav-bar :title="$t('device.rfidManagement')"></custom-nav-bar>

    <!-- 页面内容 -->
    <view class="page-content">
      <!-- 设备信息卡片 -->
      <view class="device-info-card">
        <view class="info-row">
          <view class="info-label">{{ $t('device.deviceCode') }}</view>
          <view class="info-value">{{ deviceCode }}</view>
        </view>
        <view class="info-row">
          <view class="info-label">{{ $t('device.deviceName') }}</view>
          <view class="info-value">{{ deviceName }}</view>
        </view>
      </view>

      <!-- RFID列表区域 -->
      <view class="rfid-list-section">
        <view class="section-header">
          <text class="section-title">{{ $t('device.boundRfid') }}</text>
          <text v-if="rfidList.length > 0" class="section-count">({{ rfidList.length }}/3)</text>
        </view>

        <!-- 加载状态 -->
        <view v-if="loading" class="loading-wrap">
          <u-loading-icon size="48rpx"></u-loading-icon>
          <text class="loading-text">{{ $t('common.loadingMore') }}</text>
        </view>

        <!-- 空状态 -->
        <view v-else-if="rfidList.length === 0" class="empty-wrap">
          <u-empty :text="$t('device.noRfid')" mode="list"></u-empty>
        </view>

        <!-- RFID列表 -->
        <view v-if="rfidList.length > 0" class="rfid-list">
          <view v-for="item in rfidList" :key="item.id" class="rfid-item" hover-class="item-hover" :hover-start-time="0"
            :hover-stay-time="100">
            <view class="rfid-icon">
              <text class="icon-text">💳</text>
            </view>
            <view class="rfid-info">
              <view class="card-no">{{ item.cardNo }}</view>
            </view>
            <view class="unbind-btn" hover-class="unbind-btn-hover" :hover-start-time="0" :hover-stay-time="100"
              @tap="handleUnbind(item)">
              {{ $t('device.unbind') }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部NFC读取提示区域（固定） -->
    <view class="nfc-fixed-bar" :class="{ 'nfc-reading': nfcReading }">
      <view class="nfc-icon">
        <text class="nfc-symbol">📡</text>
      </view>
      <view class="nfc-hint-content">
        <text class="nfc-hint-title">{{ $t('device.nfcPleaseNearPhone') }}</text>
        <text class="nfc-hint-desc">{{ $t('device.nfcAutoBindAfterRead') }}</text>
      </view>
    </view>

    <!-- 全局确认弹窗 -->
    <custom-global-modal />
  </view>
</template>

<script setup>
const { t } = useI18n();
import {
  computed,
  ref,
} from 'vue';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import { useI18n } from 'vue-i18n';
// #ifdef APP-HARMONY
import { getHarmonyNfcStatus, openHarmonyNfcSettings } from '@/utils/harmony-api.js';
// #endif

// 页面参数
const deviceId = ref('');
const deviceCode = ref('');
const deviceName = ref('');

// 数据状态
const rfidList = ref([]);
const loading = ref(false);
const nfcReading = ref(false);

const boundTokens = computed(() => rfidList.value.map(item => item.cardNo).filter(Boolean));

// NFC 相关状态
let nfcNativeAdapter = null;
let nfcReaderCallback = null;
let __nfcTagHandler = null;

/**
 * 统一日志输出（带前缀，方便过滤）
 */
const log = (label, data) => {
  const prefix = '[RFID-NFC]';
  if (data !== undefined) {
    console.log(prefix, label, data);
  } else {
    console.log(prefix, label);
  }
};

/**
 * 页面加载回调
 */
onLoad((options) => {
  if (options) {
    deviceId.value = options.deviceId || '';
    deviceCode.value = decodeURIComponent(options.deviceCode || '');
    deviceName.value = decodeURIComponent(options.deviceName || '');
    loadRfidList();
  }

  // NFC 标签读取事件处理器
  __nfcTagHandler = (tagId) => {
    log('=== NFC读取成功 ===');
    log('TagID:', tagId);
    log('===================');

    // 检查是否已绑定
    if (boundTokens.value.includes(tagId)) {
      showNoticeModal({
        title: t('device.rfidAlreadyBound'),
        icon: 'none',
      });
      return;
    }

    // 检查数量限制
    if (boundTokens.value.length >= 3) {
      showNoticeModal({
        title: t('device.rfidMaxBindLimit'),
        icon: 'none',
      });
      return;
    }

    // 直接调用绑定接口
    handleBindRfid(tagId);
  };

  // 注册 NFC 事件监听
  uni.$on('nfc-tag', __nfcTagHandler);

  // 页面加载时自动启动 NFC 读取
  startNFCRead();
});

/**
 * 页面卸载时清理 NFC
 */
onUnload(() => {
  log('页面卸载，清理NFC状态');
  stopNFCDiscovery();
  if (__nfcTagHandler) {
    uni.$off('nfc-tag', __nfcTagHandler);
    __nfcTagHandler = null;
  }
});

/**
 * 加载RFID绑定列表
 */
const loadRfidList = async () => {
  if (!deviceId.value) return;

  loading.value = true;
  log('开始加载设备详情，deviceId:', deviceId.value);
  try {
    const res = await uni.$API.deviceCard.getEquipmentDetail(deviceId.value);
    log('设备详情接口返回:', res);
    if (res.status === 'success') {
      const deviceData = res.data || {};
      const rfid = deviceData.rfid;
      const rfidStatus = deviceData.rfidStatus;

      log('设备RFID信息:', { rfid, rfidStatus });

      if (rfid) {
        const rfidArray = rfid.split(',').map(r => r.trim()).filter(r => r);
        rfidList.value = rfidArray.map((cardNo, index) => ({
          id: `${deviceId.value}_${index}`,
          cardNo: cardNo,
          status: rfidStatus || 'UNKNOWN'
        }));
        log('RFID列表加载成功，数量:', rfidList.value.length);
      } else {
        rfidList.value = [];
        log('设备未绑定RFID');
      }
    } else {
      log('设备详情加载失败，响应状态:', res.status);
    }
  } catch (error) {
    log('加载设备详情异常:', error);
    showNoticeModal({
      title: t('device.networkError'),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
};

/**
 * 绑定RFID到设备
 */
const handleBindRfid = async (rfidValue) => {
  log('开始绑定RFID,rfidValue:', rfidValue);
  try {
    uni.showLoading({ title: t('device.rfidBinding') });

    // 合并已绑定的和新读取的RFID
    const allTokens = [...boundTokens.value, rfidValue];
    const allValue = allTokens.join(',');

    const res = await uni.$API.deviceCard.bindRfid(deviceId.value, allValue);
    uni.hideLoading();
    log('绑定RFID接口返回:', res);

    if (res.status === 'success') {
      showNoticeModal({
        title: t('device.bindSuccess'),
        icon: 'success',
      });
      log('绑定RFID成功,刷新列表');
      loadRfidList();
    } else {
      log('绑定RFID失败,响应状态:', res.status);
      const errmsg = res?.errors?.[0]?.errmsg || res?.message;
      showNoticeModal({
        title: errmsg || t('device.bindFail'),
        icon: 'none',
      });
    }
  } catch (error) {
    uni.hideLoading();
    log('绑定RFID异常:', error);
    const payload = error?.data || error?.response?.data || error;
    const errmsg = payload?.errors?.[0]?.errmsg || payload?.message;
    showNoticeModal({
      title: errmsg || t('device.networkError'),
      icon: 'none',
    });
  }
};

/**
 * 解绑RFID
 */
const handleUnbind = async (item) => {
  log('点击解绑RFID,item:', item);

  const res = await showConfirmModal({
    title: t('device.unbindConfirmTitle'),
    content: t('device.unbindConfirmContentWithCard', { cardNo: item.cardNo }),
    cancelText: t('common.cancel'),
    confirmText: t('common.confirm'),
  });

  if (res.confirm) {
    await handleUnbindRfid(item.cardNo);
  }
};

/**
 * 解绑RFID（支持部分解绑）
 */
const handleUnbindRfid = async (cardNo) => {
  log('开始解绑RFID,cardNo:', cardNo);
  try {
    uni.showLoading({ title: t('device.rfidUnbinding') });

    const currentBoundTokens = boundTokens.value;
    log('当前绑定的RFID列表:', currentBoundTokens);

    const remaining = currentBoundTokens.filter(t => t !== cardNo);
    log('解绑后剩余的RFID列表:', remaining);

    let res;
    if (remaining.length > 0) {
      const remainingValue = remaining.join(',');
      log('调用绑定接口更新为剩余RFID:', remainingValue);
      res = await uni.$API.deviceCard.bindRfid(deviceId.value, remainingValue);
    } else {
      log('调用解绑接口清空所有RFID');
      res = await uni.$API.deviceCard.unbindRfid(deviceId.value);
    }

    uni.hideLoading();
    log('解绑RFID接口返回:', res);

    if (res.status === 'success') {
      showNoticeModal({
        title: t('device.unbindSuccess'),
        icon: 'success',
      });
      log('RFID解绑成功,刷新列表');
      loadRfidList();
    } else {
      log('RFID解绑失败,响应状态:', res.status);
      showNoticeModal({
        title: res.message || t('device.unbindFail'),
        icon: 'none',
      });
    }
  } catch (error) {
    uni.hideLoading();
    log('解绑RFID异常:', error);
    showNoticeModal({
      title: t('device.networkError'),
      icon: 'none',
    });
  }
};

/**
 * 检查NFC是否可用
 */
const checkNFCAvailable = () => {
  log('=== 开始检查NFC可用性 ===');
  // #ifdef APP-PLUS
  try {
    const main = plus.android.runtimeMainActivity();
    log('1. 获取 runtimeMainActivity 成功');

    const NfcAdapter = plus.android.importClass('android.nfc.NfcAdapter');
    log('2. 导入 NfcAdapter 成功');

    const adapter = NfcAdapter.getDefaultAdapter(main);
    log('3. 获取默认NFC适配器结果:', adapter ? '成功' : 'null（设备不支持NFC）');

    if (!adapter) {
      showNoticeModal({
        title: t('device.nfcNotSupported'),
        icon: 'none',
      });
      return false;
    }

    const enabled = adapter.isEnabled();
    log('4. NFC是否已启用:', enabled);

    if (!enabled) {
      log('5. NFC未开启，弹出引导设置弹窗');
      uni.showModal({
        title: t('device.nfcDisabledTitle'),
        content: t('device.nfcDisabledContent'),
        confirmText: t('device.nfcGoSettings'),
        cancelText: t('common.cancel'),
        success: (res) => {
          log('6. NFC设置弹窗用户选择:', res.confirm ? '确认去设置' : '取消');
          if (res.confirm) {
            const Intent = plus.android.importClass('android.content.Intent');
            const Settings = plus.android.importClass('android.provider.Settings');
            const intent = new Intent(Settings.ACTION_NFC_SETTINGS);
            main.startActivity(intent);
          }
        },
      });
      return false;
    }

    log('7. NFC检查通过，可用');
    return true;
  } catch (e) {
    log('NFC检查异常:', e);
    showNoticeModal({
      title: t('device.nfcNotSupported'),
      icon: 'none',
    });
    return false;
  }
  // #endif

  // #ifdef APP-HARMONY
  // 鸿蒙走 harmony-api（UTS ReaderMode），勿直引 uni_modules
  try {
    const status = getHarmonyNfcStatus();
    log('鸿蒙 NFC 状态:', status);
    if (!status.supported) {
      showNoticeModal({
        title: t('device.nfcNotSupported'),
        icon: 'none',
      });
      return false;
    }
    if (!status.enabled) {
      uni.showModal({
        title: t('device.nfcDisabledTitle'),
        content: t('device.nfcDisabledContent'),
        confirmText: t('device.nfcGoSettings'),
        cancelText: t('common.cancel'),
        success: (res) => {
          if (res.confirm) {
            openHarmonyNfcSettings();
          }
        },
      });
      return false;
    }
    return true;
  } catch (e) {
    log('鸿蒙 NFC 检查异常:', e);
    showNoticeModal({
      title: t('device.nfcNotSupported'),
      icon: 'none',
    });
    return false;
  }
  // #endif

  // #ifndef APP-PLUS || APP-HARMONY
  log('非APP环境，NFC不可用');
  showNoticeModal({
    title: t('device.nfcNotSupported'),
    icon: 'none',
  });
  return false;
  // #endif
};

/**
 * 开始NFC读取
 */
const startNFCRead = async () => {
  log('=== 启动NFC读取 ===');
  // #ifdef APP-PLUS || APP-HARMONY
  if (!checkNFCAvailable()) {
    log('NFC不可用，直接返回');
    return;
  }

  nfcReading.value = true;
  log('nfcReading 置为 true,等待贴卡...');
  // #endif

  // #ifdef H5 || MP-WEIXIN
  log('H5/小程序环境，NFC不支持');
  showNoticeModal({
    title: t('device.nfcNotSupported'),
    icon: 'none',
  });
  // #endif
};

/**
 * 停止NFC扫描
 */
const stopNFCDiscovery = () => {
  log('调用 stopNFCDiscovery');
  nfcReading.value = false;
  nfcNativeAdapter = null;
  nfcReaderCallback = null;
};
</script>

<style lang="scss" scoped>
.rfid-management-container {
  min-height: 100vh;
  background: $appBgColor;
  padding-bottom: calc(180rpx + env(safe-area-inset-bottom));
}

/* 页面内容 */
.page-content {
  flex: 1;
  padding: 16rpx 16rpx;
}

/* 设备信息卡片 */
.device-info-card {
  background: $appLightBgColor;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
}

.info-row {
  display: flex;
  align-items: flex-start;
  padding: 16rpx 0;

  &:not(:last-child) {
    border-bottom: 2rpx solid $borderLightColor;
  }
}

.info-label {
  flex-shrink: 0;
  width: 160rpx;
  font-size: 28rpx;
  color: $selectColor;
}

.info-value {
  flex: 1;
  font-size: 28rpx;
  color: $textColor;
  word-break: break-all;
}

/* RFID列表区域 */
.rfid-list-section {
  background: $appLightBgColor;
  border-radius: 24rpx;
  padding: 32rpx;
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
}

.section-count {
  font-size: 28rpx;
  color: $textLighterColor;
  margin-left: 8rpx;
}

/* 加载状态 */
.loading-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 0;
}

.loading-text {
  font-size: 26rpx;
  color: $textLighterColor;
  margin-top: 16rpx;
}

/* 空状态 */
.empty-wrap {
  padding: 60rpx 0;
}

/* RFID列表 */
.rfid-list {
  display: flex;
  flex-direction: column;
}

.rfid-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 0;
  border-bottom: 2rpx solid $borderLightColor;

  &:last-child {
    border-bottom: none;
  }
}

.rfid-icon {
  flex-shrink: 0;
  width: 60rpx;
  height: 60rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-text {
  font-size: 32rpx;
}

.rfid-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.card-no {
  font-size: 28rpx;
  font-family: monospace;
  color: $textColor;
  letter-spacing: 1rpx;
}

.rfid-status {
  font-size: 22rpx;
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  display: inline-block;
  align-self: flex-start;
}

.status-bound {
  background: rgba(82, 196, 26, 0.1);
  color: #52c41a;
}

.status-unbound {
  background: rgba(250, 173, 20, 0.1);
  color: #faad14;
}

.status-unknown {
  background: rgba(191, 191, 191, 0.1);
  color: #bfbfbf;
}

.unbind-btn {
  flex-shrink: 0;
  padding: 12rpx 24rpx;
  font-size: 26rpx;
  color: #ff4d4f;
  border-radius: 8rpx;
}

.unbind-btn-hover {
  background: rgba(255, 77, 79, 0.1);
}

/* 底部NFC固定提示条 */
.nfc-fixed-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  background: $appLightBgColor;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  display: flex;
  align-items: center;
  gap: 24rpx;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  box-sizing: border-box;
  pointer-events: none;

  &.nfc-reading {
    background: linear-gradient(135deg, #e6f7ff 0%, #bae7ff 100%);
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {

  0%,
  100% {
    box-shadow: 0 -2rpx 16rpx rgba(0, 111, 255, 0.2);
  }

  50% {
    box-shadow: 0 -2rpx 24rpx rgba(0, 111, 255, 0.4);
  }
}

.nfc-icon {
  flex-shrink: 0;
  width: 80rpx;
  height: 80rpx;
  background: $mainColor;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nfc-symbol {
  font-size: 40rpx;
  filter: brightness(0) invert(1);
}

.nfc-hint-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.nfc-hint-title {
  font-size: 30rpx;
  font-weight: 600;
  color: $textColor;
}

.nfc-hint-desc {
  font-size: 24rpx;
  color: $textLighterColor;
}

/* 按压效果 */
.item-hover {
  opacity: 0.7;
}
</style>
