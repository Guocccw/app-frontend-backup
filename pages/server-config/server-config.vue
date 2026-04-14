<template>
    <view class="service-config-container">
        <view class="serice-config-list-wrap">
            <view class="service-config-list">
                <view v-for="(item, index) in serviceConfigList" :key="item.id" class="service-config"
                    :class="{ border: index !== 0 }" @tap="openEditServerDialog(item)">
                    <view class="label">{{ $t('system.serviceConfigServiceAddress') }}</view>
                    <view class="ip">
                        {{ formatServerDisplay(item) }}
                        <up-icon name="arrow-right" size="30rpx"></up-icon>
                    </view>
                    <view class="name">
                        <template v-if="item.name">{{ item.name }}</template>
                    </view>
                    <up-button @tap.stop="testServerConnection(item, index)" class="connect">{{
                        $t('system.serviceConfigConnection') }}</up-button>
                </view>
            </view>
            <view class="add-service-btn" @tap="openAddServerDialog">
                <up-icon name="plus" color="#2979ff" size="24rpx"></up-icon>
                {{ $t('system.serviceConfigAddService') }}
            </view>
        </view>
        <view class="pattern-recognition-wrap" @tap="showDeviceModeDialog = true">
            <view class="left">
                <view class="label">{{ $t('system.serviceConfigDeviceMode') }}</view>
                <view class="name">{{ deviceModeText }}</view>
            </view>
            <up-icon name="arrow-right" size="30rpx"></up-icon>
        </view>
        <!-- 服务器地址设置弹框 -->
        <up-popup :show="showServerAddressDialog" mode="bottom" @close="closeServerAddressDialog">
            <view class="popup-content">
                <view class="popup-header">
                    <view class="popup-title">{{ $t('system.serviceConfigServerAddressLabel') }}</view>
                    <up-icon class="close" name="close" size="36rpx" color="#000"
                        @tap="closeServerAddressDialog"></up-icon>
                </view>
                <view class="dialog-content">
                    <u-form labelPosition="left" :labelStyle="inputLabelStyle" labelWidth="130rpx">
                        <u-form-item :label="$t('system.serviceConfigAddressLabel')" :borderBottom="true">
                            <u-input v-model="serverIp" border="none"
                                :placeholder="$t('system.serviceConfigPleaseEnterAddress')"
                                :placeholderStyle="inputPlaceHolderStyle" :customStyle="inputCustomStyle" />
                        </u-form-item>
                        <u-form-item :label="$t('system.serviceConfigPortLabel')" :borderBottom="true">
                            <u-input v-model="serverPort" border="none"
                                :placeholder="$t('system.serviceConfigPleaseEnterPort')"
                                :placeholderStyle="inputPlaceHolderStyle" :customStyle="inputCustomStyle" />
                        </u-form-item>
                    </u-form>
                </view>
                <view class="popup-footer">
                    <up-button color="#1456F0" :customStyle="{ height: '88rpx' }" @click="saveServerAddress"
                        class="footer-btn">{{ $t('system.serviceConfigSave') }}</up-button>
                </view>
            </view>
        </up-popup>

        <!-- 设备识别模式选择弹框 -->
        <up-popup :show="showDeviceModeDialog" mode="bottom" @close="showDeviceModeDialog = false">
            <view class="popup-content">
                <view class="popup-header">
                    <view class="popup-title">{{ $t('system.serviceConfigDeviceModeLabel') }}</view>
                    <up-icon class="close" name="close" size="36rpx" color="#000"
                        @click="showDeviceModeDialog = false"></up-icon>
                </view>
                <view class="dialog-content">
                    <view class="mode-wrap">
                        <up-radio-group v-model="selectedDeviceMode" iconPlacement="right" shape="circle"
                            labelSize="28rpx" labelColor="#333" placement="column" @change="onModeSelect">
                            <up-radio v-for="item in deviceModes" :key="item.value" :name="item.value"
                                :label="item.label" />
                        </up-radio-group>
                    </view>
                </view>
            </view>
        </up-popup>
    </view>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { $t } from '@/locale';
import { connectTesting } from '@/api/modules/login';
const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';
const serviceConfigList = ref([]);
// 页面状态
const showServerAddressDialog = ref(false);
const showDeviceModeDialog = ref(false);
const uToastRef = ref(null);
// form-item label样式
const inputLabelStyle = {
    color: '#666',
    fontSize: '28rpx'
}
// 输入框placeholder样式
const inputPlaceHolderStyle = {
    color: '#999',
    fontSize: '28rpx'
}
// 输入框样式
const inputCustomStyle = {
    color: '#666',
    fontSize: '28rpx'
}

/** 当前弹窗编辑的项 id，null 表示新增 */
const editingId = ref(null);
const serverName = ref('');

// 服务器配置
const serverIp = ref('');
const serverPort = ref('');

const formatServerDisplay = item => {
    if (item.serverIp && item.serverPort) {
        return `${item.serverIp}:${item.serverPort}`;
    }
    return item.ip || '';
};

