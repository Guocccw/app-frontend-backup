<template>
  <view class="hda-page hda-page--footer">
    <custom-nav-bar title="隐患登记" :show-back="true" bg-color="#ffffff" :blur="false" />

    <scroll-view class="hda-scroll" scroll-y :show-scrollbar="false">
      <view class="hda-content">
        <view class="hda-section">
          <view
            class="hda-section-head"
            hover-class="hda-section-head--hover"
            :hover-stay-time="100"
            @click="isSectionExpanded = !isSectionExpanded"
          >
            <view class="hda-section-title-wrap">
              <view class="hda-section-bar" />
              <text class="hda-section-title">基础信息</text>
            </view>
            <u-icon :name="isSectionExpanded ? 'arrow-up' : 'arrow-down'" size="28rpx" color="#cccccc" />
          </view>

          <view v-if="isSectionExpanded" class="hda-section-body">
            <view class="hda-field hda-field--equipment">
              <view class="hda-field-label-row">
                <text class="hda-required">*</text>
                <text class="hda-field-label">设备</text>
              </view>
              <view class="hda-field-value-wrap">
                <view
                  class="hda-field-select"
                  hover-class="hda-field--hover"
                  :hover-stay-time="100"
                  @click="onSelectEquipment"
                >
                  <text
                    class="hda-field-placeholder"
                    :class="{ 'hda-field-value--filled': form.equipment }"
                  >
                    {{ form.equipment || '扫码/选择设备' }}
                  </text>
                </view>
                <view
                  class="hda-scan-btn"
                  hover-class="hda-scan-btn--hover"
                  :hover-stay-time="100"
                  @click.stop="onScanEquipment"
                >
                  <image class="hda-scan-icon" src="/static/image/topbar/scan.svg" mode="aspectFit" />
                </view>
              </view>
            </view>

            <view class="hda-field">
              <view class="hda-field-label-row">
                <text class="hda-field-label">故障部位</text>
              </view>
              <input
                v-model="form.faultPart"
                class="hda-input"
                type="text"
                placeholder="请输入"
                placeholder-class="hda-input-ph"
              />
            </view>

            <view
              class="hda-field hda-field--select"
              hover-class="hda-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('discoverTime')"
            >
              <view class="hda-field-label-row">
                <text class="hda-field-label">发现时间</text>
              </view>
              <text
                class="hda-field-placeholder"
                :class="{ 'hda-field-value--filled': form.discoverTime }"
              >
                {{ form.discoverTime || '请输入时间' }}
              </text>
            </view>

            <view class="hda-field">
              <view class="hda-field-label-row">
                <text class="hda-field-label">发现地点</text>
              </view>
              <input
                v-model="form.discoverPlace"
                class="hda-input"
                type="text"
                placeholder="请输入"
                placeholder-class="hda-input-ph"
              />
            </view>

            <view
              class="hda-field hda-field--select"
              hover-class="hda-field--hover"
              :hover-stay-time="100"
              @click="openSpecialtyPicker"
            >
              <view class="hda-field-label-row">
                <text class="hda-field-label">专业</text>
              </view>
              <text
                class="hda-field-placeholder"
                :class="{ 'hda-field-value--filled': form.specialty }"
              >
                {{ form.specialty || '请选择' }}
              </text>
            </view>

            <view
              class="hda-field hda-field--select"
              hover-class="hda-field--hover"
              :hover-stay-time="100"
              @click="openDatetimePicker('expectedTime')"
            >
              <view class="hda-field-label-row">
                <text class="hda-field-label">期望处理时间</text>
              </view>
              <text
                class="hda-field-placeholder"
                :class="{ 'hda-field-value--filled': form.expectedTime }"
              >
                {{ form.expectedTime || '请选择' }}
              </text>
            </view>

            <view class="hda-field hda-field--block">
              <text class="hda-field-label hda-field-label--block">症状</text>
              <view class="hda-symptom-block">
                <textarea
                  v-model="form.symptom"
                  class="hda-textarea"
                  placeholder="请描述隐患情况，如：设备异响、料斗卡料，支持文字、图片、录音上报"
                  placeholder-class="hda-textarea-ph"
                  maxlength="500"
                  :show-confirm-bar="false"
                  :auto-height="false"
                />

                <view class="hda-media-actions">
                  <view
                    class="hda-media-btn"
                    hover-class="hda-media-btn--hover"
                    :hover-stay-time="100"
                    @click="onChooseImage"
                  >
                    <u-icon name="camera-fill" size="32rpx" color="#006fff" />
                    <text class="hda-media-btn-txt">上传照片</text>
                  </view>
                  <view
                    class="hda-media-btn"
                    hover-class="hda-media-btn--hover"
                    :hover-stay-time="100"
                    @click="onRecordVoice"
                  >
                    <u-icon name="mic" size="32rpx" color="#006fff" />
                    <text class="hda-media-btn-txt">语音录入</text>
                  </view>
                </view>

                <view v-if="form.audioPath" class="hda-audio" @click="onAudioTap">
                  <view class="hda-audio-wave">
                    <view
                      v-for="n in 5"
                      :key="n"
                      class="hda-audio-bar"
                      :style="{ height: audioBarHeights[n - 1] }"
                    />
                  </view>
                  <text class="hda-audio-duration">{{ form.audioDuration }}</text>
                  <view class="hda-audio-play">
                    <u-icon name="play-right-fill" size="28rpx" color="#ffffff" />
                  </view>
                </view>

                <view v-if="form.images.length" class="hda-images">
                  <view v-for="(img, imgIdx) in form.images" :key="imgIdx" class="hda-image-wrap">
                    <image
                      class="hda-image"
                      :src="img"
                      mode="aspectFill"
                      @click="onPreviewImage(imgIdx)"
                    />
                    <view class="hda-image-del" @click.stop="onRemoveImage(imgIdx)">
                      <u-icon name="close" size="20rpx" color="#ffffff" />
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="hda-scroll-bottom" />
      </view>
    </scroll-view>

    <view class="hda-footer">
      <view
        class="hda-footer-btn hda-footer-btn--ghost"
        hover-class="hda-footer-btn--active"
        :hover-stay-time="100"
        @click="onDelete"
      >
        <text class="hda-footer-btn-txt hda-footer-btn-txt--ghost">删除</text>
      </view>
      <view
        class="hda-footer-btn hda-footer-btn--primary"
        hover-class="hda-footer-btn--active"
        :hover-stay-time="100"
        @click="onSubmit"
      >
        <text class="hda-footer-btn-txt">提交上报</text>
      </view>
    </view>

    <u-datetime-picker
      :show="datetimePickerShow"
      v-model="datetimePickerValue"
      mode="datetime"
      @confirm="onDatetimeConfirm"
      @cancel="datetimePickerShow = false"
      @close="datetimePickerShow = false"
    />

    <u-picker
      :show="specialtyPickerShow"
      :columns="specialtyColumns"
      @confirm="onSpecialtyConfirm"
      @cancel="specialtyPickerShow = false"
      @close="specialtyPickerShow = false"
    />
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';

