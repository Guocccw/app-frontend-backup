<template>
  <view class="rfid-management-container">
    <!-- 自定义导航栏 -->
    <view class="custom-navbar">
      <view class="navbar-content">
        <view class="back-btn" hover-class="item-hover" :hover-start-time="0" :hover-stay-time="100" @tap="goBack">
          <u-icon name="arrow-left" size="40rpx" color="#333"></u-icon>
        </view>
        <view class="navbar-title">{{ $t('device.rfidManagement') }}</view>
        <view class="placeholder"></view>
      </view>
    </view>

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
          <text class="section-count">({{ rfidList.length }})</text>
        </view>

        <!-- 加载状态 -->
        <view v-if="loading" class="loading-wrap">
          <u-loading-icon size="48rpx"></u-loading-icon>
          <text class="loading-text">{{ $t('device.loading') }}</text>
        </view>

        <!-- 空状态 -->
        <view v-else-if="rfidList.length === 0" class="empty-wrap">
          <u-empty :text="$t('device.noRfid')" mode="list"></u-empty>
        </view>

        <!-- RFID列表 -->
        <view v-else class="rfid-list">
          <view v-for="item in rfidList" :key="item.id" class="rfid-item" hover-class="item-hover" :hover-start-time="0"
            :hover-stay-time="100">
            <view class="rfid-info">
              <view class="card-no">{{ item.cardNo }}</view>
              <view class="bind-time">{{ item.createdTime }}</view>
            </view>
            <view class="delete-btn" hover-class="delete-btn-hover" :hover-start-time="0" :hover-stay-time="100"
              @tap="handleDelete(item)">
              {{ $t('device.delete') }}
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部按钮区域 -->
    <view class="bottom-actions">
      <view class="manual-input-btn" hover-class="btn-hover" :hover-start-time="0" :hover-stay-time="100"
        @tap="showManualInput">
        {{ $t('device.manualInput') }}
      </view>
      <view class="nfc-add-btn" hover-class="nfc-add-btn-hover" :hover-start-time="0" :hover-stay-time="100"
        @tap="startNFCRead">
        {{ $t('device.addRfid') }}
      </view>
    </view>

    <!-- 手动输入弹窗 -->
    <u-popup :show="showManualPopup" mode="bottom" round="24" @close="closeManualPopup">
      <view class="popup-content">
        <view class="popup-header">
          <view class="popup-title">{{ $t('device.manualInput') }}</view>
          <u-icon class="close-icon" name="close" size="36rpx" color="#999" @tap="closeManualPopup"></u-icon>
        </view>
        <view class="popup-body">
          <u-input v-model="manualCardNo" :placeholder="$t('device.inputCardNo')" border="surround"
            :customStyle="inputStyle" clearable></u-input>
        </view>
        <view class="popup-footer">
          <view class="cancel-btn" hover-class="btn-hover" :hover-start-time="0" :hover-stay-time="100"
            @tap="closeManualPopup">
            {{ $t('device.cancel') }}
          </view>
          <view class="confirm-btn" hover-class="btn-hover" :hover-start-time="0" :hover-stay-time="100"
            @tap="handleManualAdd">
            {{ $t('device.confirm') }}
          </view>
        </view>
      </view>
    </u-popup>

    <!-- NFC读取中遮罩 -->
    <view v-if="nfcReading" class="nfc-reading-mask" @tap="cancelNFCRead">
      <view class="nfc-reading-content" @tap.stop>
        <u-loading-icon size="80rpx" color="#006fff"></u-loading-icon>
        <view class="nfc-reading-text">{{ $t('device.nfcReading') }}</view>
        <view class="nfc-cancel-btn" hover-class="btn-hover" :hover-start-time="0" :hover-stay-time="100"
          @tap="cancelNFCRead">
          {{ $t('device.cancel') }}
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { $t } from '@/locale/index.js';

// 页面参数
const deviceId = ref('');
const deviceCode = ref('');
const deviceName = ref('');

// 数据状态
const rfidList = ref([]);
const loading = ref(false);
const nfcReading = ref(false);
const showManualPopup = ref(false);
const manualCardNo = ref('');

