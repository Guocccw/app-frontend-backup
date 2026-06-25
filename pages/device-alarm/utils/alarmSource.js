export const ALARM_SOURCE_I18N_KEYS = {
  EQT_DIAGNOSE: 'device.alarm.alarmSource.EQT_DIAGNOSE',
  EQT_EVALUATE: 'device.alarm.alarmSource.EQT_EVALUATE',
  VIDEO_ANALYSIS: 'device.alarm.alarmSource.VIDEO_ANALYSIS',
  PRODUCT_MONITOR: 'device.alarm.alarmSource.PRODUCT_MONITOR',
  EQT_ALARM: 'device.alarm.alarmSource.EQT_ALARM',
  OIL_ALARM: 'device.alarm.alarmSource.OIL_ALARM',
  ELECTRICAL_ALARM: 'device.alarm.alarmSource.ELECTRICAL_ALARM',
  DCS_ALARM: 'device.alarm.alarmSource.DCS_ALARM',
  INTELLIGENCE_STORAGE: 'device.alarm.alarmSource.INTELLIGENCE_STORAGE',
  EXAMINE_EQT: 'device.alarm.alarmSource.EXAMINE_EQT',
  ENVIRONMENTAL_PROTECTION: 'device.alarm.alarmSource.ENVIRONMENTAL_PROTECTION',
};

export const ALARM_SOURCE_FALLBACK_LABELS = {
  EQT_DIAGNOSE: '诊断',
  EQT_EVALUATE: '评估',
  VIDEO_ANALYSIS: '视频',
  PRODUCT_MONITOR: 'OPC',
  EQT_ALARM: '设备报警',
  OIL_ALARM: '自动润滑',
  ELECTRICAL_ALARM: '智能电气室',
  DCS_ALARM: 'DCS',
  INTELLIGENCE_STORAGE: '智能仓储',
  EXAMINE_EQT: '质检设备',
  ENVIRONMENTAL_PROTECTION: '环保',
};

export function normalizeAlarmSourceCode(value) {
  if (value === null || value === undefined || value === '') return '';
  if (typeof value === 'object') {
    const nested = value.code ?? value.value ?? value.name ?? value.source ?? value.type;
    return normalizeAlarmSourceCode(nested);
  }
  return String(value).trim().toUpperCase();
}

export function resolveAlarmSourceLabel(value, t) {
  const text = normalizeAlarmSourceCode(value);
  if (!text) return '--';
  const i18nKey = ALARM_SOURCE_I18N_KEYS[text];
  if (i18nKey && typeof t === 'function') {
    const translated = t(i18nKey);
    if (translated && translated !== i18nKey) {
      return translated;
    }
  }
  return ALARM_SOURCE_FALLBACK_LABELS[text] || text;
}

export function pickAlarmSourceCode(source = {}) {
  if (!source || typeof source !== 'object') return '';
  const value = source.alarmSource ?? source.source ?? source.eventSource ?? source.batchSourceKey ?? '';
  return normalizeAlarmSourceCode(value);
}
