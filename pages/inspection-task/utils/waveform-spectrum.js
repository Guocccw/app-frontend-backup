export const WAVE_STORAGE_KEY = 'inspectionWaveformPayload';

export function unwrapApiData(res) {
  if (res?.data !== undefined && res?.data !== null) return res.data;
  return res;
}

function toNumberArray(list) {
  if (!Array.isArray(list)) return [];
  return list.map(item => Number(item)).filter(num => Number.isFinite(num));
}

function toCategoryArray(list) {
  if (!Array.isArray(list)) return [];
  return list.map(item => String(item));
}

/** 将 getVibra 接口数据规范为图表可用结构 */
export function normalizeVibraChartPayload(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  const timePoint = data.timePoint || {};
  const spectrum = data.spectrum || {};

  return {
    waveform: {
      categories: toCategoryArray(timePoint.timeX),
      values: toNumberArray(timePoint.valuey),
    },
    spectrum: {
      categories: toCategoryArray(spectrum.timeX),
      values: toNumberArray(spectrum.valuey),
    },
  };
}

/** 由单条波形序列构造上下包络，用于还原设计稿中的对称填充波形 */
export function buildWaveformEnvelope(values = []) {
  const upper = values.map(value => Math.abs(value));
  const lower = upper.map(value => -value);
  const band = upper.map((value, index) => value - lower[index]);
  return { upper, lower, band };
}

export function parseBreadcrumbSegments(options = {}) {
  if (options.breadcrumb) {
    try {
      const decoded = decodeURIComponent(options.breadcrumb);
      const parsed = JSON.parse(decoded);
      if (Array.isArray(parsed)) {
        return parsed.map(item => String(item || '').trim()).filter(Boolean);
      }
    } catch (error) {
      const decoded = decodeURIComponent(options.breadcrumb);
      return decoded
        .split('>')
        .map(item => item.trim())
        .filter(Boolean);
    }
  }

  const segments = [options.orgName, options.lineName, options.equipmentName]
    .map(item => (item ? decodeURIComponent(item) : ''))
    .filter(Boolean);

  if (segments.length) return segments;

  if (options.title) {
    return [decodeURIComponent(options.title)];
  }

  return [];
}

export function readWaveformPayloadFromStorage(key) {
  if (!key) return null;
  try {
    const cached = uni.getStorageSync(key);
    if (cached && typeof cached === 'object') {
      uni.removeStorageSync(key);
      return cached;
    }
  } catch (error) {
    console.warn('[波形频谱] 读取缓存失败:', error);
  }
  return null;
}

export function hasChartData(payload) {
  const chart = normalizeVibraChartPayload(payload);
  return chart.waveform.values.length > 0 || chart.spectrum.values.length > 0;
}

export function writeWaveformPayloadToStorage(key, payload) {
  if (!key) return;
  try {
    uni.setStorageSync(key, payload);
  } catch (error) {
    console.warn('[波形频谱] 写入缓存失败:', error);
  }
}

/** 组装波形频谱页路由参数（详情页跳转复用） */
export function buildWaveformNavigateUrl(options = {}) {
  const params = [];
  if (options.id) {
    params.push(`id=${encodeURIComponent(options.id)}`);
  }
  if (options.unit) {
    params.push(`unit=${encodeURIComponent(options.unit)}`);
  }
  if (options.storageKey) {
    params.push(`storageKey=${encodeURIComponent(options.storageKey)}`);
  }
  if (Array.isArray(options.breadcrumb) && options.breadcrumb.length) {
    params.push(`breadcrumb=${encodeURIComponent(JSON.stringify(options.breadcrumb))}`);
  }
  return `/pages/inspection-task/waveform-spectrum-analysis/waveform-spectrum-analysis?${params.join('&')}`;
}