// NFC适配器实例
let nfcAdapter = null;

// 输入框样式
const inputStyle = {
  height: '88rpx',
  fontSize: '28rpx',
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
});

/**
 * 返回上一页
 */
const goBack = () => {
  uni.navigateBack();
};

/**
 * 加载RFID绑定列表
 */
const loadRfidList = async () => {
  if (!deviceId.value) return;

  loading.value = true;
  try {
    const res = await uni.$API.deviceCard.getRfidsByDevice(deviceId.value);
    if (res.status === 'success') {
      rfidList.value = res.data || [];
    }
  } catch (error) {
    console.error('加载RFID列表失败:', error);
    uni.showToast({
      title: $t('device.networkError'),
      icon: 'none',
    });
  } finally {
    loading.value = false;
  }
};

/**
 * 删除RFID绑定
 */
const handleDelete = (item) => {
  uni.showModal({
    title: $t('device.confirm'),
    content: $t('device.deleteConfirm'),
    confirmColor: '#ff4d4f',
    success: async (res) => {
      if (res.confirm) {
        try {
          uni.showLoading({ title: $t('device.loading') });
          const result = await uni.$API.deviceCard.deleteRfidBinding(item.id);
          uni.hideLoading();

          if (result.status === 'success') {
            uni.showToast({
              title: $t('device.deleteSuccess'),
              icon: 'success',
            });
            loadRfidList();
          }
        } catch (error) {
          uni.hideLoading();
          console.error('删除RFID失败:', error);
          uni.showToast({
            title: $t('device.networkError'),
            icon: 'none',
          });
        }
      }
    },
  });
};

/**
 * 显示手动输入弹窗
 */
const showManualInput = () => {
  manualCardNo.value = '';
  showManualPopup.value = true;
};

/**
 * 关闭手动输入弹窗
 */
const closeManualPopup = () => {
  showManualPopup.value = false;
  manualCardNo.value = '';
};

/**
 * 手动添加RFID
 */
const handleManualAdd = async () => {
  const cardNo = manualCardNo.value.trim();
  if (!cardNo) {
    uni.showToast({
      title: $t('device.cardNoEmpty'),
      icon: 'none',
    });
    return;
  }

  await handleAddRfid(cardNo);
};

/**
 * 添加RFID绑定
 */
const handleAddRfid = async (cardNo) => {
  try {
    uni.showLoading({ title: $t('device.loading') });
    const res = await uni.$API.deviceCard.addRfidBinding(deviceId.value, cardNo);
    uni.hideLoading();

    if (res.status === 'success') {
      uni.showToast({
        title: $t('device.addSuccess'),
        icon: 'success',
      });
      closeManualPopup();
      loadRfidList();
    }
  } catch (error) {
    uni.hideLoading();
    console.error('添加RFID失败:', error);
    uni.showToast({
      title: $t('device.networkError'),
      icon: 'none',
    });
  }
};

/**
 * 开始NFC读取
 */
const startNFCRead = async () => {
  // #ifdef APP-PLUS
  try {
    nfcReading.value = true;

    // 初始化NFC适配器
    nfcAdapter = uni.getNFCAdapter();

    // 监听NFC消息
    nfcAdapter.onDiscovered((res) => {
      if (res && res.id) {
        // 将标签ID转为十六进制字符串
        const tagId = Array.from(new Uint8Array(res.id))
          .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
          .join('');

        nfcReading.value = false;
        uni.showToast({
          title: $t('device.nfcReadSuccess'),
          icon: 'success',
        });
        handleAddRfid(tagId);
        stopNFCDiscovery();
      }
    });

    // 启动NFC扫描
    nfcAdapter.startDiscovery({
      success: () => {
        console.log('NFC discovery started');
      },
      fail: (err) => {
        console.error('NFC启动失败:', err);
        nfcReading.value = false;
        uni.showToast({
          title: $t('device.nfcReadFail'),
          icon: 'none',
        });
      },
    });
  } catch (error) {
    console.error('NFC初始化失败:', error);
    nfcReading.value = false;
    // 如果NFC不可用，降级为手动输入
    uni.showToast({
      title: $t('device.nfcNotSupported'),
      icon: 'none',
    });
    showManualInput();
  }
  // #endif

  // #ifdef H5 || MP-WEIXIN
  // H5/小程序环境：降级为手动输入
  uni.showToast({
    title: $t('device.nfcNotSupported'),
    icon: 'none',
  });
  showManualInput();
  // #endif
};

