<template>
    <view class="service-config-container">
        <custom-nav-bar title="服务器配置" />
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
                    <view class="action-btns" @tap.stop @click.stop>
                        <view @click.stop="testServerConnection(item, index)" class="connect">
                            连接
                        </view>
                        <view @click.stop="deleteServerConfig(index)" class="delete-icon">
                            <up-icon name="trash" color="#ff4d4f" size="36rpx"></up-icon>
                        </view>
                    </view>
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
                            <u-input v-model="serverPort" border="none" type="number"
                                :placeholder="$t('system.serviceConfigPleaseEnterPort')"
                                :placeholderStyle="inputPlaceHolderStyle" :customStyle="inputCustomStyle"
                                @blur="validatePort" />
                        </u-form-item>
                    </u-form>
                    <view v-if="portError" class="error-tip">{{ portError }}</view>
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
        <custom-global-modal />
    </view>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue';
import { $t } from '@/locale';
import { useConfigStore } from '@/stores/config';
import { showConfirmModal } from '@/utils/modal.js';


const configStore = useConfigStore();
const SERVICE_CONFIG_LIST_KEY = 'serviceConfigList';
const SELECTED_SERVICE_KEY = 'login_selected_service_config_item';
const serviceConfigList = ref([]);

/**
 * 生成 UUID
 * @returns {string} UUID 字符串
 */
const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0;
        const v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};
// 页面状态
const showServerAddressDialog = ref(false);
const showDeviceModeDialog = ref(false);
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
const portError = ref('');

/**
 * 验证端口号
 * 规则：1-65535 之间的整数
 */
