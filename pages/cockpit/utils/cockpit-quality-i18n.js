/**
 * 质量驾驶舱文案映射：状态复用 common，对比文案随时段切换
 */

/** 工序/指标状态 → i18n key（正常/异常走 common） */
export const QUALITY_STATUS_I18N_KEYS = {
  normal: 'common.normal',
  abnormal: 'common.abnormal',
  attention: 'cockpit.qualityStatusAttention',
  pass: 'common.qualified',
};

/** 时段 → 「较昨日/较前日/较上月」 */
export const QUALITY_COMPARE_I18N_KEYS = {
  today: 'cockpit.qualityComparedYesterday',
  yesterday: 'cockpit.qualityComparedDayBefore',
  month: 'cockpit.qualityComparedLastMonth',
};

/** SPC 统计项：CL / UCL / LCL / σ² */
export const QUALITY_SPC_META_I18N_KEYS = [
  { key: 'cl', labelKey: 'cockpit.qualitySpcCl' },
  { key: 'ucl', labelKey: 'cockpit.qualitySpcUcl' },
  { key: 'lcl', labelKey: 'cockpit.qualitySpcLcl' },
  { key: 'sigma2', labelKey: 'cockpit.qualitySpcSigma2' },
];

export function getQualityStatusI18nKey(status) {
  return QUALITY_STATUS_I18N_KEYS[status] || '';
}

export function getQualityCompareI18nKey(period) {
  return (
    QUALITY_COMPARE_I18N_KEYS[period] || QUALITY_COMPARE_I18N_KEYS.today
  );
}

/** 组装 SPC 四项统计文案，避免页面硬编码 CL/UCL 等 */
export function buildQualitySpcMetaItems(spc, t) {
  const data = spc || {};
  return QUALITY_SPC_META_I18N_KEYS.map(item => ({
    key: item.key,
    label: t(item.labelKey),
    value: data[item.key] || '-',
  }));
}
