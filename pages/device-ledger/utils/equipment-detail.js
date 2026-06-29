import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { buildCollectionTogglePayload } from './equipment-tree-list.js';

/** 详情/信息页收藏状态同步事件（跨页 uni.$emit） */
export const EQUIPMENT_COLLECTION_EVENT = 'device-ledger:collection-changed';

/** 收藏图标（已收藏 / 未收藏占位） */
export const COLLECTION_ICON = {
  collected: '/static/image/equipment-ledger/completeCollection.png',
  uncollected: '/static/image/equipment-ledger/details-unCompleteCollection2.png',
};

/** 设备详情卡片装饰背景（高保：list-bg=summary 含收藏角标区，item=各 Tab 列表卡） */
export const EQUIPMENT_LEDGER_CARD_BG = {
  summary: '/static/image/equipment-ledger/list-bg.png',
  item: '/static/image/equipment-ledger/item.png',
};

/** 详情各 Tab 列表卡片共用 item 背景 */
export const EQUIPMENT_LEDGER_ITEM_CARD_BG_STYLE = {
  backgroundImage: `url(${EQUIPMENT_LEDGER_CARD_BG.item})`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'center',
  backgroundSize: '100% 100%',
};

/** 详情 summary 卡片背景（list-bg 含右上角收藏蓝标，星标单独叠层） */
export const EQUIPMENT_LEDGER_SUMMARY_CARD_BG_STYLE = {
  backgroundImage: `url(${EQUIPMENT_LEDGER_CARD_BG.summary})`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'center',
  backgroundSize: '100% 100%',
};

/** 设备照片缺省图 */
export const EQUIPMENT_PHOTO_FALLBACK = '/static/image/image1.svg';

/**
 * 小时数转「X天X小时」（对齐旧版 Util.timeStamp）
 */
export function formatEquipmentHours(allHour, t) {
  const value = Number(allHour);
  if (!Number.isFinite(value) || value <= 0) {
    return '';
  }

  const formatPart = (key, n) => {
    if (typeof t === 'function') {
      return t(key, { n });
    }
    return String(n);
  };

  if (value < 1) {
    return formatPart('device.detail.durationMinutes', Math.round(value * 60));
  }

  const year = Math.floor(value / 24 / 365);
  const day = Math.floor((value / 24) % 365);
  const hour = Math.floor(value % 24);
  let text = '';
  if (year > 0) text += formatPart('device.detail.durationYears', year);
  if (day > 0) text += formatPart('device.detail.durationDays', day);
  if (hour > 0) text += formatPart('device.detail.durationHours', hour);
  return text || formatPart('device.detail.durationHours', Math.floor(value));
}

