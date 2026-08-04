<template>
  <view class="ck-redirect-page" />
  <custom-global-modal />
</template>

<script setup>
import {
  NATIVE_COCKPIT_IDS,
  redirectToCockpitTab,
} from './utils/cockpit-native-routes.js';

onLoad(() => {
  redirectToCockpitTab(NATIVE_COCKPIT_IDS.environmental);
});
</script>

<style lang="scss" scoped>
.ck-redirect-page {
  min-height: 100vh;
  background-color: $uni-bg-color-grey;
}
</style>
