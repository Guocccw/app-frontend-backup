<template>
  <view class="report-container">
    <custom-nav-bar
      title="随手拍"
      bg-color="#ffffff"
      tint-color="#111111"
      :blur="false"
      body-padding-left="24rpx"
      body-padding-right="24rpx"
      class="report-nav"
    >
      <template #right>
        <text class="record-link" @tap="goReportRecord">上报记录</text>
      </template>
    </custom-nav-bar>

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

      <view v-if="photo" class="photo-card">
        <image class="photo-preview" :src="photo.url" mode="aspectFill" @tap="previewPhoto" />
        <view class="remove-photo" @tap.stop="removePhoto">x</view>
      </view>
      <view v-else class="upload-box" @click="chooseImage">
        <view class="plus-icon">+</view>
      </view>

      <view class="form-item" @click="handlePicker('area')">
        <text class="label"><text style="color:red">*</text>发现区域</text>
        <view class="value area-value" :class="{ gray: !formData.area }">
          {{ areaLabel() }} <uni-icons type="right" color="#ccc" />
        </view>
      </view>

      <view class="desc-section">
        <text class="label">具体地点</text>
        <textarea v-model="formData.location" placeholder="最多输入100个字" maxlength="100" class="location-area" />
      </view>
    </view>

    <view class="submit-wrap">
      <button class="submit-btn" :disabled="submitting" @tap="submitReport">
        {{ submitting ? '提交中...' : '提交' }}
      </button>
    </view>

    <view class="bottom-nav">
      <view class="nav-item" @tap="goScan">扫码</view>
      <view class="nav-item active">随手拍</view>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { API } from '@/api'
import { userInfoStore } from '@/stores/user.js'

const userStore = userInfoStore()
const SELECTION_KEY = 'abnormalReportSelection'
const reportTypeOptions = [
  { label: '隐患', value: 'pitfall', sourceType: 'DANGER_PHOTOS' },
  { label: '违章', value: 'violation', sourceType: 'VIOLATION_PHOTOS' },
]

const formData = reactive({
  type: '隐患',
  reportType: 'pitfall',
  sourceType: 'DANGER_PHOTOS',
  recordType: '生产记事',
  desc: '',
  area: null,
  areaPath: [],
  location: ''
})

const photo = ref(null)
const submitting = ref(false)

const areaLabel = () => {
  if (formData.areaPath.length) return formData.areaPath.join(' / ')
  return formData.area?.name || '请选择'
}

const resolveOrgId = () => {
  const info = userStore.userInfo || {}
  return info.currentOrgId || info.orgId || info.orgUnit?.id || info.orgUnit?.orgId || ''
}

const parseJsonOption = value => {
  if (!value) return null
  if (typeof value !== 'string') return value
  try {
    return JSON.parse(value)
  } catch (error) {
    try {
      return JSON.parse(decodeURIComponent(value))
    } catch (decodeError) {
      return null
    }
  }
}

const chooseImage = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: res => {
      const file = res.tempFiles?.[0]
      const filePath = file?.path || res.tempFilePaths?.[0]
      if (!filePath) return

      photo.value = {
        url: filePath,
        fileName: file?.name || filePath.split('/').pop() || '随手拍.png',
        filePath,
        raw: null,
      }
    },
  })
}

const removePhoto = () => {
  photo.value = null
}

const previewPhoto = () => {
  if (!photo.value?.url) return
  uni.previewImage({
    urls: [photo.value.url],
    current: photo.value.url,
  })
}

const handlePicker = type => {
  if (type === 'type') {
    uni.showActionSheet({
      itemList: reportTypeOptions.map(item => item.label),
      success: res => {
        const selected = reportTypeOptions[res.tapIndex] || reportTypeOptions[0]
        formData.type = selected.label
        formData.reportType = selected.value
        formData.sourceType = selected.sourceType
      },
    })
    return
  }

  if (type === 'record') {
    uni.showActionSheet({
      itemList: ['生产记事'],
      success: () => {
        formData.recordType = '生产记事'
      },
    })
    return
  }

  const orgId = resolveOrgId()
  if (!orgId) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' })
    return
  }
  uni.navigateTo({
    url: `/pages/production/abnormal-report-selector?type=area&orgId=${orgId}`,
  })
}

const goReportRecord = () => {
  uni.navigateTo({
    url: '/pages/mine/scan/report-record',
  })
}

const goScan = () => {
  uni.redirectTo({
    url: '/pages/mine/scan/code',
  })
}

const validateForm = () => {
  if (!resolveOrgId()) {
    uni.showToast({ title: '未获取到组织信息', icon: 'none' })
    return false
  }
  if (!formData.desc.trim()) {
    uni.showToast({ title: '请输入问题描述', icon: 'none' })
    return false
  }
  if (!formData.area) {
    uni.showToast({ title: '请选择发现区域', icon: 'none' })
    return false
  }
  if (!photo.value?.filePath) {
    uni.showToast({ title: '请添加图片', icon: 'none' })
    return false
  }
  return true
}

