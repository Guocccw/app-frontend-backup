<!--
  报表搜索：统一「筛选」入口
  - 只传 config（search-config），不传 query
  - 通用块：datePicker / dateRange / grain / presets（有配置才显示）
  - draftQuery：唯一条件状态；打开拍 snapshot；取消还原；确认 emit
  - #fields：业务条件，作用域 draft + update(key, value)
-->


<template>
  <view class="report-search">
    <view class="report-search-trigger" @click="openFilter">
      <text class="report-search-trigger-text">{{ t('system.reportSearchFilter') }}</text>
      <image class="report-search-arrow" src="/static/image/report/arrowdown.png" mode="aspectFit" />
    </view>

    <!-- 点击【筛选】文字 → openFilter() → filterVisible = true
    → 第一层底部抽屉 u-popup 从底部滑出（筛选面板）

    在抽屉里面点击【选择日期 / 开始时间 / 结束时间】
    → 触发 openDateSidePicker / openRangeSidePicker
    → sidePickerShow = true
    → 第二层日期滚轮 u-datetime-picker 再次从底部滑出，盖在抽屉上面
    -->
    <!-- 第 2 层：u-popup 整个筛选抽屉面板（带灰色遮罩） -->
     <!--  1）组件层级（两层弹窗嵌套）
        第一层：u-popup 底部大抽屉（筛选主面板，包含粒度、快捷日期按钮、单行日期选择行）
        第二层：u-datetime-picker 二级日期滚轮弹窗（只负责选年月日，必须脱离 scroll-view 防止被裁剪）
     -->
    <u-popup
      :show="filterVisible"
      mode="bottom"
      round="16"
      :close-on-click-overlay="false"
      @close="closeFilter"   
    >
      <view class="report-search-popup">
        <view class="report-search-popup-head">
          <text class="report-search-popup-action" @click="closeFilter">{{ t('common.cancel') }}</text>
          <text class="report-search-popup-title">{{ t('system.reportSearchFilter') }}</text>
          <text class="report-search-popup-action report-search-popup-action--primary" @click="confirmFilter">
            {{ t('common.confirm') }}
          </text>
        </view>

        <!-- 条件区可滚动：横屏矮窗 / 业务字段多时避免顶出视口（对齐智脑 max-height） -->
         <!-- scroll-view 默认自带 overflow: hidden，如果把 Picker 塞进滚动容器内部，弹出会直接被截断看不见； -->
        <scroll-view scroll-y class="report-search-popup-body" :show-scrollbar="false">
          <view class="report-search-panel">
            <!-- 通用：按小时 / 按天 -->
             <!-- 有config.grain才渲染粒度按钮 父传了grain → 显示粒度切换按钮 
              只要 config 这个大对象里面存在 grain 这个属性，不管 grain 里面是什么内容，Vue 都判定为 true，直接渲染按钮。
             -->
            <view v-if="config.grain" class="report-search-chips-block">
              <view
                v-for="item in grainOptions"
                :key="item.value"
                class="report-search-chip report-search-chip--outline"
                :class="{ 'report-search-chip--outline-active': readDraft(config.grain.key) === item.value }"
                @click="updateDraft(config.grain.key, item.value)"
              >
                <text class="report-search-chip-text">{{ item.label }}</text>
              </view>
            </view>

            <!-- 通用：年/月/日  父没有配置datePicker所以是false-->
            <!-- 在抽屉里面点击【选择日期 / 开始时间 / 结束时间】 -->
             <!-- → 触发 openDateSidePicker / openRangeSidePicker → sidePickerShow = true 弹出小日历滚轮-->

            <view v-if="config.datePicker" class="report-search-row" @click="openDateSidePicker">
              <text class="report-search-row-label">{{ t('system.reportDatePickerTitle') }}</text>
              <view class="report-search-row-value">
                <text class="report-search-row-text">{{ readDraft(config.datePicker.key) || t('common.pleaseSelect') }}</text>
                <u-icon name="arrow-right" size="28rpx" color="#999999" />
              </view>
            </view>

            <!-- 通用：时间范围 -->
            <!-- 有config.dateRange才渲染起止日期行 -->
            <template v-if="config.dateRange">
              <view class="report-search-row" @click="openRangeSidePicker(0)">
                <text class="report-search-row-label">{{ t('system.reportDateRangeStart') }}</text>
                <view class="report-search-row-value">
                  <text class="report-search-row-text">{{ readDraft(config.dateRange.startKey) || t('common.pleaseSelect') }}</text>
                  <u-icon name="arrow-right" size="28rpx" color="#999999" />
                </view>
              </view>
              <view class="report-search-row" @click="openRangeSidePicker(1)">
                <text class="report-search-row-label">{{ t('system.reportDateRangeEnd') }}</text>
                <view class="report-search-row-value">
                  <text class="report-search-row-text">{{ readDraft(config.dateRange.endKey) || t('common.pleaseSelect') }}</text>
                  <u-icon name="arrow-right" size="28rpx" color="#999999" />
                </view>
              </view>
            </template>

            <!-- 通用：快捷区间（依赖 dateRange） -->
             <!-- presets依赖dateRange -->
            <view v-if="config.presets && config.dateRange" class="report-search-chips-block report-search-chips-block--wrap">
              <view
                v-for="item in presetOptions"
                :key="item.value"
                class="report-search-chip report-search-chip--pill"
                :class="{ 'report-search-chip--pill-active': readDraft(config.presets.key) === item.value }"
                @click="selectPreset(item.value)"
              >
                <text class="report-search-chip-text">{{ item.label }}</text>
              </view>
            </view>

            <!-- 个性化：页面可塞多个业务条件 -->
            <slot name="fields" :draft="draftQuery" :update="updateDraft"></slot>
          </view>
        </scroll-view>

        <!-- 二级时间选择放在滚动区外，避免被裁切 -->
        <!-- u-datetime-picker 底部日期滚轮弹窗-->
         <!-- 你把 u-datetime-picker 放在滚动容器同级、popup 最外层内部，脱离滚动裁切区域，从根源解决裁剪。 -->
        <u-datetime-picker 
          :show="sidePickerShow" 
          v-model="sidePickerValue"
          :mode="sidePickerMode"
          @confirm="onSidePickerConfirm"
          @cancel="sidePickerShow = false"
          @close="sidePickerShow = false"
        />
      </view>
    </u-popup>
  </view>
