<template>
    <view class="custom-navbar">
        <view class="back-button" @click="goBack">
            <uni-icons type="left" size="28"></uni-icons>
        </view>
        <view class="title">{{ text }}</view>
    </view>
</template>
<script setup>
import UniIcons from '@/uni_modules/uni-icons/components/uni-icons/uni-icons.vue'

const props = defineProps({
    text: {
        type: String,
        default: '',
        required: false
    }
})

function goBack() {
    uni.navigateBack()
}
</script>
<style lang="scss" scoped>
.custom-navbar {
    position: absolute;
    top: 70rpx;
    left: 0;
    right: 0;
    background-color: rgba(255, 255, 255, 0); /* 透明背景 */
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    font-size: 36rpx;
    color: #000;
    .back-button {
        color: #000;
        display: flex;
        position: absolute;
        left: 20rpx;
    }
}
</style>
