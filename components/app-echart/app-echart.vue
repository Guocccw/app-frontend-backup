<template>
  <!-- #ifdef H5 -->
  <view :id="chartId" class="app-echart"></view>
  <!-- #endif -->

  <!-- #ifndef H5 -->
  <view
    :id="chartId"
    class="app-echart"
    :payload="payload"
    :change:payload="renderScript.update"
  ></view>
  <!-- #endif -->
</template>

<script setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  toRaw,
  watch
} from 'vue';

// #ifdef H5
import * as echarts from 'echarts';
import { getECData } from 'echarts/lib/util/innerStore.js';
// #endif

const props = defineProps({
  option: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(['chartClick']);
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

function normalizeTooltip(tooltip) {
  if (!tooltip || typeof tooltip !== 'object') return tooltip;

  const normalized = {
    ...tooltip,
    triggerOn: 'none',
    renderMode: 'richText',
    confine: tooltip.confine ?? true,
    transitionDuration: 0
  };

  if (typeof tooltip.formatter === 'function') {
    const formatter = tooltip.formatter;
    normalized.formatter = function (...args) {
      const content = formatter.apply(this, args);
      return typeof content === 'string'
        ? content.replace(/<br\s*\/?>/gi, '\n')
        : content;
    };
  }

  return normalized;
}

function prepareOption(value) {
  const option = cloneOption(value);
  if (!option || option.tooltip == null) return option;

  option.tooltip = Array.isArray(option.tooltip)
    ? option.tooltip.map(normalizeTooltip)
    : normalizeTooltip(option.tooltip);
  return option;
}

function normalizeClickParams(params = {}) {
  return {
    dataIndex: params.dataIndex,
    name: params.name,
    value: params.value,
    data: params.data
  };
}

function handleChartClick(params) {
  emit('chartClick', normalizeClickParams(params));
}

defineExpose({ handleChartClick });

const payload = computed(() => ({
  id: chartId.value,
  option: prepareOption(props.option)
}));

// #ifdef H5
let chart = null;
let initTimer = null;
let retryCount = 0;
let chartDom = null;
let resizeObserver = null;
let touchEventName = '';
let mouseMoveEventName = '';
let mouseLeaveEventName = '';
let outsideEventNames = [];

function getChartDom() {
  if (typeof document === 'undefined') return null;
  return document.getElementById(chartId.value);
}

function isRenderableOption(option) {
  return option && Array.isArray(option.series) && option.series.some(item => item?.type);
}

function getEventPoint(event) {
  const source = event?.touches?.[0] || event?.changedTouches?.[0] || event;
  if (!chartDom || !Number.isFinite(source?.clientX) || !Number.isFinite(source?.clientY)) {
    return null;
  }

  const rect = chartDom.getBoundingClientRect();
  return {
    x: source.clientX - rect.left,
    y: source.clientY - rect.top
  };
}

function getTooltipOption() {
  const tooltip = chart?.getOption()?.tooltip;
  return Array.isArray(tooltip) ? tooltip[0] : tooltip;
}

function isManuallyControlledTooltip() {
  return getTooltipOption()?.triggerOn === 'none';
}

function isItemTooltip() {
  return (getTooltipOption()?.trigger || 'item') === 'item';
}

function findItemData(point) {
  let target = chart?.getZr().findHover(point.x, point.y).target;
  while (target) {
    const itemData = getECData(target);
    if (itemData?.seriesIndex != null && itemData?.dataIndex != null) {
      return itemData;
    }
    target = target.__hostTarget || target.parent;
  }
  return null;
}

function showItemTooltip(point) {
  const itemData = findItemData(point);
  if (!chart || !itemData) return;

  chart.dispatchAction({
    type: 'showTip',
    seriesIndex: itemData.seriesIndex,
    dataIndexInside: itemData.dataIndex,
    dataType: itemData.dataType
  });
}

function showTooltip(event) {
  if (event?.pointerType === 'mouse' && !isManuallyControlledTooltip()) return;
  const point = getEventPoint(event);
  if (!chart || !point) return;

  if (isItemTooltip()) {
    showItemTooltip(point);
    return;
  }

  chart.dispatchAction({
    type: 'showTip',
    x: point.x,
    y: point.y
  });
}

function showMouseTooltip(event) {
  if (event?.pointerType && event.pointerType !== 'mouse') return;
  if (!isManuallyControlledTooltip()) return;
  showTooltip(event);
}

function hideMouseTooltip(event) {
  if (event?.pointerType && event.pointerType !== 'mouse') return;
  if (!isManuallyControlledTooltip()) return;
  chart?.dispatchAction({ type: 'hideTip' });
}

function hideTooltipOutside(event) {
  if (!chart || !chartDom || chartDom.contains(event.target)) return;
  chart.dispatchAction({ type: 'hideTip' });
}

function bindDomEvents(dom) {
  chartDom = dom;
  const supportsPointer = typeof window !== 'undefined' && 'PointerEvent' in window;
  touchEventName = supportsPointer ? 'pointerdown' : 'touchstart';
  mouseMoveEventName = supportsPointer ? 'pointermove' : 'mousemove';
  mouseLeaveEventName = supportsPointer ? 'pointerleave' : 'mouseleave';
  outsideEventNames = supportsPointer ? ['pointerdown'] : ['touchstart', 'mousedown'];

  dom.addEventListener(touchEventName, showTooltip, {
    capture: true,
    passive: true
  });
  dom.addEventListener(mouseMoveEventName, showMouseTooltip, {
    capture: true,
    passive: true
  });
  dom.addEventListener(mouseLeaveEventName, hideMouseTooltip, {
    capture: true,
    passive: true
  });
  outsideEventNames.forEach(eventName => {
    document.addEventListener(eventName, hideTooltipOutside, {
      capture: true,
      passive: true
    });
  });

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => chart?.resize());
    resizeObserver.observe(dom);
  }
}