const validatePort = () => {
    const port = serverPort.value?.trim();
    if (!port) {
        portError.value = '';
        return true;
    }
    const portNum = parseInt(port, 10);
    if (isNaN(portNum) || portNum < 1 || portNum > 65535) {
        portError.value = '端口号需在 1-65535 之间';
        return false;
    }
    portError.value = '';
    return true;
};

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
            // 如果没有配置，则添加默认配置
            serviceConfigList.value = [{
                id: generateUUID(),
                name: '', // 企业名称，连接成功后更新
                serverIp: '192.168.13.110',
                serverPort: '32228',
                ip: '192.168.13.110:32228',
            }];
            persistServiceConfigList();
            return;
        }
        const list = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (Array.isArray(list) && list.length) {
            serviceConfigList.value = list.map(normalizeListItem);
        } else {
            // 如果解析后为空数组，也添加默认配置
            serviceConfigList.value = [{
                id: generateUUID(),
                name: '', // 企业名称，连接成功后更新
                serverIp: '192.168.13.110',
                serverPort: '32228',
                ip: '192.168.13.110:32228',
            }];
            persistServiceConfigList();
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
    portError.value = '';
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

// 保存服务器地址（仅保存到列表，不回显企业名称，不跳转）
const saveServerAddress = () => {
    if (!serverIp.value.trim()) {
        uni.showToast({ title: $t('system.serviceConfigPleaseEnterAddress'), icon: 'none' });
        return;
    }
    if (!serverPort.value.trim()) {
        uni.showToast({ title: $t('system.serviceConfigPleaseEnterPort'), icon: 'none' });
        return;
    }
    if (!validatePort()) {
        uni.showToast({ title: portError.value, icon: 'none' });
        return;
    }

    const trimmedIp = serverIp.value.trim();
    const trimmedPort = serverPort.value.trim();
    const isEdit = editingId.value != null;

    // 构建基础数据（不包含企业名称，连接成功后才更新）
    const row = {
        id: isEdit ? editingId.value : generateUUID(),
        name: '', // 企业名称，连接成功后更新
        serverIp: trimmedIp,
        serverPort: trimmedPort,
        ip: `${trimmedIp}:${trimmedPort}`,
    };

    if (isEdit) {
        const idx = serviceConfigList.value.findIndex(x => x.id === editingId.value);
        if (idx !== -1) {
            // 保留原有的企业名称（如果有）
            row.name = serviceConfigList.value[idx].name || '';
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

/**
 * 测试服务器连接
 * 使用统一的请求工具类逻辑：
 * - H5 开发环境：走 Vite 代理
 * - H5 生产环境 / App / 小程序：使用配置的 IP:端口
 *
 * @param {Object} item - 服务器配置项
 * @param {number} index - 列表索引
 * @param {boolean} showSuccessToast - 是否显示成功提示
 * @returns {Promise<boolean>} 连接是否成功
 */
const testServerConnection = (item, index, showSuccessToast = true) => {
    return new Promise((resolve) => {
        uni.showLoading({ title: `${$t('system.serviceConfigTesting')}...` });
        const { serverIp, serverPort } = item;
        const apiPath = '/leapower-user/w/accountMains/connectServerTesting';
        // const apiPath = '/leapower-user/w/accountMains/connectTesting';
        // #ifdef H5
        if (import.meta.env.DEV) {
            // H5 开发环境：走 Vite 代理
            const testUrl = "/lapi" + apiPath;
            console.log('[连接测试] H5 开发环境，使用代理路径:', testUrl);
            console.log('[连接测试] 目标服务器:', { host: serverIp, port: serverPort });

            uni.request({
                url: testUrl,
                method: 'POST',
                data: { host: serverIp, port: serverPort },
                header: {
                    'Content-Type': 'application/json; charset=UTF-8',
                    'Terminal-Type': 'APP',
                },
                timeout: 10000,
                success: (res) => handleTestResponse(res, index, showSuccessToast, resolve),
                fail: (err) => handleTestError(err, showSuccessToast, resolve),
            });
        } else {
            // H5 生产环境：使用完整 URL
            const testUrl = `http://${serverIp}:${serverPort}${apiPath}`;
            console.log('[连接测试] H5 生产环境，请求URL:', testUrl);

            uni.request({
                url: testUrl,
                method: 'POST',
                data: { host: serverIp, port: serverPort },
                header: {
                    'Content-Type': 'application/json; charset=UTF-8',
                    'Terminal-Type': 'APP',
                },
                timeout: 10000,
                success: (res) => handleTestResponse(res, index, showSuccessToast, resolve),
                fail: (err) => handleTestError(err, showSuccessToast, resolve),
            });
        }
        // #endif

        // #ifdef APP-PLUS || MP-WEIXIN
        // App/小程序环境：使用完整的 IP:端口 URL
        const testUrl = `http://${serverIp}:${serverPort}${apiPath}`;
        console.log('[连接测试] App/小程序环境，请求URL:', testUrl);

        uni.request({
            url: testUrl,
            method: 'POST',
            data: { host: serverIp, port: serverPort },
            header: {
                'Content-Type': 'application/json; charset=UTF-8',
                'Terminal-Type': 'APP',
            },
            timeout: 10000,
            success: (res) => handleTestResponse(res, index, showSuccessToast, resolve),
            fail: (err) => handleTestError(err, showSuccessToast, resolve),
        });
        // #endif
    });
};

/**
 * 处理连接测试响应
 */
const handleTestResponse = (res, index, showSuccessToast, resolve) => {
    uni.hideLoading();
    console.log('[连接测试] 响应:', res);

    if (res.statusCode === 200 && res.data) {
        const data = res.data;
        const isSuccess = data.status === 'success' && data.data && data.data.result === true;

        if (isSuccess) {
            const companyName = data.data.companyName || '';

            if (showSuccessToast) {
                uni.showToast({ title: $t('system.serviceConfigTestSuccess'), icon: 'success' });
            }

            if (index !== undefined && index !== null && index >= 0) {
                serviceConfigList.value[index].name = companyName;
                persistServiceConfigList();
            }

            resolve(true);
        } else {
            if (showSuccessToast) {
                uni.showToast({ title: $t('system.serviceConfigTestFail'), icon: 'none' });
            }
            resolve(false);
        }
    } else {
        if (showSuccessToast) {
            uni.showToast({ title: $t('system.serviceConfigTestFail'), icon: 'none' });
        }
        resolve(false);
    }
};

/**
 * 处理连接测试错误
 */
const handleTestError = (err, showSuccessToast, resolve) => {
    uni.hideLoading();
    console.error('[连接测试] 失败:', err);
    if (showSuccessToast) {
        const errorMsg = err?.errMsg || $t('system.serviceConfigTestFail');
        uni.showToast({ title: errorMsg, icon: 'none', duration: 3000 });
    }
    resolve(false);
};

/**
 * 删除服务器配置
 * @param {number} index - 列表索引
 */
const deleteServerConfig = (index) => {
    showConfirmModal({
        title: '提示',
        content: '确定要删除该服务器配置吗？',
        confirmColor: '#ff4d4f'
    }).then((res) => {
        if (res.confirm) {
            serviceConfigList.value.splice(index, 1);
            persistServiceConfigList();
            uni.showToast({ title: '删除成功', icon: 'success' });
        }
    });
};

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

        .action-btns {
            position: absolute;
            right: 0;
            top: 52rpx;
            display: flex;
            gap: 16rpx;

            .connect {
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

            .delete-icon {
                display: inline-flex;
                flex: 0 0 auto;
                width: 56rpx;
                height: 56rpx;
                box-sizing: border-box;
                justify-content: center;
                align-items: center;
                border-radius: 8rpx;
                background: #fff2f0;
            }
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

.error-tip {
    color: #ff4d4f;
    font-size: 24rpx;
    margin-top: 16rpx;
    padding-left: 130rpx;
}
</style>
