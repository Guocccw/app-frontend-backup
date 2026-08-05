<template>
  <view class="report-card" @click="$emit('click', item)">
    <view class="report-title">
      <text>【{{ item.code }}】</text>
      <text>{{ item.name }}</text>
    </view>
    <image
      class="report-decoration"
      src="/static/image/energy-running-report/card-decoration.png"
      mode="aspectFit"
    />

    <view class="gauge">
      <app-echart class="gauge-chart" :option="item.chartOption"></app-echart>
      <view class="gauge-text">
        <text class="gauge-text__label">{{ item.gaugeLabel }}</text>
        <text class="gauge-text__value">{{ item.runRateText }}</text>
      </view>
    </view>

    <view class="metric-grid">
      <view class="metric-tile">
        <view class="metric-value">
          <view class="metric-dot metric-dot--idle"></view>
          <text class="metric-value__text">{{ item.idlePower }} kWh</text>
        </view>
        <text class="metric-label">{{ $t('energy.noLoadPower') }}</text>
      </view>
      <view
        v-for="row in item.statusRows"
        :key="row.label + row.tone"
        class="metric-tile"
      >
        <view class="metric-value">
          <view class="metric-dot" :class="`metric-dot--${row.tone}`"></view>
          <text class="metric-value__text">{{ row.valueText }}</text>
        </view>
        <text class="metric-label">{{ row.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppEchart from '@/components/app-echart/app-echart.vue';

defineProps({
  item: { type: Object, required: true },
});

defineEmits(['click']);
</script>

<style scoped lang="scss">
.report-card {
  position: relative;
  min-height: $runningReportCardMinHeight;
  margin: 0 $runningReportPageGap $runningReportSectionGap;
  padding: $runningReportCardPaddingTop $runningReportCardPaddingX
    $runningReportCardPaddingBottom;
  border-radius: $runningReportCardRadius;
  background: $runningReportCardBg;
  box-sizing: border-box;
  overflow: hidden;
}

.report-title {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: $runningReportTitleGap;
  max-width: calc(100% - #{$runningReportTitleReserve});
  color: $runningReportTextColor;
  font-size: $runningReportTitleSize;
  line-height: $runningReportTitleLineHeight;
  font-weight: $runningReportTitleWeight;
  overflow: hidden;
  white-space: nowrap;
}

.report-title text:first-child {
  flex: none;
}

.report-title text:last-child {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.report-decoration {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 1;
  width: $runningReportDecorationWidth;
  height: $runningReportDecorationHeight;
  pointer-events: none;
}

.gauge {
  position: relative;
  z-index: 2;
  width: 100%;
  height: $runningReportGaugeHeight;
  margin: $runningReportGaugeTopGap auto 0;
  overflow: hidden;
}

.gauge-chart {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.gauge-text {
  position: absolute;
  left: 0;
  right: 0;
  top: $runningReportGaugeTextTop;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}

.gauge-text__label {
  color: $runningReportSecondaryTextColor;
  font-size: $runningReportGaugeLabelSize;
  line-height: $runningReportGaugeLabelLineHeight;
}

.gauge-text__value {
  margin-top: $runningReportGaugeValueTopGap;
  color: $runningReportTextColor;
  font-size: $runningReportGaugeValueSize;
  line-height: $runningReportGaugeValueLineHeight;
  font-weight: $runningReportGaugeValueWeight;
}

.metric-grid {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: $runningReportMetricColumnGap;
  row-gap: $runningReportMetricRowGap;
}

.metric-tile {
  height: $runningReportMetricHeight;
  padding: 0 $runningReportMetricPaddingX;
  border-radius: $runningReportMetricRadius;
  background: $runningReportMetricBg;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.metric-value {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: $runningReportMetricValueGap;
}

.metric-dot {
  flex: none;
  width: $runningReportMetricDotSize;
  height: $runningReportMetricDotSize;
  border-radius: 50%;
}

.metric-dot--idle {
  background: $runningReportIdleColor;
}

.metric-dot--system-stop {
  background: $runningReportSystemStopColor;
}

.metric-dot--effective {
  background: $runningReportEffectiveColor;
}

.metric-dot--invalid {
  background: $runningReportInvalidColor;
}

.metric-value__text {
  min-width: 0;
  color: $runningReportTextColor;
  font-size: $runningReportMetricValueSize;
  line-height: $runningReportMetricValueLineHeight;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.metric-label {
  margin-top: $runningReportMetricLabelTopGap;
  color: $runningReportSecondaryTextColor;
  font-size: $runningReportMetricLabelSize;
  line-height: $runningReportMetricLabelLineHeight;
}
</style>