const isSectionExpanded = ref(true);
const maxImageCount = 9;
const isSubmitting = ref(false);
const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];

const form = reactive({
  equipment: '',
  faultPart: '',
  discoverTime: '',
  discoverPlace: '',
  specialty: '',
  expectedTime: '',
  symptom: '',
  audioPath: '',
  audioDuration: '',
  images: [],
});

const datetimePickerShow = ref(false);
const datetimePickerValue = ref(Date.now());
const datetimePickerField = ref('');
const specialtyPickerShow = ref(false);
const specialtyColumns = [['机械', '电气', '仪表', '工艺']];

const onSelectEquipment = () => {
  uni.showToast({ title: '选择设备（待接入）', icon: 'none' });
};

const onScanEquipment = () => {
  uni.navigateTo({
    url: '/pages/mine/scan/code',
    fail: () => {
      uni.showToast({ title: '扫码（待接入）', icon: 'none' });
    },
  });
};

const openDatetimePicker = (field) => {
  datetimePickerField.value = field;
  datetimePickerShow.value = true;
};

const formatDatetime = (timestamp) => {
  const d = new Date(timestamp);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const onDatetimeConfirm = (e) => {
  const ts = e?.value ?? datetimePickerValue.value;
  const text = formatDatetime(ts);
  if (datetimePickerField.value === 'discoverTime') {
    form.discoverTime = text;
  } else if (datetimePickerField.value === 'expectedTime') {
    form.expectedTime = text;
  }
  datetimePickerShow.value = false;
};

const openSpecialtyPicker = () => {
  specialtyPickerShow.value = true;
};

const onSpecialtyConfirm = (e) => {
  form.specialty = e?.value?.[0] || '';
  specialtyPickerShow.value = false;
};

const onRecordVoice = () => {
  uni.showToast({ title: '语音录入（待接入）', icon: 'none' });
};

const onAudioTap = () => {
  uni.showToast({ title: '播放语音（待接入）', icon: 'none' });
};

const onChooseImage = () => {
  const remain = maxImageCount - form.images.length;
  if (remain <= 0) {
    uni.showToast({ title: `最多上传 ${maxImageCount} 张`, icon: 'none' });
    return;
  }
  uni.chooseImage({
    count: remain,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      const paths = res.tempFilePaths || [];
      form.images = form.images.concat(paths).slice(0, maxImageCount);
    },
  });
};

