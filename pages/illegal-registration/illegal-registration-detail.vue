<template>
  <view class="ird-page">
    <custom-nav-bar
      :title="$t('ehs.illegalDetailTitle')"
      :show-back="true"
      bg-color="#ffffff"
      :tint-color="ILLEGAL_REGISTRATION_THEME.navTint"
      :blur="false"
    />

    <scroll-view class="ird-scroll" scroll-y :show-scrollbar="false">
      <view v-if="detail" class="ird-content">
        <illegal-registration-detail-panel
          :detail="detail"
          @preview="onPreviewImage"
        />
      </view>
      <view v-else-if="!loading" class="ird-empty">
        {{
          loadError
            ? $t('ehs.illegalDetailLoadFailed')
            : $t('ehs.illegalDetailEmpty')
        }}
      </view>
    </scroll-view>
  </view>
  <custom-global-modal />
</template>

<script setup>
import { ILLEGAL_REGISTRATION_THEME } from './utils/illegal-registration-theme.js';
import IllegalRegistrationDetailPanel from './components/illegal-registration-detail-panel.vue';
import { useIllegalRegistrationDetail } from './composables/use-illegal-registration-detail.js';

const {
  loading,
  loadError,
  detail,
  initIllegalDetailPage,
  onPreviewImage,
} = useIllegalRegistrationDetail();

illegalDetailPageApi.initIllegalDetailPage = initIllegalDetailPage;
</script>

<script>
/** script setup 与选项式生命周期作用域隔离，通过桥接对象注册页面回调 */
const illegalDetailPageApi = {};

export default {
  onLoad(options) {
    illegalDetailPageApi.initIllegalDetailPage?.(options);
  },
};
</script>

<style lang="scss" scoped>
@import './utils/illegal-registration-detail-shared.scss';
</style>
