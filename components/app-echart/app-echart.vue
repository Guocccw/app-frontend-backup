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
      retryCount: 0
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
  },
  methods: {
    getDom(id) {
      if (typeof document === 'undefined') return null;
      return document.getElementById(id);
    },
    init() {
      if (this.chart) return;
      const dom = this.getDom(this.option?.id);
      if (!dom || dom.nodeType !== 1 || !dom.clientWidth || !dom.clientHeight) return false;
      this.chart = echarts.init(dom, null, { devicePixelRatio: 1 });
      return true;
    },
    update(payload) {
      if (!payload || !payload.id || !payload.option) return;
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
        this.chart.setOption(this.option.option, true);
        this.chart.resize();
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