const onRemoveImage = (index) => {
  form.images.splice(index, 1);
};

const onPreviewImage = (index) => {
  uni.previewImage({ urls: form.images, current: index });
};

const resetForm = () => {
  form.equipment = '';
  form.faultPart = '';
  form.discoverTime = '';
  form.discoverPlace = '';
  form.specialty = '';
  form.expectedTime = '';
  form.symptom = '';
  form.audioPath = '';
  form.audioDuration = '';
  form.images = [];
};

const onDelete = () => {
  uni.showModal({
    title: '提示',
    content: '确定删除当前登记内容？',
    confirmColor: '#006fff',
    success: (res) => {
      if (res.confirm) {
        resetForm();
        uni.navigateBack({
          fail: () => {
            uni.showToast({ title: '已清空', icon: 'none' });
          },
        });
      }
    },
  });
};

const onSubmit = () => {
  if (isSubmitting.value) {
    return;
  }
  if (!form.equipment) {
    uni.showToast({ title: '请选择设备', icon: 'none' });
    return;
  }
  isSubmitting.value = true;
  uni.showLoading({ title: '提交中...', mask: true });
  // 接口待接入：此处仅模拟提交成功
  setTimeout(() => {
    uni.hideLoading();
    isSubmitting.value = false;
    uni.showToast({ title: '提交成功', icon: 'success' });
    setTimeout(() => {
      uni.navigateBack({ fail: () => {} });
    }, 1200);
  }, 600);
};
</script>

<style lang="scss" scoped>
.hda-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: $appBgColor;
  box-sizing: border-box;
}

.hda-page--footer {
  padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hda-scroll {
  flex: 1;
  height: 0;
  min-height: 0;
  box-sizing: border-box;
}

.hda-content {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.hda-section {
  background-color: #ffffff;
  border-radius: 16rpx;
  overflow: hidden;
}

.hda-section-head {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding: 28rpx 24rpx;
  box-sizing: border-box;
}

.hda-section-head--hover {
  opacity: 0.92;
}

.hda-section-title-wrap {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12rpx;
}

.hda-section-bar {
  width: 6rpx;
  height: 28rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  flex-shrink: 0;
}

.hda-section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: $textColor;
  line-height: 44rpx;
}

.hda-section-body {
  padding: 0 24rpx 24rpx;
  box-sizing: border-box;
}

.hda-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  min-height: 96rpx;
  padding: 24rpx 0;
  border-top: 1rpx solid $borderLightColor;
  box-sizing: border-box;
}

