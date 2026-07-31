<template>
  <view class="ira-page ira-page--footer">
    <custom-nav-bar
      :title="$t('ehs.illegalAddTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :tint-color="theme.navTint"
      :blur="false"
    />

    <scroll-view class="ira-scroll" scroll-y :show-scrollbar="false">
      <view class="ira-content">
        <view
          class="ira-field"
          hover-class="ira-field--hover"
          :hover-stay-time="100"
          @click="onSelectParty"
        >
          <view class="ira-label-wrap">
            <text class="ira-required">*</text>
            <text class="ira-label">{{ $t('ehs.illegalDetailParty') }}</text>
          </view>
          <view class="ira-field-right">
            <text class="ira-value">{{ partyLabel }}</text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="ira-field"
          hover-class="ira-field--hover"
          :hover-stay-time="100"
          @click="onSelectDepartment"
        >
          <view class="ira-label-wrap">
            <text class="ira-required">*</text>
            <text class="ira-label">{{ $t('ehs.illegalDetailDept') }}</text>
          </view>
          <view class="ira-field-right">
            <text
              :class="departmentLabel ? 'ira-value' : 'ira-placeholder'"
            >
              {{
                departmentLabel || $t('ehs.illegalAddDeptPlaceholder')
              }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="ira-field"
          hover-class="ira-field--hover"
          :hover-stay-time="100"
          @click="onSelectDefaulter"
        >
          <view class="ira-label-wrap">
            <text class="ira-label">{{ $t('ehs.illegalDetailDefaulter') }}</text>
          </view>
          <view class="ira-field-right">
            <text
              :class="defaultersLabel ? 'ira-value' : 'ira-placeholder'"
            >
              {{
                defaultersLabel || $t('common.pleaseSelect')
              }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="ira-field"
          hover-class="ira-field--hover"
          :hover-stay-time="100"
          @click="onSelectTime"
        >
          <view class="ira-label-wrap">
            <text class="ira-required">*</text>
            <text class="ira-label">{{ $t('ehs.illegalDetailTime') }}</text>
          </view>
          <view class="ira-field-right">
            <text :class="timeLabel ? 'ira-value' : 'ira-placeholder'">
              {{ timeLabel || $t('common.pleaseSelect') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view
          class="ira-field"
          hover-class="ira-field--hover"
          :hover-stay-time="100"
          @click="onSelectRegion"
        >
          <view class="ira-label-wrap">
            <text class="ira-label">{{ $t('ehs.illegalAddRegion') }}</text>
          </view>
          <view class="ira-field-right">
            <text :class="regionLabel ? 'ira-value' : 'ira-placeholder'">
              {{ regionLabel || $t('ehs.illegalAddRegionPlaceholder') }}
            </text>
            <u-icon name="arrow-right" size="28rpx" color="#c8c9cc" />
          </view>
        </view>

        <view class="ira-field">
          <view class="ira-label-wrap">
            <text class="ira-required">*</text>
            <text class="ira-label">{{ $t('ehs.illegalDetailAddress') }}</text>
          </view>
          <input
            v-model="form.address"
            class="ira-input"
            type="text"
            :placeholder="$t('ehs.illegalAddAddressPlaceholder')"
            placeholder-class="ira-input-ph"
          />
        </view>

        <view class="ira-field">
          <view class="ira-label-wrap">
            <text class="ira-label">{{ $t('ehs.illegalDetailDiscover') }}</text>
          </view>
          <input
            v-model="form.discover"
            class="ira-input"
            type="text"
            maxlength="100"
            :placeholder="$t('ehs.illegalAddDiscoverPlaceholder')"
            placeholder-class="ira-input-ph"
          />
        </view>

        <view class="ira-field ira-field--block">
          <text class="ira-label">{{ $t('ehs.illegalAddPhotos') }}</text>
          <view class="ira-images">
            <view
              v-for="(img, index) in form.images"
              :key="index"
              class="ira-image-wrap"
            >
              <image
                class="ira-image"
                :src="resolveImageUrl(img)"
                mode="aspectFill"
                @click="onPreviewImage(index)"
              />
              <view class="ira-image-del" @click.stop="onRemoveImage(index)">
                <u-icon name="close" size="22rpx" color="#ffffff" />
              </view>
            </view>
            <view
              class="ira-image-add"
              hover-class="ira-field--hover"
              :hover-stay-time="100"
              @click="onAddImage"
            >
              <u-icon name="plus" size="48rpx" color="#c0c4cc" />
            </view>
          </view>
        </view>

        <view class="ira-field ira-field--block">
          <view class="ira-label-wrap">
            <text class="ira-required">*</text>
            <text class="ira-label">{{ $t('ehs.illegalDetailActivity') }}</text>
          </view>
          <textarea
            v-model="form.activity"
            class="ira-textarea"
            maxlength="500"
            :placeholder="$t('ehs.illegalAddActivityPlaceholder')"
            placeholder-class="ira-textarea-ph"
            auto-height
          />
        </view>

        <view class="ira-field ira-field--block">
          <text class="ira-label">{{ $t('ehs.illegalDetailBasis') }}</text>
          <textarea
            v-model="form.basis"
            class="ira-textarea"
            maxlength="1000"
            :placeholder="$t('ehs.illegalAddBasisPlaceholder')"
            placeholder-class="ira-textarea-ph"
            auto-height
          />
        </view>

        <view class="ira-field ira-field--block">
          <text class="ira-label">{{ $t('ehs.illegalDetailOpinion') }}</text>
          <textarea
            v-model="form.opinion"
            class="ira-textarea"
            maxlength="1000"
            :placeholder="$t('ehs.illegalAddOpinionPlaceholder')"
            placeholder-class="ira-textarea-ph"
            auto-height
          />
        </view>

        <view class="ira-field ira-field--block">
          <text class="ira-label">{{ $t('ehs.illegalDetailResult') }}</text>
          <textarea
            v-model="form.result"
            class="ira-textarea"
            maxlength="1000"
            :placeholder="$t('ehs.illegalAddResultPlaceholder')"
            placeholder-class="ira-textarea-ph"
            auto-height
          />
        </view>
      </view>
    </scroll-view>

    <view class="ira-footer">
      <view
        class="ira-footer-btn"
        :class="{ 'ira-footer-btn--disabled': isSubmitting }"
        :hover-class="!isSubmitting ? 'ira-footer-btn--active' : ''"
        :hover-stay-time="100"
        @click="doSubmit"
      >
        <text class="ira-footer-btn-txt">{{
          $t('ehs.illegalAddSubmit')
        }}</text>
      </view>
    </view>

    <u-picker
      :show="partyPickerShow"
      :columns="partyPickerColumns"
      key-name="label"
      @confirm="onPartyConfirm"
      @cancel="partyPickerShow = false"
      @close="partyPickerShow = false"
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

    <service-dept-picker-popup
      :show="deptPickerShow"
      :mode="deptPickerMode"
      :selected-id="
        isInside ? form.department?.id || '' : form.supplier?.id || ''
      "
      @close="deptPickerShow = false"
      @confirm="onDepartmentConfirm"
    />

    <org-account-picker-popup
      :show="accountPickerShow"
      :title="$t('ehs.illegalAddDefaulterTitle')"
      :multiple="true"
      :default-user="form.defaulters"
      :dep-uuid="accountDepUuid"
      :dep-id="accountDepId"
      @close="accountPickerShow = false"
      @confirm="onAccountConfirm"
    />

    <illegal-person-admission-picker-popup
      :show="admissionPickerShow"
      :supplier-id="form.supplier?.id || ''"
      :selected="form.personAdmissions"
      @close="admissionPickerShow = false"
      @confirm="onAdmissionConfirm"
    />

    <illegal-area-picker-popup
      :show="areaPickerShow"
      :selected-id="form.region?.id || ''"
      @close="areaPickerShow = false"
      @confirm="onRegionConfirm"
    />
  </view>
</template>

<script setup>
import { AppDateTimePicker } from '@/components/common/date-picker';
import OrgAccountPickerPopup from '@/pages/repair/components/org-account-picker-popup.vue';
import ServiceDeptPickerPopup from '@/pages/repair/components/service-dept-picker-popup.vue';
import IllegalAreaPickerPopup from './components/illegal-area-picker-popup.vue';
import IllegalPersonAdmissionPickerPopup from './components/illegal-person-admission-picker-popup.vue';
import { useAddIllegalRegistration } from './composables/use-add-illegal-registration.js';

const {
  theme,
  form,
  isSubmitting,
  isInside,
  partyLabel,
  departmentLabel,
  defaultersLabel,
  timeLabel,
  regionLabel,
  deptPickerMode,
  accountDepUuid,
  accountDepId,
  partyPickerShow,
  partyPickerColumns,
  datetimePickerShow,
  datetimePickerValue,
  deptPickerShow,
  accountPickerShow,
  admissionPickerShow,
  areaPickerShow,
  resolveImageUrl,
  initAddIllegalPage,
  onSelectParty,
  onPartyConfirm,
  onSelectDepartment,
  onDepartmentConfirm,
  onSelectDefaulter,
  onAccountConfirm,
  onAdmissionConfirm,
  onSelectTime,
  onDatetimeConfirm,
  onSelectRegion,
  onRegionConfirm,
  onAddImage,
  onRemoveImage,
  onPreviewImage,
  doSubmit,
} = useAddIllegalRegistration();

addIllegalPageApi.initAddIllegalPage = initAddIllegalPage;
</script>

<script>
const addIllegalPageApi = {};

export default {
  onLoad() {
    addIllegalPageApi.initAddIllegalPage?.();
  },
};
</script>

<style lang="scss" scoped>
@import './utils/add-illegal-registration-shared.scss';
</style>
