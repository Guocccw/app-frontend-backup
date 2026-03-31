<template>
    <view class="server-config">
        
        <view class="content">
            <!-- 服务器地址 -->
            <view class="item" @click="showServerAddressDialog = true">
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
        <u-popup
            :show="showServerAddressDialog"
            mode="bottom"
            :round="10"
            :closeable="false"
            @close="showServerAddressDialog = false"
        >
            <view class="popup-content">
                <view class="popup-header">
                    <text class="popup-title">服务器地址</text>
                    <u-icon name="close" size="24" color="#999" @click="showServerAddressDialog = false"></u-icon>
                </view>
                <view class="dialog-content">
                    <view class="input-item">
                        <text class="input-label">请输入地址</text>
                        <input v-model="serverIp" placeholder="请输入IP地址" class="input" />
                    </view>
                    <view class="input-item">
                        <text class="input-label">请输入端口号</text>
                        <input v-model="serverPort" placeholder="请输入端口号" class="input" />
                    </view>
                </view>
                <view class="popup-footer">
                    <u-button type="default" @click="showServerAddressDialog = false" class="footer-btn">取消</u-button>
                    <u-button type="primary" @click="saveServerAddress" class="footer-btn">确定</u-button>
                </view>
            </view>
        </u-popup>
        
        <!-- 设备识别模式选择弹框 -->
        <u-popup
            :show="showDeviceModeDialog"
            mode="bottom"
            :round="10"
            :closeable="false"
            @close="showDeviceModeDialog = false"
        >
            <view class="popup-content">
                <view class="popup-header">
                    <text class="popup-title">设备识别模式</text>
                    <u-icon name="close" size="24" color="#999" @click="showDeviceModeDialog = false"></u-icon>
                </view>
                <view class="dialog-content">
                    <view 
                        v-for="mode in deviceModes" 
                        :key="mode.value"
                        class="mode-item"
                        :class="{ active: selectedDeviceMode === mode.value }"
                        @click="selectedDeviceMode = mode.value"
                    >
                        <text>{{ mode.label }}</text>
                        <u-icon v-if="selectedDeviceMode === mode.value" name="checkmark-circle" size="20" color="#2979ff"></u-icon>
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
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { $t } from '@/locale'

// 页面状态
const showServerAddressDialog = ref(false)
const showDeviceModeDialog = ref(false)
const uToastRef = ref(null)

// 服务器配置
const serverIp = ref('')
const serverPort = ref('')
const serverAddress = computed(() => {
    if (serverIp.value && serverPort.value) {
        return `${serverIp.value}: ${serverPort.value}`
    }
    return '未设置'
})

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
    // 从本地存储加载配置
    loadConfig()
})

// 加载配置
const loadConfig = () => {
    const config = uni.getStorageSync('serverConfig')
    if (config) {
        serverIp.value = config.ip || ''
        serverPort.value = config.port || ''
        selectedDeviceMode.value = config.deviceMode || 'qrcode'
    }
}

// 保存服务器地址
const saveServerAddress = () => {
    if (!serverIp.value) {
        uni.showToast({ title: '请输入服务器地址', icon: 'none' })
        return
    }
    if (!serverPort.value) {
        uni.showToast({ title: '请输入端口号', icon: 'none' })
        return
    }
    
    const config = {
        ip: serverIp.value,
        port: serverPort.value,
        deviceMode: selectedDeviceMode.value
    }
    uni.setStorageSync('serverConfig', config)
    showServerAddressDialog.value = false
    uni.showToast({ title: '保存成功', icon: 'success' })
}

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

// 测试服务器连接
const testServerConnection = () => {
    if (!serverIp.value || !serverPort.value) {
        uni.showToast({ title: '请先设置服务器地址', icon: 'none' })
        return
    }
    
    // 模拟测试连接
    uni.showLoading({ title: '测试中...' })
    setTimeout(() => {
        uni.hideLoading()
        uni.showToast({ title: '连接成功', icon: 'success' })
    }, 1500)
}

// 返回登录页面
const goBack = () => {
    uni.navigateBack()
}
</script>

<style scoped>
.server-config {
    height: 100vh;
    background-color: #f5f5f5;
}

.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx;
    background-color: #fff;
    border-bottom: 1rpx solid #eee;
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

.dialog-content {
    padding: 20rpx;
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

.input {
    width: 100%;
    height: 80rpx;
    border: 1rpx solid #eee;
    border-radius: 8rpx;
    padding: 0 20rpx;
    font-size: 28rpx;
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
    border-radius: 10rpx 10rpx 0 0;
    padding: 20rpx;
}

.popup-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 30rpx;
    padding-bottom: 20rpx;
    border-bottom: 1rpx solid #eee;
}

.popup-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
}

.popup-footer {
    display: flex;
    margin-top: 30rpx;
    padding-top: 20rpx;
    border-top: 1rpx solid #eee;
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