</template>

<script setup>

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  buildReportPresetRange,
  formatReportDate,
  formatReportDateByMode,
  isValidReportDateRange,
  parseReportDate,
  parseReportDateByMode,
} from '../utils/report-date-range.js';
import { buildStateFromConfig } from '../utils/search-config.js';

/** 筛选配置：有对应块才展示；业务字段走 #fields */
// props 是语法关键字（
//props.config是父组件传过来的数据，子组件不能直接修改，所以用 ref 包装一下，防止修改原始数据，并赋值给draftQuery
const props = defineProps({
  /**
   * {
   *   datePicker: { key, mode, default }, // default 为日期 preset，如 today
   *   dateRange: { startKey, endKey, default }, // default 为日期 preset：today / pastWeek / week …
   *   grain: { key, default }, // hour | day
   *   presets: { key, default }, // 快捷 chip 初始高亮，可空；与 dateRange.default 独立
   * }
   */
  // 这边才是父组件传值的属性名
  config: {
    type: Object,
    default: () => ({}),
  },
});

/** 确认筛选时向外抛出当前 draftQuery 整包条件 */
// 子抛给父事件：change
const emit = defineEmits(['change']);

const { t } = useI18n();

/** 粒度：按小时 / 按天 */
const grainOptions = computed(() => [
  //第一次循环渲染按小时
  { value: 'hour', label: t('system.reportSearchGrainHour') },
  //第二次循环渲染按天
  { value: 'day', label: t('system.reportSearchGrainDay') },
]);

/** 快捷区间 */
const presetOptions = computed(() => [
  { value: 'today', label: t('system.reportSearchPresetToday') },
  { value: 'week', label: t('system.reportSearchPresetWeek') },
  { value: 'month', label: t('system.reportSearchPresetMonth') },
  { value: 'lastMonth', label: t('system.reportSearchPresetLastMonth') },
  { value: 'last30', label: t('system.reportSearchPresetLast30') },
]);

