<template>
  <view class="ck-redirect-page" />
</template>

<script setup>
import {
  NATIVE_COCKPIT_IDS,
  redirectToCockpitTab,
} from '@/pages/cockpit/utils/cockpit-native-routes.js';

onLoad(() => {
  redirectToCockpitTab(NATIVE_COCKPIT_IDS.equipment);
});
</script>

<style lang="scss" scoped>
.ck-redirect-page {
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
}
</style>