/** 毫秒时间戳 → yyyy-MM-dd */
export function formatEquipmentDate(ms) {
  if (ms === undefined || ms === null || ms === '') {
    return '';
  }
  const date = new Date(Number(ms));
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 解析设备照片 URL */
export function resolveEquipmentPhotoUrl(baseInfo) {
  const photo = baseInfo?.photo;
  const attachments = photo?.attachments || photo?.attachementList || [];
  const first = attachments[0];
  const url = buildOssDownloadUrl(first?.no);
  return url || EQUIPMENT_PHOTO_FALLBACK;
}

/** 运行状态 i18n 未命中时兜底（避免热更新未加载新 key 时展示 raw key） */
const RUN_STATUS_FALLBACK_ZH = {
  'device.ledger.statusRunning': '运行',
  'device.ledger.statusStop': '停机',
  'device.ledger.statusUnknown': '未知',
};

function resolveRunStatusLabel(i18nKey, t) {
  if (typeof t === 'function') {
    const text = t(i18nKey);
    if (text && text !== i18nKey) return text;
  }
  return RUN_STATUS_FALLBACK_ZH[i18nKey] || '';
}

/** 运行状态展示（RUN/STOP/UN_KNOW；无有效枚举时 label 为空，页面展示空） */
export function buildRunStatusView(runStatus, t) {
  const key = String(runStatus || '').trim().toUpperCase();
  if (key === 'RUN') {
    return {
      label: resolveRunStatusLabel('device.ledger.statusRunning', t),
      tone: 'running',
    };
  }
  if (key === 'STOP') {
    return {
      label: resolveRunStatusLabel('device.ledger.statusStop', t),
      tone: 'stop',
    };
  }
  if (key === 'UN_KNOW' || key === 'UNKNOWN') {
    return {
      label: resolveRunStatusLabel('device.ledger.statusUnknown', t),
      tone: 'unknown',
    };
  }
  return {
    label: '',
    tone: 'unknown',
  };
}

/** 属性 Tab 列表（旧版 eqtAttributes） */
export function mapEquipmentAttributes(baseInfo) {
  const list = baseInfo?.equipmentAttributes || [];
  return list.map(item => ({
    id: item.id || `${item.name}-${item.value}`,
    name: item.name || '',
    unit: item.unit?.name || '',
    value: item.value ?? '',
  }));
}

/** 清单 Tab 列表（旧版 eqtSpares） */
export function mapEquipmentSpares(baseInfo) {
  const list = baseInfo?.equipmentSpares || [];
  return list.map(item => ({
    id: item.id || `${item.material?.name}-${item.count}`,
    name: item.material?.name || '',
    spec: item.material?.spec || '',
    count: item.count ?? '',
    pos: item.assemblyPart || '',
  }));
}

/** 技术文档 Tab 列表（旧版 techDocs） */
export function mapTechnologyDocs(baseInfo) {
  const docs = [];
  (baseInfo?.technologyDocs || []).forEach(item => {
    const pkg = item?.attachmentPackage;
    const attachments = pkg?.attachments || pkg?.attachementList || [];
    attachments.forEach(doc => {
      docs.push({
        id: doc.id || doc.no || doc.name,
        name: doc.name || '',
        url: doc.no || '',
        type: doc.type || '',
      });
    });
  });
  return docs;
}

/** 设备信息页字段行 */
export function buildEquipmentInfoRows(baseInfo, duration, getDictLabel, t) {
  const dictLabel = typeof getDictLabel === 'function' ? getDictLabel : () => '';

  const pick = value => {
    const text = value === undefined || value === null ? '' : String(value).trim();
    return text || '';
  };

  return [
    { key: 'spec', label: t('device.detail.fieldSpec'), value: pick(baseInfo?.spec) },
    { key: 'area', label: t('device.detail.fieldArea'), value: pick(baseInfo?.area?.name) },
    {
      key: 'sumDuration',
      label: t('device.detail.fieldSumDuration'),
      value: pick(formatEquipmentHours(duration?.sum, t)),
    },
    {
      key: 'lastDuration',
      label: t('device.detail.fieldLastDuration'),
      value: pick(formatEquipmentHours(duration?.last, t)),
    },
    { key: 'supplier', label: t('device.detail.fieldSupplier'), value: pick(baseInfo?.supplier?.name) },
    { key: 'manufacturer', label: t('device.detail.fieldManufacturer'), value: pick(baseInfo?.manufacturer?.name) },
    {
      key: 'exFactoryDate',
      label: t('device.detail.fieldExFactoryDate'),
      value: pick(formatEquipmentDate(baseInfo?.exFactoryDate)),
    },
    {
      key: 'ziChanType',
      label: t('device.detail.fieldZiChanType'),
      value: pick(dictLabel('ZiChanType', baseInfo?.ziChanType)),
    },
    {
      key: 'abcType',
      label: t('device.detail.fieldAbcType'),
      value: pick(dictLabel('ABCType', baseInfo?.abcType)),
    },
    {
      key: 'department',
      label: t('device.detail.fieldDepartment'),
      value: pick(baseInfo?.department?.name),
    },
    {
      key: 'keeper',
      label: t('device.detail.fieldKeeper'),
      value: pick(baseInfo?.keeper?.personName),
    },
    {
      key: 'major',
      label: t('device.detail.fieldMajor'),
      value: pick(dictLabel('Major', baseInfo?.major)),
    },
    {
      key: 'remark',
      label: t('device.detail.fieldRemark'),
      value: pick(baseInfo?.remark),
      multiline: true,
    },
  ];
}

/** 并行加载详情页核心数据（旧版 mounted：getEqtDetail + findEqtRunningStatus + getSumAndLastDuration） */
export async function loadEquipmentCoreData(equipmentId, api) {
  const requests = [
    api.deviceLedger.getEqtDetail(equipmentId),
    api.repair.findEqtRunningStatus(equipmentId),
    api.deviceLedger.getSumAndLastDuration({ id: equipmentId, type: 'EQT' }),
  ];

  const [detailRes, statusRes, durationRes] = await Promise.allSettled(requests);

  const baseInfo = detailRes.status === 'fulfilled' && detailRes.value?.status === 'success'
    ? detailRes.value.data
    : null;
  let runStatus = '';
  if (statusRes.status === 'fulfilled') {
    const payload = statusRes.value?.data ?? statusRes.value;
    runStatus = typeof payload === 'string' ? payload : payload?.status || payload?.runningStatus || '';
  }

  const duration = durationRes.status === 'fulfilled' && durationRes.value?.status === 'success'
    ? durationRes.value.data || {}
    : {};

  return {
    baseInfo,
    runStatus,
    duration,
    loadFailed: !baseInfo,
  };
}

/** 收藏/取消收藏（管理端 addOrDelCollection，type 固定 EQT_INFO） */
export async function requestEquipmentCollectionToggle(api, equipmentId, collectionFlag) {
  const res = await api.deviceLedger.addOrDelCollection(
    buildCollectionTogglePayload(equipmentId, collectionFlag)
  );
  if (res?.status !== 'success') {
    throw new Error('COLLECT_FAIL');
  }
  return !!collectionFlag;
}