const parseHostPort = raw => {
    if (!raw || typeof raw !== 'string') {
        return { host: '', port: '' };
    }
    const idx = raw.lastIndexOf(':');
    if (idx <= 0) {
        return { host: raw.trim(), port: '' };
    }
    return {
        host: raw.slice(0, idx).trim(),
        port: raw.slice(idx + 1).trim(),
    };
};

const normalizeListItem = row => {
    if (row.serverIp != null && row.serverPort != null) {
        return {
            ...row,
            ip: `${row.serverIp}:${row.serverPort}`,
        };
    }
    const { host, port } = parseHostPort(row.ip || '');
    return {
        ...row,
        serverIp: host,
        serverPort: port,
        ip: host && port ? `${host}:${port}` : row.ip || '',
    };
};

const persistServiceConfigList = () => {
    try {
        uni.setStorageSync(SERVICE_CONFIG_LIST_KEY, JSON.stringify(serviceConfigList.value));
    } catch (e) {
        console.log(e);
    }
};

const LEGACY_SERVICE_LIST_KEY = 'SERVICE_CONFIG_LIST_KEY';

const loadServiceConfigList = () => {
    try {
        let raw = uni.getStorageSync(SERVICE_CONFIG_LIST_KEY);
        if (raw == null || raw === '') {
            const legacy = uni.getStorageSync(LEGACY_SERVICE_LIST_KEY);
            if (legacy != null && legacy !== '') {
                raw = legacy;
                try {
                    uni.setStorageSync(SERVICE_CONFIG_LIST_KEY, typeof legacy === 'string' ? legacy : JSON.stringify(legacy));
                    uni.removeStorageSync(LEGACY_SERVICE_LIST_KEY);
                } catch (e) {
                    console.log(e);
                }
            }
        }
        if (raw == null || raw === '') {
            serviceConfigList.value = [];
            return;
        }
        const list = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(list) && list.length) {
            serviceConfigList.value = list.map(normalizeListItem);
        } else {
            serviceConfigList.value = [];
        }
    } catch (e) {
        console.log(e);
        serviceConfigList.value = [];
    }
};

const clearServerDialogForm = () => {
    serverName.value = '';
    serverIp.value = '';
    serverPort.value = '';
};

/** 新增：弹窗内全部为空 */
const openAddServerDialog = () => {
    editingId.value = null;
    clearServerDialogForm();
    showServerAddressDialog.value = true;
};

/** 编辑：带入当前项数据 */
const openEditServerDialog = item => {
    if (!item) {
        return;
    }
    const n = normalizeListItem(item);
    editingId.value = n.id;
    serverName.value = n.name || '';
    serverIp.value = n.serverIp || '';
    serverPort.value = n.serverPort || '';
    showServerAddressDialog.value = true;
};

/** 取消 / 关闭：不写入列表，清空草稿并恢复底部「当前配置」展示 */
const closeServerAddressDialog = () => {
    showServerAddressDialog.value = false;
    editingId.value = null;
    clearServerDialogForm();
    loadConfig();
};
// 设备识别模式
const deviceModes = [
    { label: $t('system.serviceConfigQrcode'), value: 'qrcode' },
    { label: 'RFID', value: 'rfid' }
]
const selectedDeviceMode = ref('qrcode');
const deviceModeText = computed(() => deviceModes.find(m => m.value === selectedDeviceMode.value)?.label);

/** 单选变化：打印当前选中项的 value（与 v-model 一致，如 qrcode / rfid） */
const onModeSelect = val => {
    console.log('[设备识别模式] 当前选中值:', val);
    nextTick(() => {
        showDeviceModeDialog.value = false;
    })
    uni.setStorageSync('deviceMode', val);
};

// 生命周期
onMounted(() => {
    loadServiceConfigList();
    loadConfig();
});

// 加载配置（设备模式等单项配置）
const loadConfig = () => {
    const deviceMode = uni.getStorageSync('deviceMode');
    selectedDeviceMode.value = deviceMode || 'qrcode';
};

// 保存服务器地址（列表项 + 本地缓存）
const saveServerAddress = () => {
    if (!serverIp.value.trim()) {
        uni.showToast({ title: $t('system.serviceConfigPleaseEnterAddress'), icon: 'none' });
        return;
    }
    if (!serverPort.value.trim()) {
        uni.showToast({ title: $t('system.serviceConfigPleaseEnterPort'), icon: 'none' });
        return;
    }

    const row = {
        id: editingId.value != null ? editingId.value : Date.now(),
        // name: serverName.value.trim(),
        name: `服务器${Math.random().toString(36).substring(2, 15)}`,
        serverIp: serverIp.value.trim(),
        serverPort: serverPort.value.trim(),
        ip: `${serverIp.value.trim()}:${serverPort.value.trim()}`,
    };

    if (editingId.value != null) {
        const idx = serviceConfigList.value.findIndex(x => x.id === editingId.value);
        if (idx !== -1) {
            serviceConfigList.value.splice(idx, 1, row);
        } else {
            serviceConfigList.value.push(row);
        }
    } else {
        serviceConfigList.value.push(row);
    }

    persistServiceConfigList();
    closeServerAddressDialog();
};

