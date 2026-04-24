<template>
  <view class="rfid-management-container">
    <!-- 自定义导航栏 -->
    <custom-nav-bar title="RFID管理"></custom-nav-bar>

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

    <!-- 底部按钮区域：仅保留 NFC 录入 -->
    <view class="bottom-actions">
      <view class="nfc-add-btn" hover-class="nfc-add-btn-hover" :hover-start-time="0" :hover-stay-time="100"
        @tap="startNFCRead">
        {{ $t('device.addRfid') }}
      </view>
    </view>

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
import { onLoad, onUnload } from '@dcloudio/uni-app';
import { $t } from '@/locale/index.js';

// 页面参数
const deviceId = ref('');
const deviceCode = ref('');
const deviceName = ref('');

// 数据状态
const rfidList = ref([]);
const loading = ref(false);
const nfcReading = ref(false);

// NFC 相关状态（原生 Android API - ReaderMode）
let nfcNativeAdapter = null;
let nfcReaderCallback = null;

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
});

/**
 * 页面卸载时清理 NFC
 */
onUnload(() => {
  log('页面卸载，清理NFC状态');
  stopNFCDiscovery();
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
  log('开始加载RFID列表，deviceId:', deviceId.value);
  try {
    const res = await uni.$API.deviceCard.getRfidsByDevice(deviceId.value);
    log('RFID列表接口返回:', res);
    if (res.status === 'success') {
      rfidList.value = res.data || [];
      log('RFID列表加载成功，数量:', rfidList.value.length);
    } else {
      log('RFID列表加载失败，响应状态:', res.status);
    }
  } catch (error) {
    log('加载RFID列表异常:', error);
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
  log('点击删除RFID，item:', item);
  // TODO: 接入删除API
};

/**
 * 添加RFID绑定
 */
const handleAddRfid = async (cardNo) => {
  log('开始添加RFID绑定，cardNo:', cardNo);
  try {
    uni.showLoading({ title: $t('device.loading') });
    const res = await uni.$API.deviceCard.addRfidBinding(deviceId.value, cardNo);
    uni.hideLoading();
    log('添加RFID接口返回:', res);

    if (res.status === 'success') {
      uni.showToast({
        title: $t('device.addSuccess'),
        icon: 'success',
      });
      log('RFID添加成功，刷新列表');
      loadRfidList();
    } else {
      log('RFID添加失败，响应状态:', res.status);
    }
  } catch (error) {
    uni.hideLoading();
    log('添加RFID异常:', error);
    uni.showToast({
      title: $t('device.networkError'),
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
      uni.showToast({
        title: $t('device.nfcNotSupported'),
        icon: 'none',
      });
      return false;
    }

    const enabled = adapter.isEnabled();
    log('4. NFC是否已启用:', enabled);

    if (!enabled) {
      log('5. NFC未开启，弹出引导设置弹窗');
      uni.showModal({
        title: $t('device.nfcReadFail'),
        content: 'NFC功能未开启，是否前往设置开启？',
        confirmText: $t('device.confirm'),
        cancelText: $t('device.cancel'),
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
    uni.showToast({
      title: $t('device.nfcNotSupported'),
      icon: 'none',
    });
    return false;
  }
  // #endif

  // #ifndef APP-PLUS
  log('非APP环境，NFC不可用');
  uni.showToast({
    title: $t('device.nfcNotSupported'),
    icon: 'none',
  });
  return false;
  // #endif
};

/**
 * 开始NFC读取（使用 Android ReaderMode 回调方式，无需依赖 Intent）
 */
const startNFCRead = async () => {
  log('=== 用户点击NFC添加按钮 ===');
  // #ifdef APP-PLUS
  if (!checkNFCAvailable()) {
    log('NFC不可用，直接返回');
    return;
  }

  try {
    nfcReading.value = true;
    log('1. nfcReading 置为 true');

    const main = plus.android.runtimeMainActivity();
    const NfcAdapter = plus.android.importClass('android.nfc.NfcAdapter');

    nfcNativeAdapter = NfcAdapter.getDefaultAdapter(main);
    log('2. 获取原生 NfcAdapter 成功');

    // 导入 Tag 类，确保代理对象可调用方法
    plus.android.importClass('android.nfc.Tag');
    log('3. 导入 Tag 类成功');

    // 创建 ReaderCallback 回调
    nfcReaderCallback = plus.android.implements('android.nfc.NfcAdapter$ReaderCallback', {
      onTagDiscovered: function (tag) {
        log('=== onTagDiscovered 触发 ===');
        try {
          const rawId = tag.getId();
          log('rawId (原始):', rawId);

          // 将 byte[] 转为 HEX 字符串
          const bytes = [];
          for (let i = 0; i < rawId.length; i++) {
            const b = rawId[i] & 0xff;
            bytes.push(b.toString(16).padStart(2, '0').toUpperCase());
          }
          const tagId = bytes.join('');

          // 获取 TechList
          let techListStr = 'unknown';
          try {
            const techList = tag.getTechList();
            techListStr = Array.from(techList).join(', ');
          } catch (te) {
            log('获取 TechList 异常:', te);
          }

          log('=== NFC 读取结果 ===');
          log('标签ID (HEX):', tagId);
          log('TechList:', techListStr);
          log('===================');

          // 弹窗展示读取结果
          uni.showModal({
            title: 'NFC 读取成功',
            content: `标签ID: ${tagId}`,
            showCancel: false,
          });
        } catch (e) {
          log('解析NFC标签异常:', e);
          uni.showModal({
            title: 'NFC 读取异常',
            content: String(e),
            showCancel: false,
          });
        }

        // 清理 NFC 状态
        stopNFCDiscovery();
        nfcReading.value = false;
      },
    });
    log('4. ReaderCallback 创建成功');

    // 启用 ReaderMode（回调方式，不会触发 App Hide/Show）
    // FLAG: NFC_A=1 | NFC_B=2 | NFC_F=4 | NFC_V=8 | SKIP_NDEF_CHECK=128
    const flags = 1 | 2 | 4 | 8 | 128;
    nfcNativeAdapter.enableReaderMode(main, nfcReaderCallback, flags, null);
    log('5. enableReaderMode 已启用，等待贴卡...');
  } catch (error) {
    log('NFC初始化异常:', error);
    nfcReading.value = false;
    uni.showToast({
      title: $t('device.nfcNotSupported'),
      icon: 'none',
    });
  }
  // #endif

  // #ifdef H5 || MP-WEIXIN
  log('H5/小程序环境，NFC不支持');
  uni.showToast({
    title: $t('device.nfcNotSupported'),
    icon: 'none',
  });
  // #endif
};

/**
 * 停止NFC扫描（原生 Android ReaderMode）
 */
const stopNFCDiscovery = () => {
  log('调用 stopNFCDiscovery');
  // #ifdef APP-PLUS
  try {
    const main = plus.android.runtimeMainActivity();

    // 禁用 ReaderMode
    if (nfcNativeAdapter && nfcReaderCallback) {
      nfcNativeAdapter.disableReaderMode(main);
      log('disableReaderMode 已调用');
    }

    nfcNativeAdapter = null;
    nfcReaderCallback = null;
    log('NFC 资源已清理');
  } catch (e) {
    log('stopNFCDiscovery 异常:', e);
  }
  // #endif
};

/**
 * 取消NFC读取
 */
const cancelNFCRead = () => {
  log('用户取消NFC读取');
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
