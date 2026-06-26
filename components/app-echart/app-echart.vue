<template>
  <view :id="chartId" class="app-echart" :payload="payload" :change:payload="renderScript.update"></view>
</template>

<script setup>
import { computed, ref, toRaw } from 'vue';

const props = defineProps({
  option: {
    type: Object,
    default: () => ({})
  }
});

const chartId = ref(`app-echart-${Math.random().toString(36).slice(2)}`);

function cloneOption(value, cache = new WeakMap()) {
  const rawValue = toRaw(value);
  if (rawValue === null || typeof rawValue !== 'object') return rawValue;
  if (cache.has(rawValue)) return cache.get(rawValue);
  if (Array.isArray(rawValue)) {
    const result = [];
    cache.set(rawValue, result);
    rawValue.forEach((item, index) => {
      result[index] = cloneOption(item, cache);
    });
    return result;
  }
  const result = {};
  cache.set(rawValue, result);
  Object.keys(rawValue).forEach(key => {
    result[key] = cloneOption(rawValue[key], cache);
  });
  return result;
}

const emit = defineEmits(['chartClick']);

function handleChartClick(payload) {
  emit('chartClick', payload);
}

defineExpose({ handleChartClick });

const payload = computed(() => ({
  id: chartId.value,
  option: cloneOption(props.option)
}));
</script>

<script module="renderScript" lang="renderjs">
import * as echarts from 'echarts';

export default {
  data() {
    return {
      chart: null,
      option: null,
      timer: null,
      retryCount: 0,
      ownerInstance: null,
      clickBound: false
    };
  },
  beforeDestroy() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
    this.clickBound = false;
    this.ownerInstance = null;
  },
  methods: {
    getDom(id) {
      if (typeof document === 'undefined') return null;
      return document.getElementById(id);
    },
    // renderjs 运行在 WebView/H5，需按真实 DPR 初始化 canvas，否则高分辨率屏会发糊
    resolveDevicePixelRatio() {
      if (typeof window === 'undefined') return 1;
      const ratio = window.devicePixelRatio || 1;
      return Math.min(Math.max(ratio, 1), 3);
    },
    // renderjs 与逻辑层通信：ECharts click 回调到 Vue 再 emit chartClick
    bindChartClick() {
      if (!this.chart || this.clickBound) return;
      this.chart.on('click', params => {
        if (!this.ownerInstance) return;
        this.ownerInstance.callMethod('handleChartClick', {
          dataIndex: params.dataIndex,
          name: params.name,
          value: params.value,
          data: params.data
        });
      });
      this.clickBound = true;
    },
    // bar 系列缺少 coordinateSystem 时，ECharts 内部 barLayoutPolar 会读 undefined.type 抛错
    sanitizeOption(option) {
      if (!option || typeof option !== 'object') return null;
      if (!Array.isArray(option.series)) return option;

      const series = option.series.filter(item => item && item.type);
      const nextOption = series.length === option.series.length
        ? option
        : { ...option, series };

      const hasBarSeries = series.some(item => item.type === 'bar');
      if (!hasBarSeries) return nextOption;

      const hasCartesianAxes = nextOption.xAxis != null || nextOption.yAxis != null;
      const hasPolar = nextOption.polar != null;
      if (!hasCartesianAxes && !hasPolar) {
        return null;
      }

      return nextOption;
    },
    init() {
      if (this.chart) return true;
      const dom = this.getDom(this.option?.id);
      if (!dom || dom.nodeType !== 1 || !dom.clientWidth || !dom.clientHeight) return false;
      this.chart = echarts.init(dom, null, {
        devicePixelRatio: this.resolveDevicePixelRatio()
      });
      this.bindChartClick();
      return true;
    },
    update(payload, oldPayload, ownerInstance) {
      if (!payload || !payload.id || !payload.option) return;
      this.ownerInstance = ownerInstance;
      this.option = payload;
      this.retryCount = 0;
      this.render();
    },
    render() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
      if (!this.option?.option) return;
      if (!this.chart && !this.init()) {
        if (this.retryCount >= 30) return;
        this.retryCount += 1;
        this.timer = setTimeout(() => {
          this.render();
        }, 100);
        return;
      }
      if (this.chart) {
        const safeOption = this.sanitizeOption(this.option.option);
        if (!safeOption) return;
        try {
          this.chart.setOption(safeOption, true);
          this.chart.resize();
        } catch (error) {
          console.warn('[app-echart] setOption failed:', error);
        }
      }
    }
  }
};
</script>

<style scoped>
.app-echart {
  width: 100%;
  height: 100%;
}
</style>
