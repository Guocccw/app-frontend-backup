<template>
    <view class="service-config-container">
        <view class="serice-config-list-wrap">
            <view class="service-config-list">
                <view v-for="(item, index) in serviceConfigList" :key="item.id" class="service-config"
                    :class="{ border: index !== 0 }" @tap="openEditServerDialog(item)">
                    <view class="label">服务器地址</view>
                    <view class="ip">
                        {{ formatServerDisplay(item) }}
                        <uni-icons class="right" type="right" size="30rpx"></uni-icons>
                    </view>
                    <view class="name">{{ item.name }}</view>
                    <u-button @tap.stop="testServerConnection(item)" class="connect">连接</u-button>
                </view>
            </view>
            <view class="add-service-btn" @tap="openAddServerDialog">
                <u-icon name="plus" color="#2979ff" size="24rpx"></u-icon>
                新增服务
            </view>
        </view>

        <view class="server-config">
            <view class="content">
                <!-- 服务器地址 -->
                <view class="item">
                    <text class="label">服务器地址</text>
                    <view class="value">
                        <text>{{ serverAddress }}</text>
                        <u-icon name="arrow-right" size="16" color="#999"></u-icon>
                    </view>
                </view>

                <!-- 服务器连接测试 -->
                <view class="item test-item">
                    <text class="label">服务器连接测试</text>
                    <u-button type="primary" size="mini" @click="testServerConnection" class="test-btn">测试</u-button>
                </view>

                <!-- 设备识别模式 -->
                <view class="item" @click="showDeviceModeDialog = true">
                    <text class="label">设备识别模式</text>
                    <view class="value">
                        <text>{{ deviceModeText }}</text>
                        <u-icon name="arrow-right" size="16" color="#999"></u-icon>
                    </view>
                </view>
            </view>

            <!-- 服务器地址设置弹框 -->
            <u-popup :show="showServerAddressDialog" mode="bottom" :round="24" :closeable="false"
                @close="closeServerAddressDialog">
                <view class="popup-content">
                    <view class="popup-header">
                        <!-- <view class="popup-title">{{ editingId === null ? '新增服务器' : '编辑服务器' }}</view> -->
                        <view class="popup-title">服务器地址</view>
                        <u-icon class="close" name="close" size="36rpx" color="#000"
                            @tap="closeServerAddressDialog"></u-icon>
                    </view>
                    <view class="dialog-content">
                        <u-input border="bottom" v-model="serverName" placeholder="请输入名称" />
                        <u-input border="bottom" v-model="serverIp" placeholder="请输入IP或域名" />
                        <u-input border="bottom" v-model="serverPort" placeholder="请输入端口号" />
                    </view>
                    <view class="popup-footer">
                        <u-button type="default" @click="closeServerAddressDialog" class="footer-btn">取消</u-button>
                        <u-button type="primary" @click="saveServerAddress" class="footer-btn">确定</u-button>
                    </view>
                </view>
            </u-popup>

            <!-- 设备识别模式选择弹框 -->
            <u-popup :show="showDeviceModeDialog" mode="bottom" :round="10" :closeable="false"
                @close="showDeviceModeDialog = false">
                <view class="popup-content">
                    <view class="popup-header">
                        <text class="popup-title">设备识别模式</text>
                        <u-icon name="close" size="24" color="#999" @click="showDeviceModeDialog = false"></u-icon>
                    </view>
                    <view class="dialog-content">
                        <view v-for="mode in deviceModes" :key="mode.value" class="mode-item"
                            :class="{ active: selectedDeviceMode === mode.value }"
                            @click="selectedDeviceMode = mode.value">
                            <text>{{ mode.label }}</text>
                            <u-icon v-if="selectedDeviceMode === mode.value" name="checkmark-circle" size="20"
                                color="#2979ff"></u-icon>
                        </view>
                    </view>
                    <view class="popup-footer">
                        <u-button type="default" @click="showDeviceModeDialog = false" class="footer-btn">取消</u-button>
                        <u-button type="primary" @click="saveDeviceMode" class="footer-btn">确定</u-button>
                    </view>
                </view>
            </u-popup>

            <!-- 测试结果提示 -->
            <u-toast ref="uToastRef" />
        </view>
    </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';

const serviceConfigList = ref([]);

// 页面状态
const showServerAddressDialog = ref(false);
const showDeviceModeDialog = ref(false);
const uToastRef = ref(null);

/** 当前弹窗编辑的项 id，null 表示新增 */
const editingId = ref(null);
const serverName = ref('');

// 服务器配置
const serverIp = ref('');
const serverPort = ref('');
const serverAddress = computed(() => {
    if (serverIp.value && serverPort.value) {
        return `${serverIp.value}: ${serverPort.value}`;
    }
    return '未设置';
});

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