// 保存设备识别模式
const saveDeviceMode = () => {
    uni.setStorageSync('deviceModel', selectedDeviceMode.value)
    showDeviceModeDialog.value = false
    uni.showToast({ title: $t('common.saveSuccess'), icon: 'success' })
}

// 测试服务器连接（可传列表项，否则用当前表单）
const testServerConnection = (item, index) => {
    uni.showLoading({ title: `${$t('system.serviceConfigTesting')}...` });
    const { serverIp, serverPort } = item
    connectTesting({
        host: serverIp,
        port: serverPort,
    }).then(res => {
        console.log(res, 123);
        uni.hideLoading();
        if (res.status === 'success') {
            uni.showToast({ title: $t('system.serviceConfigTestSuccess'), icon: 'success' });
            const name = res.data.companyName;
            serviceConfigList.value[index].name = name;
            persistServiceConfigList();
        } else {
            uni.showToast({ title: $t('system.serviceConfigTestFail'), icon: 'none' });
        }
    })
    // let host = serverIp.value;
    // let port = serverPort.value;
    // const { serverIp, serverName } = item
    // if (item) {
    //     const n = normalizeListItem(item);
    //     host = n.serverIp;
    //     port = n.serverPort;
    // }
    // uni.showLoading({ title: '测试中...' });
    // setTimeout(() => {
    //     uni.hideLoading();
    //     uni.showToast({ title: '连接成功', icon: 'success' });
    // }, 1500);
};

// 返回登录页面
const goBack = () => {
    uni.navigateBack()
}
</script>

<!-- 子级 height:100% 依赖 page 有高度；APP 原生导航下与 100vh 区分，避免撑出双滚动 -->
<style lang="scss">
page {
    height: 100%;
    box-sizing: border-box;
}

/* #ifdef APP-PLUS */
page {
    min-height: 100%;
}

/* #endif */
</style>

<style lang="scss" scoped>
.service-config-container {
    box-sizing: border-box;
    width: 100%;
    min-height: 100%;
    height: 100%;
    display: flex;
    background: #F5F6FA;
    padding: 24rpx;
    flex-direction: column;
}

.serice-config-list-wrap {
    background: #fff;
    border-radius: 12rpx;
    padding: 0 32rpx;
}

.service-config-list {
    display: flex;
    flex-direction: column;
    gap: 32rpx;

    .service-config {
        display: flex;
        flex-direction: column;
        gap: 24rpx;
        padding: 24rpx 0 0;
        position: relative;

        &.border {
            border-top: 2rpx solid #EEE;
        }

        .label {
            font-size: 28rpx;
            color: #666;
        }

        .ip {
            display: flex;
            align-items: center;
            gap: 12rpx;
            font-size: 32rpx;
            color: #333;
        }

        .name {
            display: flex;
            align-items: center;
            height: 76rpx;
            padding: 0 24rpx;
            border-radius: 8rpx;
            background: #F8F8F8;
            font-size: 28rpx;
            color: #333;
        }

        .connect {
            position: absolute;
            right: 0;
            top: 52rpx;
            display: inline-flex;
            flex: 0 0 auto;
            width: auto !important;
            min-width: auto !important;
            max-width: none;
            padding: 0 24rpx;
            height: 56rpx;
            box-sizing: border-box;
            justify-content: center;
            align-items: center;
            border-radius: 8rpx;
            background: #1456F0;
            color: #fff;
            font-size: 28rpx;
        }
    }
}


.add-service-btn {
    display: flex;
    align-items: center;
    height: 92rpx;
    justify-content: flex-end;
    color: #1456f0;
    gap: 8rpx;
    font-size: 28rpx;
}

.pattern-recognition-wrap {
    background: #fff;
    border-radius: 12rpx;
    padding: 32rpx 40rpx 32rpx 32rpx;
    margin-top: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;

    .left {
        display: flex;
        flex-direction: column;
        gap: 24rpx;

        .label {
            color: #666;
            font-size: 28rpx;
        }

        .name {
            color: #333;
            font-size: 32rpx;
        }
    }
}

/* 弹出层样式 */
.popup-content {
    background-color: #fff;
    border-radius: 24rpx 24rpx 0 0;
    padding: 32rpx;
}

.popup-header {
    position: relative;
    margin-bottom: 32rpx;

    .popup-title {
        font-size: 32rpx;
        font-weight: bold;
        color: #000;
        text-align: center;
    }

    .close {
        position: absolute;
        top: 6rpx;
        right: 6rpx;
    }
}

.checkbox {
    width: 36rpx;
    height: 36rpx;
    border-radius: 36rpx;
    border: 2rpx solid #D7D7D7;
}

.popup-footer {
    display: flex;
    margin-top: 30rpx;
    padding-top: 20rpx;
}

.mode-wrap {
    padding: 36rpx 0 60rpx;
}

.footer-btn {
    flex: 1;
    margin-top: 150rpx;
}
</style>
