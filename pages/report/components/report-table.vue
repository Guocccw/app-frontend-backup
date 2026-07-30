<script setup>
/**
 * 报表宽表外壳（迁移自智脑 ts-table）
 * - 竖屏 / 横屏两套 table 组件，FAB 切换布局
 * - App 真机锁方向；H5 仅切换表格布局，不锁物理屏幕
 * - 插槽 tabs / name / search 供页面扩展查询条件
 * - 表尾只透传 footerRows（页面 util 对齐后的 cells；勿给表尾加 sticky）
 */
import { onMounted, onUnmounted, ref } from 'vue';
import { onBackPress } from '@dcloudio/uni-app';
// #ifdef APP-HARMONY
import { lockAppScreenOrientation } from '@/utils/harmony-api.js';
// #endif
import ReportLandscapeTable from './report-landscape-table.vue';
import ReportPortraitTable from './report-portrait-table.vue';

//父页面获取父→ 当前外壳组件 的入参
//我这个自组建允许父页面传入以下参数，defineProps()写在子组件ReportTable.vue内部
const props = defineProps({
  // 自定义表格header
  //columns核心必须传，
  // 自定义表格header，控制表头和表身合并
  columns: {
    type: Array, //数组，就是你前面代码里的 FACTORY_DAILY_COLUMNS
    default: () => [],
  },
  // 表格数据源
  //核心：必须传 表格渲染的数据数组，也就是 buildFactoryDailyMockRows(date) 返回的树形数组
  dataSource: {
    type: Array,
    default: () => [],
  },
  // 列表渲染唯一标识，优化 dom diff，默认使用数据里的 id 字段。
  rowKey: {
    type: String,
    default: 'id',
  },
  // 表尾：[{ key, cells:[{ text, colspan?, rowspan?, align? }] }]
  footerRows: {
    type: Array,
    default: () => [],
  },
});
const screenOrientation = ref('portrait'); // 屏幕方向
const showHeader = ref(true); // 是否展示header
const isIos = ref(false); // 针对ios样式调整

//组件渲染完成之后，同步获取设备信息，判断是否是苹果系统
onMounted(() => {
  const systemInfo = uni.getSystemInfoSync();
  isIos.value = String(systemInfo.osName || '').toLowerCase().indexOf('ios') > -1;
});

/** 横竖屏切换 API：Android 走 plus，鸿蒙走 harmony-api */
const lockOrientation = landscape => {
  // #ifdef APP-PLUS
  try {
    plus.screen.lockOrientation(landscape ? 'landscape-primary' : 'portrait-primary');
  } catch (e) {
    console.warn('[report-table] lock orientation failed', e);
  }
  // #endif
  // #ifdef APP-HARMONY
  lockAppScreenOrientation(landscape ? 'landscape-primary' : 'portrait-primary');
  // #endif
};

const toggleHeader = () => {
  showHeader.value = !showHeader.value;
};

/** 竖屏 FAB：切横屏 */
const toggleLandscape = () => {
  screenOrientation.value = 'landscape';
  showHeader.value = true;
  lockOrientation(true);
};

onBackPress(() => {
  // 横屏变成竖屏，为true不返回上一个页面
  if (screenOrientation.value === 'landscape') {
    screenOrientation.value = 'portrait';
    lockOrientation(false);
    return true;
  }
  // 竖屏为false返回上一个页面
  return false;
});

/** 离开页时若仍在横屏，恢复竖屏 */
onUnmounted(() => {
  if (screenOrientation.value === 'landscape') {
    screenOrientation.value = 'portrait';
    lockOrientation(false);
  }
});
</script>

<template>
  <view
    class="report-table-shell"
    :class="{ 'report-table-shell--landscape': screenOrientation === 'landscape' }"
  >

    <!-- 横屏 -->
    <view v-show="screenOrientation === 'landscape'">
      <view
        v-if="showHeader"
        class="land-header"
        :class="{ 'land-ios': isIos, 'land-android': !isIos }"
      >
        <slot name="tabs"></slot>
        <view class="land-header-middle">
          <slot name="name"></slot>
        </view>
        <slot name="search"></slot>
      </view>
      <view
        :class="{
          'land-ios': isIos,
          'land-android': !isIos,
          'has-header': showHeader,
          'no-header': !showHeader,
        }"
      >
        <report-landscape-table
          :columns="columns"
          :data-source="dataSource"
          :row-key="rowKey"
          :is-ios="isIos"
          :footer-rows="footerRows"
        />
      </view>
    </view>

    <!-- 竖屏 -->
    <view v-show="screenOrientation === 'portrait'">
      <view class="port-header">
        <slot name="tabs"></slot>
        <view class="port-sub-header">
          <view class="port-sub-header-left">
            <slot name="name"></slot>
          </view>
          <view class="port-sub-header-right">
            <slot name="search"></slot>
          </view>
        </view>
      </view>
      <report-portrait-table
        class="port-table"
        :columns="columns"
        :data-source="dataSource"
        :row-key="rowKey"
        :is-ios="isIos"
        :footer-rows="footerRows"
      />
    </view>

    <!-- 竖屏图标 => 点击切横屏 -->
    <view v-if="screenOrientation === 'portrait'" class="fab" @click="toggleLandscape">
      <image class="fab-image" src="/static/image/report/flip.png" mode="aspectFit" />
    </view>
    <!-- 横屏图标 => 点击折叠/展开顶栏 -->
    <view v-if="screenOrientation === 'landscape'" class="fab" @click="toggleHeader">
      <image class="fab-image" src="/static/image/report/full.png" mode="aspectFit" />
    </view>
  </view>
</template>

<style lang="scss" scoped>
.report-table-shell {
  min-height: 100vh;
  background: #ffffff;
}

.report-table-shell--landscape {
  height: 100vh;
  overflow: hidden;
}

.port-header {
  display: flex;
  flex-direction: column;
  padding: 10px 16px;
  box-shadow: 0 4px 8px 0 #0000000d;
  margin-bottom: 10px;
  gap: 10px;
}

.port-sub-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.port-sub-header-left {
  display: flex;
  gap: 3px;
  justify-content: flex-start;
  align-items: center;
  max-width: 80%;
  color: #333333;
  font-size: 16px;
  font-weight: 700;
}

.port-sub-header-right {
  min-width: fit-content;
}

.port-table {
  margin: 0 16px;
}

.land-ios {
  padding-left: env(safe-area-inset-left);
  padding-right: env(safe-area-inset-right);
}

.land-android {
  padding-left: 24px;
  padding-right: 24px;
}

.land-header {
  display: flex;
  justify-content: space-between;
  box-shadow: 0 4px 8px 0 #0000000d;
  margin-bottom: 10px;
}

.land-header-middle {
  display: flex;
  gap: 3px;
  align-items: center;
  color: #333333;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  padding: 0 10px;
}

.has-header {
  height: calc(100vh - 70px);
  max-height: calc(100vh - 70px);
}

.no-header {
  height: calc(100vh - 10px);
  max-height: calc(100vh - 10px);
}

.fab {
  position: fixed;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 45px;
  height: 45px;
  background-color: rgba(4, 4, 4, 0.35);
  border-radius: 45px;
  z-index: 999;
  right: calc(15px + var(--window-right));
  bottom: calc(30px + var(--window-bottom));
}

.fab-image {
  width: 22px;
  height: 22px;
}
</style>
