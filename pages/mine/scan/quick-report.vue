<template>
  <view class="report-container">
    <view class="form-group">
      <view class="form-item" @click="handlePicker('type')">
        <text class="label">上报类型</text>
        <view class="value">{{ formData.type }} <uni-icons type="right" color="#ccc" /></view>
      </view>

      <view class="form-item" @click="handlePicker('record')">
        <text class="label">生产记事类型</text>
        <view class="value">{{ formData.recordType }} <uni-icons type="right" color="#ccc" /></view>
      </view>

      <view class="desc-section">
        <text class="label">问题描述</text>
        <textarea v-model="formData.desc" placeholder="最多输入200个字" maxlength="200" class="text-area" />
      </view>

      <view class="upload-box" @click="chooseImage">
        <view class="plus-icon">+</view>
      </view>

      <view class="form-item" @click="handlePicker('area')">
        <text class="label"><text style="color:red">*</text>发现区域</text>
        <view class="value gray">请选择 <uni-icons type="right" color="#ccc" /></view>
      </view>

      <view class="desc-section">
        <text class="label">具体地点</text>
        <textarea v-model="formData.location" placeholder="最多输入100个字" maxlength="100" class="location-area" />
      </view>
    </view>

    <view class="bottom-nav">
      <view class="nav-item" @click="$emit('switch', 'scan')">扫码</view>
      <view class="nav-item active">随手拍</view>
    </view>
  </view>
</template>

<script setup>
import { reactive } from 'vue'

const formData = reactive({
  type: '隐患',
  recordType: '生产记事',
  desc: '',
  area: '',
  location: ''
})

const chooseImage = () => {
  uni.chooseImage({ count: 1, success: (res) => console.log('选中图片', res) })
}
</script>

<style lang="scss" scoped>
.report-container {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 140rpx;

  .form-group {
    background: #fff;

    .form-item {
      display: flex;
      justify-content: space-between;
      padding: 30rpx;
      border-bottom: 1rpx solid #eee;

      .label {
        font-size: 28rpx;
        color: #333;
      }

      .value {
        font-size: 28rpx;
        color: #666;
        display: flex;
        align-items: center;
      }

      .gray {
        color: #ccc;
      }
    }
  }

  .desc-section {
    padding: 30rpx;

    .label {
      font-size: 28rpx;
      color: #333;
      display: block;
      margin-bottom: 20rpx;
    }

    .text-area {
      width: 100%;
      height: 200rpx;
      font-size: 28rpx;
    }

    .location-area {
      width: 100%;
      height: 100rpx;
      font-size: 28rpx;
    }
  }

  .upload-box {
    width: 160rpx;
    height: 160rpx;
    border: 2rpx dashed #ccc;
    margin: 0 30rpx 30rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    .plus-icon {
      font-size: 60rpx;
      color: #ccc;
      font-weight: 100;
    }
  }
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  width: 100%;
  height: 120rpx;
  display: flex;
  background: #fff;
  border-top: 1rpx solid #eee;
  padding-bottom: env(safe-area-inset-bottom);

  .nav-item {
    flex: 1;
    color: #999;
    display: flex;
    align-items: center;
    justify-content: center;

    &.active {
      color: #3a8ee6;
      font-weight: bold;
      border-top: 4rpx solid #3a8ee6;
      margin-top: -1rpx;
    }
  }
}
</style>