/**
 * 停止NFC扫描
 */
const stopNFCDiscovery = () => {
  // #ifdef APP-PLUS
  if (nfcAdapter) {
    try {
      nfcAdapter.stopDiscovery();
    } catch (e) {
      console.error('停止NFC失败:', e);
    }
    nfcAdapter = null;
  }
  // #endif
};

/**
 * 取消NFC读取
 */
const cancelNFCRead = () => {
  nfcReading.value = false;
  stopNFCDiscovery();
};
</script>

<style lang="scss" scoped>
.rfid-management-container {
  min-height: 100vh;
  background: $appBgColor;
  padding-bottom: calc(180rpx + env(safe-area-inset-bottom));
}

/* 自定义导航栏 */
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: $appLightBgColor;
  padding-top: calc(var(--status-bar-height) + 24rpx);
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 88rpx;
  padding: 0 32rpx;
}

.back-btn {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.navbar-title {
  font-size: 34rpx;
  font-weight: 600;
  color: $textColor;
}

.placeholder {
  width: 72rpx;
}

/* 页面内容 */
.page-content {
  padding: calc(var(--status-bar-height) + 112rpx + 24rpx) 24rpx 24rpx;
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
  justify-content: space-between;
  padding: 24rpx 0;
  border-bottom: 2rpx solid $borderLightColor;

  &:last-child {
    border-bottom: none;
  }
}

.rfid-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.card-no {
  font-size: 30rpx;
  font-family: monospace;
  color: $textColor;
  letter-spacing: 1rpx;
}

.bind-time {
  font-size: 24rpx;
  color: $textLighterColor;
}

.delete-btn {
  flex-shrink: 0;
  padding: 12rpx 24rpx;
  font-size: 26rpx;
  color: #ff4d4f;
  border-radius: 8rpx;
}

.delete-btn-hover {
  background: rgba(255, 77, 79, 0.1);
}

/* 底部按钮区域 */
.bottom-actions {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background: $appLightBgColor;
  padding: 24rpx 32rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.05);
}

.manual-input-btn {
  text-align: center;
  font-size: 28rpx;
  color: $mainColor;
  padding: 16rpx 0;
}

.nfc-add-btn {
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: $mainColor;
  border-radius: 44rpx;
  font-size: 32rpx;
  color: $appLightBgColor;
  font-weight: 500;
}

.nfc-add-btn-hover {
  opacity: 0.85;
}

/* 手动输入弹窗 */
.popup-content {
  background: $appLightBgColor;
  border-radius: 24rpx 24rpx 0 0;
  padding: 32rpx;
}

.popup-header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 32rpx;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
}

.close-icon {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
}

.popup-body {
  margin-bottom: 32rpx;
}

.popup-footer {
  display: flex;
  gap: 24rpx;
}

.cancel-btn,
.confirm-btn {
  flex: 1;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 44rpx;
  font-size: 30rpx;
}

.cancel-btn {
  background: $appBgColor;
  color: $selectColor;
}

.confirm-btn {
  background: $mainColor;
  color: $appLightBgColor;
}

.btn-hover {
  opacity: 0.8;
}

/* NFC读取中遮罩 */
.nfc-reading-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.nfc-reading-content {
  background: $appLightBgColor;
  border-radius: 24rpx;
  padding: 60rpx 80rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.nfc-reading-text {
  font-size: 32rpx;
  color: $textColor;
  margin-top: 32rpx;
}

.nfc-cancel-btn {
  margin-top: 40rpx;
  padding: 16rpx 48rpx;
  font-size: 28rpx;
  color: $mainColor;
  border: 2rpx solid $mainColor;
  border-radius: 40rpx;
}

/* 按压效果 */
.item-hover {
  opacity: 0.7;
}
</style>