.hda-field--hover {
  opacity: 0.92;
}

.hda-field--equipment {
  align-items: center;
}

.hda-field--block {
  flex-direction: column;
  align-items: stretch;
  gap: 16rpx;
}

.hda-field-label-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-shrink: 0;
}

.hda-required {
  font-size: 28rpx;
  color: $errorColor;
  line-height: 40rpx;
  margin-right: 4rpx;
}

.hda-field-label {
  font-size: 28rpx;
  color: $selectColor;
  line-height: 40rpx;
}

.hda-field-label--block {
  color: $textColor;
}

.hda-field-value-wrap {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  gap: 16rpx;
}

.hda-field-select {
  flex: 1;
  min-width: 0;
  display: flex;
  justify-content: flex-end;
}

.hda-field-placeholder {
  font-size: 28rpx;
  color: $textLighterColor;
  line-height: 40rpx;
  text-align: right;
}

.hda-field-value--filled {
  color: $textColor;
}

.hda-scan-btn {
  width: 56rpx;
  height: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hda-scan-btn--hover {
  opacity: 0.85;
}

.hda-scan-icon {
  width: 40rpx;
  height: 40rpx;
}

.hda-input {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  color: $textColor;
  line-height: 40rpx;
  text-align: right;
}

.hda-input-ph,
.hda-textarea-ph {
  color: $textLighterColor;
  font-size: 28rpx;
}

.hda-symptom-block {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  width: 100%;
}

.hda-textarea {
  width: 100%;
  min-height: 180rpx;
  font-size: 28rpx;
  color: $textColor;
  line-height: 44rpx;
  box-sizing: border-box;
}

.hda-media-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20rpx;
}

.hda-media-btn {
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  height: 72rpx;
  border-radius: 36rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
}

.hda-media-btn--hover {
  opacity: 0.9;
}

.hda-media-btn-txt {
  font-size: 26rpx;
  color: $mainColor;
  line-height: 36rpx;
}

.hda-audio {
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 72rpx;
  padding: 0 20rpx 0 24rpx;
  border-radius: 36rpx;
  background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
  box-sizing: border-box;
}

.hda-audio-wave {
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  gap: 6rpx;
  flex: 1;
  min-width: 0;
  height: 36rpx;
}

.hda-audio-bar {
  width: 6rpx;
  border-radius: 4rpx;
  background-color: $mainColor;
  opacity: 0.85;
}

.hda-audio-duration {
  font-size: 26rpx;
  color: $mainColor;
  margin: 0 16rpx;
  flex-shrink: 0;
}

.hda-audio-play {
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background-color: $mainColor;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hda-images {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16rpx;
}

.hda-image-wrap {
  position: relative;
  width: 160rpx;
  height: 160rpx;
}

.hda-image {
  width: 160rpx;
  height: 160rpx;
  border-radius: 12rpx;
  background-color: #f0f0f0;
}

.hda-image-del {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
}

.hda-scroll-bottom {
  height: 32rpx;
}

.hda-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 24rpx;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  box-shadow: 0 -4rpx 24rpx rgba(0, 0, 0, 0.06);
  box-sizing: border-box;
}

.hda-footer-btn {
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.hda-footer-btn--ghost {
  flex: 0 0 200rpx;
  background-color: #ffffff;
  border: 2rpx solid #e0e0e0;
}

.hda-footer-btn--primary {
  flex: 1;
  background-color: $mainColor;
}

.hda-footer-btn--active {
  opacity: 0.92;
}

.hda-footer-btn-txt {
  font-size: 32rpx;
  font-weight: 600;
  color: #ffffff;
  line-height: 44rpx;
}

.hda-footer-btn-txt--ghost {
  color: $selectColor;
  font-weight: 500;
}
</style>