function unbindDomEvents() {
  if (chartDom && touchEventName) {
    chartDom.removeEventListener(touchEventName, showTooltip, true);
    chartDom.removeEventListener(mouseMoveEventName, showMouseTooltip, true);
    chartDom.removeEventListener(mouseLeaveEventName, hideMouseTooltip, true);
  }
  outsideEventNames.forEach(eventName => {
    document.removeEventListener(eventName, hideTooltipOutside, true);
  });
  resizeObserver?.disconnect();
  resizeObserver = null;
  chartDom = null;
  touchEventName = '';
  mouseMoveEventName = '';
  mouseLeaveEventName = '';
  outsideEventNames = [];
}

function initChart() {
  if (chart) return true;
  const dom = getChartDom();
  if (!dom || !dom.clientWidth || !dom.clientHeight) return false;

  chart = echarts.init(dom, null, { renderer: 'canvas' });
  chart.on('click', handleChartClick);
  bindDomEvents(dom);
  return true;
}

function scheduleRender() {
  if (initTimer) {
    clearTimeout(initTimer);
    initTimer = null;
  }

  const option = prepareOption(props.option);
  if (!isRenderableOption(option)) return;

  if (!initChart()) {
    if (retryCount >= 30) return;
    retryCount += 1;
    initTimer = setTimeout(scheduleRender, 100);
    return;
  }

  retryCount = 0;
  chart.setOption(option, true);
  chart.resize();
}

watch(
  () => props.option,
  () => nextTick(scheduleRender),
  { deep: true }
);

onMounted(() => {
  nextTick(scheduleRender);
});

onBeforeUnmount(() => {
  if (initTimer) clearTimeout(initTimer);
  unbindDomEvents();
  chart?.dispose();
  chart = null;
});
// #endif
</script>

<!-- #ifndef H5 -->
<script module="renderScript" lang="renderjs">
import * as echarts from 'echarts';
import { getECData } from 'echarts/lib/util/innerStore.js';

