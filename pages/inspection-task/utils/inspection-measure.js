
import { pickFirst } from '@/pages/mine/scan/utils/scan-device.js';
import {
  getFactoryObjParamId,
  hasValue,
  isNumberInput,
  isTemperatureItem,
  isVibrationItem,
  judgeItemDecide,
  normalizeNumberInput,
} from './inspection-patrol-executor.js';

/** 归档 is_s60：识别热成像机型，用于展示「热像」副按钮 */
export function detectThermalDevice(modelText = '') {
  const text = String(modelText || '').toUpperCase();
  return (
    text.includes('S60') ||
    text.includes('S61') ||
    text.includes('FLIR') ||
    text.includes('THERMAL')
  );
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

function getNativePlugin(names = []) {
  if (typeof uni === 'undefined' || typeof uni.requireNativePlugin !== 'function') {
    return null;
  }
  for (let i = 0; i < names.length; i += 1) {
    try {
      const plugin = uni.requireNativePlugin(names[i]);
      if (plugin) return plugin;
    } catch (error) {
      continue;
    }
  }
  return null;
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
    : vibra?.wave || vibra?.waves || vibra?.data || vibra?.series || vibra?.values || [];
  const rows = Array.isArray(source) ? source : [];
  const values = rows
    .map(row => Number(resolveMeasureValue(row)))
    .filter(num => Number.isFinite(num));
  if (values.length) return values;
  const value = Number(resolveMeasureValue(vibra));
  return Number.isFinite(value) ? [value] : [];
}

async function readNativeMeasureResult(pluginNames, methodNames, payload = {}) {
  const plugin = getNativePlugin(pluginNames);
  if (!plugin) return null;
  const methodName = methodNames.find(name => typeof plugin[name] === 'function');
  if (!methodName) return null;

  try {
    return await new Promise(resolve => {
      let settled = false;
      const finish = value => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      const result = plugin[methodName](payload, finish);
      if (result && typeof result.then === 'function') {
        result.then(finish).catch(() => finish(null));
        return;
      }
      if (hasValue(result)) {
        finish(result);
        return;
      }
      setTimeout(() => finish(null), 1500);
    });
  } catch (error) {
    return null;
  }
}

async function readNativeMeasureValue(pluginNames, methodNames, payload = {}) {
  const result = await readNativeMeasureResult(pluginNames, methodNames, payload);
  return resolveMeasureValue(result);
}

function buildMeasurePayload(item, equipment = {}) {
  return {
    equipmentId: equipment.id,
    equipmentCode: equipment.code,
    patrolItemId: item.patrolItem?.id,
    paramId: getFactoryObjParamId(item),
  };
}

function parseVibrationResult(result) {
  if (!result) return null;
  if (typeof result === 'string') {
    try {
      return JSON.parse(result);
    } catch (error) {
      return { value: result };
    }
  }
  return result;
}

/** 归档 clickTmpItem：蓝牙测温 */
export async function readBluetoothTemperature(item, equipment = {}) {
  return readNativeMeasureValue(
    ['BluetoothThermometer', 'bleThermometer', 'ThermometerPlugin', 'temperature'],
    ['getTemperature', 'measure', 'startMeasure', 'read', 'get_tmp', 'get_tmp_quick'],
    buildMeasurePayload(item, equipment)
  );
}

/** 归档 clickThermalItem / thermal：热成像测温 */
export async function readThermalTemperature(item, equipment = {}) {
  return readNativeMeasureValue(
    ['ThermalCamera', 'thermalCamera', 'ThermalPlugin', 'thermal'],
    ['getTemperature', 'measure', 'captureTemperature', 'read', 'thermal'],
    buildMeasurePayload(item, equipment)
  );
}

/** 归档 clickVibItem：加速度/速度采集 */
export async function readVibrationValue(item, equipment = {}) {
  const vibrationType = String(item?.patrolItem?.vibrationType || '').toUpperCase();
  const quickType = vibrationType === 'ACCELERATION' ? 'get_acc_quick' : 'get_speed_quick';
  const fullType = vibrationType === 'ACCELERATION' ? 'get_acc' : 'get_speed';
  const pluginNames = ['VibrationCollector', 'vibrationCollector', 'VibrationPlugin', 'vibration'];

  let result = await readNativeMeasureResult(
    pluginNames,
    ['getVibration', 'measure', 'startMeasure', 'read', quickType],
    buildMeasurePayload(item, equipment)
  );

  if (!result) {
    result = await readNativeMeasureResult(
      pluginNames,
      ['getVibration', 'measure', 'startMeasure', 'read', fullType],
      buildMeasurePayload(item, equipment)
    );
  }

  return parseVibrationResult(result);
}

export function applyMeasureValue(item, value, emptyMessage = '') {
  if (!hasValue(value)) {
    if (emptyMessage) {
      showNoticeModal({ title: emptyMessage, icon: 'none' });
    }
    return false;
  }
  item.patrolValue = normalizeNumberInput(item, String(value), isNumberInput(item));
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

  item.patrolValue = normalizeNumberInput(item, String(value), isNumberInput(item));
  judgeItemDecide(item);
  return true;
}

/** 归档 clickTmpItem / clickVibItem 主区域点击 */
export async function runMeasureMain(item, equipment = {}, messages = {}) {
  if (isTemperatureItem(item)) {
    const value = await readBluetoothTemperature(item, equipment);
    return applyMeasureValue(item, value, messages.bluetoothUnavailable);
  }
  if (isVibrationItem(item)) {
    const result = await readVibrationValue(item, equipment);
    return applyVibrationMeasureResult(item, result, messages.vibrationUnavailable);
  }
  return false;
}

/** 归档热像 / 振动更多按钮 */
export async function runMeasureAction(item, equipment = {}, messages = {}) {
  if (isTemperatureItem(item)) {
    const value = await readThermalTemperature(item, equipment);
    return {
      applied: applyMeasureValue(item, value, messages.thermalUnavailable),
      openWaveform: false,
    };
  }
  if (isVibrationItem(item)) {
    if (!item.vibra) {
      const result = await readVibrationValue(item, equipment);
      return {
        applied: applyVibrationMeasureResult(item, result, messages.vibrationUnavailable),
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