const uploadPhoto = async () => {
  if (photo.value?.raw?.no) return photo.value.raw
  const result = await API.scan.uploadTakePicture({
    filePath: photo.value.filePath,
    name: 'form-data0',
    formData: {
      name: '附件包',
      filename: '附件包',
      'form-data1': 'null',
    },
  })
  const uploaded = Array.isArray(result?.data) ? result.data[0] : result?.[0] || result
  photo.value = {
    ...photo.value,
    fileId: uploaded?.id,
    filePath: photo.value.filePath,
    raw: uploaded,
  }
  return uploaded
}

const buildPayload = () => {
  const attachment = photo.value.raw || {}
  return {
    orgId: resolveOrgId(),
    reportType: formData.reportType,
    sourceType: formData.sourceType,
    description: formData.desc.trim(),
    happenAreaObj: formData.area,
    specificLocation: formData.location.trim(),
    images: {
      id: null,
      orgId: resolveOrgId(),
      attachments: [
        {
          id: null,
          name: attachment.fileName || photo.value.fileName,
          no: attachment.no,
          type: attachment.objectType || 'picture',
          size: attachment.fileSize || 0,
          status: 'success',
        },
      ],
    },
  }
}

const submitReport = async () => {
  if (submitting.value || !validateForm()) return
  submitting.value = true
  uni.showLoading({ title: '提交中', mask: true })
  try {
    await uploadPhoto()
    await API.scan.createQuickReport(buildPayload())
    uni.hideLoading()
    uni.showToast({ title: '提交成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 500)
  } catch (error) {
    console.error('随手拍提交失败', error)
    uni.hideLoading()
    uni.showToast({ title: error?.message || '提交失败', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

onShow(() => {
  const selection = uni.getStorageSync(SELECTION_KEY)
  const payload = parseJsonOption(selection)
  if (!payload || payload.type !== 'area') return
  formData.area = payload.item || null
  formData.areaPath = Array.isArray(payload.path) ? payload.path : []
  uni.removeStorageSync(SELECTION_KEY)
})
</script>

<style lang="scss" scoped>
.report-container {
  background-color: #f8f8f8;
  padding-bottom: 244rpx;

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

      .area-value {
        max-width: 460rpx;
        min-width: 0;
        justify-content: flex-end;
        text-align: right;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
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
      height: 250rpx;
      font-size: 28rpx;
      padding: 20rpx 24rpx;
      box-sizing: border-box;
      background:rgb(254, 254, 254);
      border: 1rpx solid #e6ebf2;
      border-radius: 12rpx;
      line-height: 1.5;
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

  .photo-card {
    position: relative;
    width: 160rpx;
    height: 160rpx;
    margin: 0 30rpx 30rpx;
  }

  .photo-preview {
    width: 160rpx;
    height: 160rpx;
    border-radius: 4rpx;
  }

  .remove-photo {
    position: absolute;
    top: -14rpx;
    right: -14rpx;
    width: 36rpx;
    height: 36rpx;
    line-height: 34rpx;
    text-align: center;
    border-radius: 50%;
    color: #fff;
    background: rgba(0, 0, 0, 0.58);
    font-size: 28rpx;
  }
}

.record-link {
  min-width: 120rpx;
  padding: 10rpx 0;
  color: #007aff;
  font-size: 26rpx;
  line-height: 1;
  text-align: right;
}

.report-nav {
  border-bottom: 1rpx solid #edf0f5;
  box-shadow: 0 2rpx 12rpx rgba(15, 23, 42, 0.03);

  :deep(.main-title) {
    font-size: 30rpx;
    font-weight: 600;
  }
}

.submit-wrap {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 120rpx;
  z-index: 110;
  padding: 16rpx 30rpx;
  box-sizing: border-box;
  background: #f8f8f8;
}

.submit-btn {
  height: 76rpx;
  line-height: 76rpx;
  border-radius: 8rpx;
  color: #ffffff;
  background: #007aff;
  font-size: 30rpx;
}

.submit-btn[disabled] {
  color: rgba(255, 255, 255, 0.85);
  background: #8fc4ff;
}

.submit-btn::after {
  border: 0;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 120rpx;
  display: flex;
  background: #fff;
  border-top: 1rpx solid #eee;
  padding-bottom: env(safe-area-inset-bottom);
  box-sizing: border-box;

  .nav-item {
    position: relative;
    flex: 1;
    color: #999;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;

    &.active {
      color: #007aff;
      font-weight: bold;
    }

    &.active::after {
      content: '';
      position: absolute;
      left: 50%;
      bottom: 24rpx;
      width: 32rpx;
      height: 4rpx;
      border-radius: 2rpx;
      background: #007aff;
      transform: translateX(-50%);
    }
  }
}
</style>
