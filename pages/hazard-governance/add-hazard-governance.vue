<template>
  <view class="hga-page hga-page--footer">
    <custom-nav-bar
      :title="$t('ehs.hgAddTitle')"
      :show-back="true"
      bg-color="#ffffff"
      tint-color="#2F2F2F"
      :blur="false"
    />

    <scroll-view class="hga-scroll" scroll-y :show-scrollbar="false">
      <view class="hga-content">
        <view class="hga-field hga-field--block">
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddPhotos') }}</text>
          </view>
          <view class="hga-images">
            <view
              v-for="(img, index) in form.images"
              :key="index"
              class="hga-image-wrap"
            >
              <image
                class="hga-image"
                :src="resolveImageUrl(img)"
                mode="aspectFill"
                @click="onPreviewImage(index)"
              />
              <view class="hga-image-del" @click.stop="onRemoveImage(index)">
                <u-icon name="close" size="22rpx" color="#ffffff" />
              </view>
            </view>
            <view
              class="hga-image-add"
              hover-class="hga-field--hover"
              :hover-stay-time="100"
              @click="onAddImage"
            >
              <u-icon name="plus" size="48rpx" color="#c0c4cc" />
            </view>
          </view>
        </view>

        <view class="hga-field hga-field--block">
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddDes') }}</text>
          </view>
          <textarea
            v-model="form.des"
            class="hga-textarea"
            maxlength="200"
            :placeholder="$t('ehs.hgAddDesPlaceholder')"
            placeholder-class="hga-textarea-ph"
            auto-height
          />
        </view>

        <view
          class="hga-field"
          hover-class="hga-field--hover"
          :hover-stay-time="100"
          @click="onSelectGrade"
        >
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddGrade') }}</text>
            <view
              class="hga-grade-info"
              hover-class="hga-grade-info--hover"
              :hover-stay-time="100"
              @click.stop="gradeDescShow = true"
            >
              <u-icon name="info-circle" size="28rpx" color="#006fff" />
            </view>
          </view>
          <view class="hga-field-right">
            <text :class="gradeLabel ? 'hga-value' : 'hga-placeholder'">
              {{ gradeLabel || $t('common.pleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="hga-field"
          hover-class="hga-field--hover"
          :hover-stay-time="100"
          @click="onSelectArea"
        >
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddArea') }}</text>
          </view>
          <view class="hga-field-right">
            <text :class="areaLabel ? 'hga-value' : 'hga-placeholder'">
              {{ areaLabel || $t('ehs.hgAddAreaPlaceholder') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view class="hga-field">
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddAddress') }}</text>
          </view>
          <input
            v-model="form.address"
            class="hga-input"
            type="text"
            :placeholder="$t('ehs.hgAddAddressPlaceholder')"
            placeholder-class="hga-input-ph"
          />
        </view>

        <view
          class="hga-field"
          hover-class="hga-field--hover"
          :hover-stay-time="100"
          @click="onSelectDatetime('discoverTime')"
        >
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddDiscoverTime') }}</text>
          </view>
          <view class="hga-field-right">
            <text
              :class="discoverTimeLabel ? 'hga-value' : 'hga-placeholder'"
            >
              {{ discoverTimeLabel || $t('common.pleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="hga-field"
          hover-class="hga-field--hover"
          :hover-stay-time="100"
          @click="onSelectInspection"
        >
          <view class="hga-label-wrap">
            <text class="hga-required">*</text>
            <text class="hga-label">{{ $t('ehs.hgAddInspection') }}</text>
          </view>
          <view class="hga-field-right">
            <text
              :class="inspectionLabel ? 'hga-value' : 'hga-placeholder'"
            >
              {{ inspectionLabel || $t('common.pleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="hga-field"
          hover-class="hga-field--hover"
          :hover-stay-time="100"
          @click="onSelectDatetime('expectedTime')"
        >
          <view class="hga-label-wrap">
            <text class="hga-label">{{ $t('ehs.hgAddExpectedTime') }}</text>
          </view>
          <view class="hga-field-right">
            <text
              :class="expectedTimeLabel ? 'hga-value' : 'hga-placeholder'"
            >
              {{ expectedTimeLabel || $t('common.pleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view class="hga-field">
          <view class="hga-label-wrap">
            <text class="hga-label">{{ $t('ehs.hgAddRectification') }}</text>
          </view>
          <switch
            :checked="form.rectification"
            color="#006fff"
            @change="onRectificationChange"
          />
        </view>

        <!-- 现场已整改：样式对齐图2（处理图在开关下），业务对齐归档初审/处理 -->
        <template v-if="form.rectification">
          <view class="hga-field hga-field--block hga-field--no-border">
            <view class="hga-images">
              <view
                v-for="(img, index) in form.handleImages"
                :key="'h-' + index"
                class="hga-image-wrap"
              >
                <image
                  class="hga-image"
                  :src="resolveImageUrl(img)"
                  mode="aspectFill"
                  @click="onPreviewHandleImage(index)"
                />
                <view
                  class="hga-image-del"
                  @click.stop="onRemoveHandleImage(index)"
                >
                  <u-icon name="close" size="22rpx" color="#ffffff" />
                </view>
              </view>
              <view
                class="hga-image-add"
                hover-class="hga-field--hover"
                :hover-stay-time="100"
                @click="onAddHandleImage"
              >
                <u-icon name="plus" size="48rpx" color="#c0c4cc" />
              </view>
            </view>
          </view>

          <view class="hga-section-title">{{ $t('ehs.hgAddPreAudit') }}</view>
          <view class="hga-field hga-field--block">
            <view class="hga-label-wrap">
              <text class="hga-required">*</text>
              <text class="hga-label">{{ $t('ehs.hgAddIsDanger') }}</text>
            </view>
            <view class="hga-radio-group">
              <view
                v-for="opt in isDangerOptions"
                :key="String(opt.value)"
                class="hga-radio"
                @click="onSelectIsDanger(opt.value)"
              >
                <view
                  class="hga-radio-icon"
                  :class="{
                    'hga-radio-icon--checked': form.isDanger === opt.value,
                  }"
                >
                  <u-icon
                    v-if="form.isDanger === opt.value"
                    name="checkmark"
                    size="20rpx"
                    color="#ffffff"
                  />
                </view>
                <text class="hga-radio-label">{{ opt.label }}</text>
              </view>
            </view>
          </view>

          <view class="hga-field hga-field--block">
            <view class="hga-label-wrap">
              <text class="hga-label">{{ $t('ehs.hgAddPreComment') }}</text>
            </view>
            <view class="hga-textarea-wrap">
              <textarea
                v-model="form.preAuditorComment"
                class="hga-textarea"
                maxlength="500"
                :placeholder="$t('ehs.hgAddMax500')"
                placeholder-class="hga-textarea-ph"
                auto-height
              />
              <text class="hga-word-count"
                >{{ (form.preAuditorComment || '').length }}/500</text
              >
            </view>
          </view>

          <view class="hga-section-title">{{ $t('ehs.hgAddHandle') }}</view>
          <view
            class="hga-field"
            hover-class="hga-field--hover"
            :hover-stay-time="100"
            @click="onSelectCategory"
          >
            <view class="hga-label-wrap">
              <text class="hga-required">*</text>
              <text class="hga-label">{{ $t('ehs.hgAddCategory') }}</text>
            </view>
            <view class="hga-field-right">
              <text :class="categoryLabel ? 'hga-value' : 'hga-placeholder'">
                {{ categoryLabel || $t('common.pleaseSelect') }}
              </text>
              <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
            </view>
          </view>

          <view class="hga-field hga-field--block">
            <view class="hga-label-wrap">
              <text class="hga-required">*</text>
              <text class="hga-label">{{ $t('ehs.hgAddMeasures') }}</text>
            </view>
            <view class="hga-textarea-wrap">
              <textarea
                v-model="form.measures"
                class="hga-textarea"
                maxlength="500"
                :placeholder="$t('ehs.hgAddMax500')"
                placeholder-class="hga-textarea-ph"
                auto-height
              />
              <text class="hga-word-count"
                >{{ (form.measures || '').length }}/500</text
              >
            </view>
          </view>
        </template>
      </view>
    </scroll-view>

    <view class="hga-footer">
      <view
        class="hga-footer-btn hga-footer-btn--save"
        :class="{ 'hga-footer-btn--disabled': isSubmitting }"
        :hover-class="!isSubmitting ? 'hga-footer-btn--active' : ''"
        :hover-stay-time="100"
        @click="doSave"
      >
        <text class="hga-footer-btn-txt">{{ $t('common.save') }}</text>
      </view>
      <view
        class="hga-footer-btn hga-footer-btn--submit"
        :class="{ 'hga-footer-btn--disabled': isSubmitting }"
        :hover-class="!isSubmitting ? 'hga-footer-btn--active' : ''"
        :hover-stay-time="100"
        @click="doSubmit"
      >
        <text class="hga-footer-btn-txt hga-footer-btn-txt--submit">{{
          $t('ehs.hgAddSubmit')
        }}</text>
      </view>
    </view>

    <u-picker
      :show="gradePickerShow"
      :columns="gradePickerColumns"
      key-name="label"
      @confirm="onGradeConfirm"
      @cancel="gradePickerShow = false"
      @close="gradePickerShow = false"
    />
    <u-picker
      :show="inspectionPickerShow"
      :columns="inspectionPickerColumns"
      key-name="label"
      @confirm="onInspectionConfirm"
      @cancel="inspectionPickerShow = false"
      @close="inspectionPickerShow = false"
    />

    <app-date-time-picker
      v-model:show="datetimePickerShow"
      v-model="datetimePickerValue"
      mode="datetime"
      precision="second"
      value-type="timestamp"
      format="YYYY-MM-DD HH:mm:ss"
      @confirm="onDatetimeConfirm"
    />

    <illegal-area-picker-popup
      :show="areaPickerShow"
      :selected-id="form.discoverArea?.id || ''"
      @close="areaPickerShow = false"
      @confirm="onAreaConfirm"
    />

    <hazard-category-picker-popup
      :show="categoryPickerShow"
      :selected-id="form.dangerCategory?.id || ''"
      @close="categoryPickerShow = false"
      @confirm="onCategoryConfirm"
    />

    <hazard-grade-desc-popup
      :show="gradeDescShow"
      @close="gradeDescShow = false"
    />
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { AppDateTimePicker } from '@/components/common/date-picker';
import IllegalAreaPickerPopup from '@/pages/illegal-registration/components/illegal-area-picker-popup.vue';
import HazardCategoryPickerPopup from './components/hazard-category-picker-popup.vue';
import HazardGradeDescPopup from './components/hazard-grade-desc-popup.vue';
import { useAddHazardGovernance } from './composables/use-add-hazard-governance.js';

const gradeDescShow = ref(false);

const {
  form,
  isSubmitting,
  gradeLabel,
  inspectionLabel,
  areaLabel,
  categoryLabel,
  discoverTimeLabel,
  expectedTimeLabel,
  isDangerOptions,
  gradePickerShow,
  gradePickerColumns,
  inspectionPickerShow,
  inspectionPickerColumns,
  areaPickerShow,
  categoryPickerShow,
  datetimePickerShow,
  datetimePickerValue,
  resolveImageUrl,
  initAddHazardGovPage,
  onSelectGrade,
  onGradeConfirm,
  onSelectInspection,
  onInspectionConfirm,
  onSelectArea,
  onAreaConfirm,
  onSelectCategory,
  onCategoryConfirm,
  onSelectDatetime,
  onDatetimeConfirm,
  onRectificationChange,
  onSelectIsDanger,
  onAddImage,
  onRemoveImage,
  onPreviewImage,
  onAddHandleImage,
  onRemoveHandleImage,
  onPreviewHandleImage,
  doSave,
  doSubmit,
} = useAddHazardGovernance();

addHazardGovPageApi.initAddHazardGovPage = initAddHazardGovPage;
</script>

<script>
const addHazardGovPageApi = {};

export default {
  onLoad(options) {
    addHazardGovPageApi.initAddHazardGovPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
@import './utils/add-hazard-governance-shared.scss';
</style>