/** 筛选主弹窗是否显示 */
const filterVisible = ref(false);

/** 当前筛选条件；确认后保留，取消靠快照还原 */
// props.config是父组件传过来的数据，子组件不能直接修改，所以用 ref 包装一下，防止修改原始数据，并赋值给draftQuery
//props.config是子组件接收到的
//传参数给buildStateFromConfig 改成后端能看懂的形式，ref包装一下给draftQuery
const draftQuery = ref(buildStateFromConfig(props.config));
/** 打开弹窗时的快照，取消时还原 */
// 刚打开看到的样子，靠这个复原
const openSnapshot = ref(null);
/** 二级时间滚轮显隐 */
const sidePickerShow = ref(false);
/** 滚轮时间戳（回显用） */
// 3. sidePickerShow = 【小日历滚轮开关】
// 点日期弹出来的底部时间滚轮，true弹出，false收起
const sidePickerValue = ref(Date.now());
/** 滚轮目标：'datePicker' | 'rangeStart' | 'rangeEnd' */
const sidePickerTarget = ref('');

/** 读 draft 某字段，缺省空串 */
const readDraft = key => draftQuery.value[key] ?? '';

/** 写 draft 某字段 */
const updateDraft = (key, value) => {
  draftQuery.value = { ...draftQuery.value, [key]: value };
};

/** 点快捷项：写起止 + 当前快捷 key */
const selectPreset = preset => {
  const { startKey, endKey } = props.config.dateRange;
  const range = buildReportPresetRange(preset);
  draftQuery.value = {
    ...draftQuery.value,
    [startKey]: range.start,
    [endKey]: range.end,
    [props.config.presets.key]: preset,
  };
};

/** 打开筛选 */
const openFilter = () => {
  //对象展开运算符（浅拷贝）加 ... 等于：复制一份全新一模一样的对象给 openSnapshot
  //openSnapshot 就是点开瞬间拍的一张数据照片，取消时回滚用。
  openSnapshot.value = { ...draftQuery.value }; //就是面板出来之前
  sidePickerShow.value = false;
  filterVisible.value = true;
};

/** 取消：还原快照并关窗 */
const closeFilter = () => {
  if (openSnapshot.value) {
    draftQuery.value = { ...openSnapshot.value };
    openSnapshot.value = null;
  }
  sidePickerShow.value = false;
  filterVisible.value = false;
};

/** 确认：校验区间后 emit，保留 draft */
const confirmFilter = () => {
  const rangeConf = props.config.dateRange;
  if (rangeConf) {
    const start = readDraft(rangeConf.startKey);
    const end = readDraft(rangeConf.endKey);
    if (start && end && !isValidReportDateRange(start, end)) {
      showNoticeModal({ title: t('system.reportDateRangeInvalid'), icon: 'none' });
      return;
    }
  }
  openSnapshot.value = null;
  emit('change', { ...draftQuery.value });
  sidePickerShow.value = false;
  filterVisible.value = false;
};

/** 打开单日滚轮 */
const openDateSidePicker = () => {
  // 得到值
  const conf = props.config.datePicker;
  sidePickerTarget.value = 'datePicker';
  const mode = conf.mode || 'day';
  // 时间戳回显成字符串
  sidePickerValue.value = parseReportDateByMode(readDraft(conf.key), mode) || Date.now();
  // 打开弹窗
  sidePickerShow.value = true;
};

/** 打开区间起止滚轮；index 0=开始 1=结束 */
const openRangeSidePicker = index => {
  const conf = props.config.dateRange;
  sidePickerTarget.value = index === 0 ? 'rangeStart' : 'rangeEnd';
  const text = index === 0 ? readDraft(conf.startKey) : readDraft(conf.endKey);
  sidePickerValue.value = parseReportDate(text) || Date.now();
  sidePickerShow.value = true;
};