export default {
  data() {
    return {
      chart: null,
      payload: null,
      ownerInstance: null,
      timer: null,
      retryCount: 0,
      chartDom: null,
      touchEventName: '',
      mouseMoveEventName: '',
      mouseLeaveEventName: '',
      outsideEventNames: []
    };
  },
  beforeDestroy() {
    if (this.timer) clearTimeout(this.timer);
    this.unbindDomEvents();
    this.chart?.dispose();
    this.chart = null;
    this.ownerInstance = null;
  },
  methods: {
    cloneOption(value, cache = new WeakMap()) {
      if (value === null || typeof value !== 'object') return value;
      if (cache.has(value)) return cache.get(value);
      if (Array.isArray(value)) {
        const result = [];
        cache.set(value, result);
        value.forEach((item, index) => {
          result[index] = this.cloneOption(item, cache);
        });
        return result;
      }
      const result = {};
      cache.set(value, result);
      Object.keys(value).forEach(key => {
        result[key] = this.cloneOption(value[key], cache);
      });
      return result;
    },
    getDom() {
      if (typeof document === 'undefined') return null;
      return document.getElementById(this.payload?.id);
    },
    getEventPoint(event) {
      const source = event?.touches?.[0] || event?.changedTouches?.[0] || event;
      if (!this.chartDom || !Number.isFinite(source?.clientX) || !Number.isFinite(source?.clientY)) {
        return null;
      }

      const rect = this.chartDom.getBoundingClientRect();
      return {
        x: source.clientX - rect.left,
        y: source.clientY - rect.top
      };
    },
    getTooltipOption() {
      const tooltip = this.chart?.getOption()?.tooltip;
      return Array.isArray(tooltip) ? tooltip[0] : tooltip;
    },
    isManuallyControlledTooltip() {
      return this.getTooltipOption()?.triggerOn === 'none';
    },
    isItemTooltip() {
      return (this.getTooltipOption()?.trigger || 'item') === 'item';
    },
    findItemData(point) {
      let target = this.chart?.getZr().findHover(point.x, point.y).target;
      while (target) {
        const itemData = getECData(target);
        if (itemData?.seriesIndex != null && itemData?.dataIndex != null) {
          return itemData;
        }
        target = target.__hostTarget || target.parent;
      }
      return null;
    },
    showItemTooltip(point) {
      const itemData = this.findItemData(point);
      if (!this.chart || !itemData) return;

      this.chart.dispatchAction({
        type: 'showTip',
        seriesIndex: itemData.seriesIndex,
        dataIndexInside: itemData.dataIndex,
        dataType: itemData.dataType
      });
    },
    showTooltip(event) {
      if (event?.pointerType === 'mouse' && !this.isManuallyControlledTooltip()) return;
      const point = this.getEventPoint(event);
      if (!this.chart || !point) return;

      if (this.isItemTooltip()) {
        this.showItemTooltip(point);
        return;
      }

      this.chart.dispatchAction({
        type: 'showTip',
        x: point.x,
        y: point.y
      });
    },
    showMouseTooltip(event) {
      if (event?.pointerType && event.pointerType !== 'mouse') return;
      if (!this.isManuallyControlledTooltip()) return;
      this.showTooltip(event);
    },
    hideMouseTooltip(event) {
      if (event?.pointerType && event.pointerType !== 'mouse') return;
      if (!this.isManuallyControlledTooltip()) return;
      this.chart?.dispatchAction({ type: 'hideTip' });
    },
    hideTooltipOutside(event) {
      if (!this.chart || !this.chartDom || this.chartDom.contains(event.target)) return;
      this.chart.dispatchAction({ type: 'hideTip' });
    },
    bindDomEvents(dom) {
      this.chartDom = dom;
      const supportsPointer = typeof window !== 'undefined' && 'PointerEvent' in window;
      this.touchEventName = supportsPointer ? 'pointerdown' : 'touchstart';
      this.mouseMoveEventName = supportsPointer ? 'pointermove' : 'mousemove';
      this.mouseLeaveEventName = supportsPointer ? 'pointerleave' : 'mouseleave';
      this.outsideEventNames = supportsPointer ? ['pointerdown'] : ['touchstart', 'mousedown'];

      dom.addEventListener(this.touchEventName, this.showTooltip, {
        capture: true,
        passive: true
      });
      dom.addEventListener(this.mouseMoveEventName, this.showMouseTooltip, {
        capture: true,
        passive: true
      });
      dom.addEventListener(this.mouseLeaveEventName, this.hideMouseTooltip, {
        capture: true,
        passive: true
      });
      this.outsideEventNames.forEach(eventName => {
        document.addEventListener(eventName, this.hideTooltipOutside, {
          capture: true,
          passive: true
        });
      });
    },
    unbindDomEvents() {
      if (this.chartDom && this.touchEventName) {
        this.chartDom.removeEventListener(this.touchEventName, this.showTooltip, true);
        this.chartDom.removeEventListener(this.mouseMoveEventName, this.showMouseTooltip, true);
        this.chartDom.removeEventListener(this.mouseLeaveEventName, this.hideMouseTooltip, true);
      }
      this.outsideEventNames.forEach(eventName => {
        document.removeEventListener(eventName, this.hideTooltipOutside, true);
      });
      this.chartDom = null;
      this.touchEventName = '';
      this.mouseMoveEventName = '';
      this.mouseLeaveEventName = '';
      this.outsideEventNames = [];
    },
    init() {
      if (this.chart) return true;
      const dom = this.getDom();
      if (!dom || !dom.clientWidth || !dom.clientHeight) return false;
      this.chart = echarts.init(dom, null, { renderer: 'canvas' });
      this.chart.on('click', params => {
        this.ownerInstance?.callMethod('handleChartClick', params);
      });
      this.bindDomEvents(dom);
      return true;
    },
    update(payload, oldPayload, ownerInstance) {
      if (!payload?.id || !payload?.option) return;
      this.payload = payload;
      this.ownerInstance = ownerInstance;
      this.retryCount = 0;
      this.render();
    },
    render() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }

      const option = this.cloneOption(this.payload?.option);
      if (!option || !Array.isArray(option.series) || !option.series.some(item => item?.type)) return;

      if (!this.init()) {
        if (this.retryCount >= 30) return;
        this.retryCount += 1;
        this.timer = setTimeout(() => this.render(), 100);
        return;
      }

      this.chart.setOption(option, true);
      this.chart.resize();
    }
  }
};
</script>
<!-- #endif -->

<style scoped>
.app-echart {
  width: 100%;
  height: 100%;
  pointer-events: auto;
  touch-action: pan-y;
}
</style>
