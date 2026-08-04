
import { pickFirst } from '@/pages/mine/scan/utils/scan-device.js';
import {
  detectIsS60Device,
  getAppFunction,
} from './app-function-bridge.js';
import {
  getFactoryObjParamId,
  hasValue,
  isNumberInput,
  isTemperatureItem,
  isVibrationItem,
  judgeItemDecide,
  normalizeNumberInput,
} from './inspection-patrol-executor.js';

export { detectIsS60Device };

/** @deprecated 仅作兜底展示；正式以 detectIsS60Device / is_s60 为准 */
export function detectThermalDevice(modelText = '') {
  const text = String(modelText || '').toUpperCase();
  return text.includes('S60') || text === 'S60';
}

export function buildThermalModelText(equipment = {}) {
  let nativeModel = '';
  // #ifdef APP-PLUS
  try {
    nativeModel = `${plus?.device?.vendor || ''} ${plus?.device?.model || ''}`;
  } catch (error) {
    nativeModel = '';
  }
  // #endif
  return `${nativeModel} ${equipment?.modelText || ''}`.trim();
}

export function resolveMeasureValue(result) {
  if (Array.isArray(result)) return resolveMeasureValue(result[0]);
  if (result && typeof result === 'object') {
    return pickFirst(result, [
      'value',
      'temperature',
      'temp',
      'vibration',
      'rms',
      'speed',
      'result',
      'data.value',
      'data.temperature',
      'data.vibration',
    ]);
  }
  return result;
}

export function normalizeVibrationSeries(vibra) {
  const source = Array.isArray(vibra)
    ? vibra
    : vibra?.wave ||
      vibra?.waves ||
      vibra?.data ||
      vibra?.series ||
      vibra?.values ||
      [];
  const rows = Array.isArray(source) ? source : [];
  const values = rows
    .map(row => Number(resolveMeasureValue(row)))
    .filter(num => Number.isFinite(num));
  if (values.length) return values;
  const value = Number(resolveMeasureValue(vibra));
  return Number.isFinite(value) ? [value] : [];
}

function parseVibrationResult(result) {
  if (result == null || result === '') return null;
  if (typeof result === 'string') {
    try {
      return JSON.parse(result);
    } catch (error) {
      return { value: result };
    }
  }
  return result;
}

function getVibrationTypes(item) {
  const vibrationType = String(
    item?.patrolItem?.vibrationType || ''
  ).toUpperCase();
  const isAcc = vibrationType === 'ACCELERATION';
  return {
    quickType: isAcc ? 'get_acc_quick' : 'get_speed_quick',
    fullType: isAcc ? 'get_acc' : 'get_speed',
  };
}

/**
 * 归档 clickTmpItemQuick → 空则 clickTmpItem
 * 蓝牙测温：先 quick，已连接直接回值；否则打开原生测温页
 */
export async function readBluetoothTemperature() {
  const quick = await getAppFunction({ type: 'get_tmp_quick' });
  if (quick != null && String(quick).trim() !== '') {
    return String(quick).trim();
  }
  const full = await getAppFunction({ type: 'get_tmp' });
  if (full == null) {
    return null;
  }
  const text = String(full).trim();
  return text === '' ? null : text;
}

/** 归档 clickThermalItem / thermal（仅 S60） */
export async function readThermalTemperature() {
  const full = await getAppFunction({ type: 'thermal' });
  if (full == null) {
    return null;
  }
  const text = String(full).trim();
  return text === '' ? null : text;
}

/**
 * 归档 clickVibItemQuick → 空则 clickVibItem
 * 回传 VibraDTO JSON：value/coef/data/frequency/points
 */
export async function readVibrationValue(item) {
  const { quickType, fullType } = getVibrationTypes(item);
  const quick = await getAppFunction({ type: quickType });
  if (quick != null && String(quick).trim() !== '') {
    return parseVibrationResult(quick);
  }
  const full = await getAppFunction({ type: fullType });
  if (full == null || String(full).trim() === '') {
    return null;
  }
  return parseVibrationResult(full);
}

export function applyMeasureValue(item, value, emptyMessage = '') {
  if (!hasValue(value)) {
    if (emptyMessage) {
      showNoticeModal({ title: emptyMessage, icon: 'none' });
    }
    return false;
  }
  item.patrolValue = normalizeNumberInput(
    item,
    String(value),
    isNumberInput(item)
  );
  judgeItemDecide(item);
  return true;
}

export function applyVibrationMeasureResult(item, result, emptyMessage = '') {
  const parsed = parseVibrationResult(result);
  const series = parsed ? normalizeVibrationSeries(parsed) : [];
  const directValue = resolveMeasureValue(parsed);
  const value = hasValue(directValue) ? directValue : series.find(hasValue);
  if (!hasValue(value)) {
    if (emptyMessage) {
      showNoticeModal({ title: emptyMessage, icon: 'none' });
    }
    return false;
  }

  item.vibra = parsed || { value };
  if (parsed?.coef != null) item.vibra.coef = parsed.coef;
  if (parsed?.data != null) item.vibra.data = parsed.data;
  if (parsed?.frequency != null) item.vibra.frequency = parsed.frequency;
  if (parsed?.points != null) item.vibra.points = parsed.points;

  item.patrolValue = normalizeNumberInput(
    item,
    String(value),
    isNumberInput(item)
  );
  judgeItemDecide(item);
  return true;
}

/** 采集页主按钮：蓝牙测温 / 测振（对齐归档主区域点击） */
export async function runMeasureMain(item, _equipment = {}, messages = {}) {
  if (isTemperatureItem(item)) {
    const value = await readBluetoothTemperature(item);
    return applyMeasureValue(item, value, messages.bluetoothUnavailable);
  }
  if (isVibrationItem(item)) {
    const result = await readVibrationValue(item);
    return applyVibrationMeasureResult(
      item,
      result,
      messages.vibrationUnavailable
    );
  }
  return false;
}

/** 采集页副按钮：热像 / 测振更多（波形） */
export async function runMeasureAction(item, _equipment = {}, messages = {}) {
  if (isTemperatureItem(item)) {
    const value = await readThermalTemperature(item);
    return {
      applied: applyMeasureValue(item, value, messages.thermalUnavailable),
      openWaveform: false,
    };
  }
  if (isVibrationItem(item)) {
    if (!item.vibra) {
      const result = await readVibrationValue(item);
      return {
        applied: applyVibrationMeasureResult(
          item,
          result,
          messages.vibrationUnavailable
        ),
        openWaveform: false,
      };
    }
    return { applied: false, openWaveform: true };
  }
  return { applied: false, openWaveform: false };
}

/** 将本地 vibra 转为波形页可读结构 */
export function buildLocalVibraChartPayload(vibra = {}) {
  const values = normalizeVibrationSeries(vibra);
  if (!values.length) return null;
  const categories = values.map((_, index) => String(index));
  return {
    timePoint: {
      timeX: categories,
      valuey: values,
    },
    spectrum: {
      timeX: [],
      valuey: [],
    },
  };
}

// 保留签名兼容旧调用（payload 未再使用，原生侧不依赖）
export function buildMeasurePayload(item, equipment = {}) {
  return {
    equipmentId: equipment.id,
    equipmentCode: equipment.code,
    patrolItemId: item.patrolItem?.id,
    paramId: getFactoryObjParamId(item),
  };
}