/** 滚轮确定：写回字符串；区间非法则 toast 且不关 */
const onSidePickerConfirm = event => {
  const ts = Number(event?.value ?? sidePickerValue.value);
  // console.log('字符串',ts)
  // 单个时间处理
  if (sidePickerTarget.value === 'datePicker') {
    const conf = props.config.datePicker;
    updateDraft(conf.key, formatReportDateByMode(ts, conf.mode || 'day'));
    sidePickerShow.value = false;
    return;
  }

  // 时间范围处理
  const conf = props.config.dateRange;
  // 根据mode得到字符串时间
  const nextDate = formatReportDate(ts);
  const start = sidePickerTarget.value === 'rangeStart' ? nextDate : readDraft(conf.startKey);
  const end = sidePickerTarget.value === 'rangeEnd' ? nextDate : readDraft(conf.endKey);

  // 结束时间小于开始时间，toast提示
  if (start && end && !isValidReportDateRange(start, end)) {
    showNoticeModal({ title: t('system.reportDateRangeInvalid'), icon: 'none' });
    return;
  }

  const key = sidePickerTarget.value === 'rangeStart' ? conf.startKey : conf.endKey;
  updateDraft(key, nextDate);
  // 手工改日期后取消快捷项高亮
  if (props.config.presets?.key) {
    updateDraft(props.config.presets.key, '');
  }
  sidePickerShow.value = false;
};
</script>

<style lang="scss" scoped>
.report-search {
  display: flex;
  align-items: center;
}

.report-search-trigger {
  display: flex;
  align-items: center;
  min-width: fit-content;
}

.report-search-trigger-text {
  color: #333333;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.report-search-arrow {
  width: 16px;
  height: 16px;
  margin-left: 5px;
}

.report-search-popup {
  display: flex;
  flex-direction: column;
  max-height: 80vh;
  box-sizing: border-box;
  /* 底 + 左右安全区：横屏刘海/圆角机型内容不贴边 */
  padding-top: 0;
  padding-right: calc(24rpx + constant(safe-area-inset-right));
  padding-right: calc(24rpx + env(safe-area-inset-right));
  padding-bottom: calc(28rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(28rpx + env(safe-area-inset-bottom));
  padding-left: calc(24rpx + constant(safe-area-inset-left));
  padding-left: calc(24rpx + env(safe-area-inset-left));
  background: #ffffff;
}

.report-search-popup-head {
  flex-shrink: 0;
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

/* 头栏固定，条件列表超高时滚动；预留下头部与底 padding 空间 */
.report-search-popup-body {
  max-height: calc(80vh - 96rpx - 56rpx);
  box-sizing: border-box;
}

.report-search-popup-title {
  color: #333333;
  font-size: 30rpx;
  font-weight: 600;
}

.report-search-popup-action {
  min-width: 96rpx;
  color: #777777;
  font-size: 28rpx;
  line-height: 40rpx;
}

.report-search-popup-action--primary {
  color: #1677ff;
  text-align: right;
}

.report-search-panel {
  border-radius: 12rpx;
  overflow: hidden;
  border: 1rpx solid #edf1f7;
}

.report-search-chips-block {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx 24rpx;
  background: #ffffff;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.report-search-chips-block--wrap {
  flex-wrap: wrap;
}

.report-search-chips-block:last-child {
  border-bottom: 0;
}

.report-search-chip {
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.report-search-chip--outline {
  min-width: 140rpx;
  height: 56rpx;
  padding: 0 24rpx;
  border-radius: 8rpx;
  border: 1rpx solid #d0d5dd;
}

.report-search-chip--outline-active {
  border-color: #1677ff;
}

.report-search-chip--outline-active .report-search-chip-text {
  color: #1677ff;
}

.report-search-chip--pill {
  height: 52rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  background: #f2f3f5;
}

.report-search-chip--pill-active {
  background: #e8f3ff;
}

.report-search-chip--pill-active .report-search-chip-text {
  color: #1677ff;
}

.report-search-chip-text {
  color: #333333;
  font-size: 26rpx;
  line-height: 1;
}

.report-search-row {
  height: 84rpx;
  padding: 0 28rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1rpx solid #edf1f7;
  box-sizing: border-box;
}

.report-search-row:last-child {
  border-bottom: 0;
}

.report-search-row-label {
  color: #333333;
  font-size: 28rpx;
  flex-shrink: 0;
  margin-right: 24rpx;
}

.report-search-row-value {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 0;
  flex: 1;
  justify-content: flex-end;
}

.report-search-row-text {
  color: #52627a;
  font-size: 28rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