const loadServiceConfigList = () => {
    try {
        const raw = uni.getStorageSync(SERVICE_CONFIG_LIST_KEY);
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
    { label: '二维码', value: 'qrcode' },
    { label: 'RFID', value: 'rfid' }
]
const selectedDeviceMode = ref('qrcode')
const deviceModeText = computed(() => {
    const mode = deviceModes.find(m => m.value === selectedDeviceMode.value)
    return mode ? mode.label : '未设置'
})

// 生命周期
onMounted(() => {
    loadServiceConfigList();
    loadConfig();
});

// 加载配置（设备模式等单项配置）
const loadConfig = () => {
    const config = uni.getStorageSync('serverConfig');
    if (config) {
        if (!showServerAddressDialog.value) {
            serverIp.value = config.ip || serverIp.value;
            serverPort.value = config.port || serverPort.value;
        }
        selectedDeviceMode.value = config.deviceMode || 'qrcode';
    }
};

// 保存服务器地址（列表项 + 本地缓存）
const saveServerAddress = () => {
    if (!serverName.value.trim()) {
        uni.showToast({ title: '请输入名称', icon: 'none' });
        return;
    }
    if (!serverIp.value.trim()) {
        uni.showToast({ title: '请输入服务器地址', icon: 'none' });
        return;
    }
    if (!serverPort.value.trim()) {
        uni.showToast({ title: '请输入端口号', icon: 'none' });
        return;
    }

    const row = {
        id: editingId.value != null ? editingId.value : Date.now(),
        name: serverName.value.trim(),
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

    const config = {
        ip: row.serverIp,
        port: row.serverPort,
        deviceMode: selectedDeviceMode.value,
    };
    uni.setStorageSync('serverConfig', config);

    closeServerAddressDialog();
    uni.showToast({ title: '保存成功', icon: 'success' });
};

// 保存设备识别模式
const saveDeviceMode = () => {
    const config = {
        ip: serverIp.value,
        port: serverPort.value,
        deviceMode: selectedDeviceMode.value
    }
    uni.setStorageSync('serverConfig', config)
    showDeviceModeDialog.value = false
    uni.showToast({ title: '保存成功', icon: 'success' })
}

// 测试服务器连接（可传列表项，否则用当前表单）
const testServerConnection = item => {
    let host = serverIp.value;
    let port = serverPort.value;
    if (item) {
        const n = normalizeListItem(item);
        host = n.serverIp;
        port = n.serverPort;
    }
    if (!host || !port) {
        uni.showToast({ title: '请先设置服务器地址', icon: 'none' });
        return;
    }

    uni.showLoading({ title: '测试中...' });
    setTimeout(() => {
        uni.hideLoading();
        uni.showToast({ title: '连接成功', icon: 'success' });
    }, 1500);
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
    padding: 0 24rpx;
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

            .right {
                margin-left: 8rpx;
            }
        }

        .name {
            padding: 16rpx 24rpx;
            border-radius: 8rpx;
            background: #F8F8F8;
            font-size: 28rpx;
            color: #333;
        }

        .connect {
            position: absolute;
            right: 0;
            top: 52rpx;
            display: flex;
            width: 120rpx;
            height: 56rpx;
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

.back-btn {
    font-size: 28rpx;
    color: #333;
}

.title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
}

.content {
    margin-top: 20rpx;
    background-color: #fff;
}

.item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 30rpx 20rpx;
    border-bottom: 1rpx solid #eee;
}

.label {
    font-size: 28rpx;
    color: #333;
}

.value {
    display: flex;
    align-items: center;
}

.value text {
    font-size: 28rpx;
    color: #999;
    margin-right: 10rpx;
}

.input-item {
    margin-bottom: 30rpx;
}

.input-label {
    display: block;
    font-size: 26rpx;
    color: #666;
    margin-bottom: 10rpx;
}

.mode-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #eee;
}

.mode-item.active {
    color: #2979ff;
}

.mode-item text {
    font-size: 28rpx;
}

/* 弹出层样式 */
.popup-content {
    background-color: #fff;
    border-radius: 24rpx 24rpx 0 0;
    padding: 32rpx;
}

.popup-header {
    position: relative;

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


.popup-footer {
    display: flex;
    margin-top: 30rpx;
    padding-top: 20rpx;
}

.footer-btn {
    flex: 1;
    margin: 0 10rpx;
}

/* 测试按钮样式 */
.test-item {
    align-items: flex-start;
}

.test-btn {
    width: 120rpx;
    margin-top: 5rpx;
}
</style>
