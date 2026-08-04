
import { $t } from '@/locale';
import {
  addDateDays,
  formatDateValue,
  parseDateValue,
} from '@/components/common/date-picker';
import { getMajorLabelMap, MAJOR_CODES } from './bug-report-enum.js';
import { parseBugReportAttachments } from './bug-report-attachment.js';

/** 与旧版 addrecord mounted 一致：展示 yyyy-MM-dd HH:mm:ss */
export function formatAddHiddenDangerDatetime(timestamp) {
  return formatDateValue(timestamp, 'YYYY-MM-DD HH:mm:ss');
}

export function getNowDatetimeText() {
  return formatAddHiddenDangerDatetime(Date.now());
}

/** 与旧版 addrecord mounted 一致：在发现时间基础上日期 +1 天（时刻不变） */
export function getDefaultExpectDatetimeText() {
  return formatAddHiddenDangerDatetime(addDateDays(new Date(), 1));
}

/** 提交接口要求毫秒时间戳，与旧版 addrecord 的 findDate/expectDate 一致 */
export function parseDatetimeToTimestamp(value) {
  if (value == null || value === '') {
    return null;
  }
  const date = parseDateValue(value);
  return date ? date.getTime() : null;
}

export function normalizeStatusCode(status) {
  return status ? String(status).toUpperCase() : '';
}

/** 设备展示：与用例/旧版一致为「[设备编号] 设备名称」 */
export function formatEquipmentLabel(eq) {
  const code = eq?.code || '';
  const name = eq?.name || '';
  if (code && name) {
    return `[${code}] ${name}`;
  }
  return code || name || '';
}

export function resolveMajorCode(major) {
  if (major == null || major === '') {
    return '';
  }
  if (typeof major === 'object') {
    return major.code || major.value || '';
  }
  return String(major);
}

export function createSpecialtyOptions() {
  const majorLabelMap = getMajorLabelMap();
  return [
    { value: '', label: $t('ehs.addMajorUnlimited') },
    ...MAJOR_CODES.map(code => ({ value: code, label: majorLabelMap[code] })),
    { value: 'OTHER', label: $t('ehs.addMajorOther') },
  ];
}

export function resolveMajorDisplay(major, specialtyOptions) {
  const code = resolveMajorCode(major).toUpperCase();
  // 无专业时默认展示「不限」（与登记页初始化一致）
  if (!code) {
    const unlimited = specialtyOptions.find(o => o.value === '');
    return {
      major: null,
      specialty: unlimited?.label || $t('ehs.addMajorUnlimited'),
    };
  }
  const opt = specialtyOptions.find(o => o.value === code);
  return { major: code, specialty: opt?.label || code };
}

export function createEmptyAddHiddenDangerForm() {
  return {
    equipmentLabel: '',
    equipment: { id: '', name: '' },
    faultPosition: '',
    findDate: getNowDatetimeText(),
    findAreaName: '',
    // 专业默认「不限」，提交时 major 仍为 null
    specialty: $t('ehs.addMajorUnlimited'),
    major: null,
    expectDate: getDefaultExpectDatetimeText(),
    description: '',
    audioPath: '',
    audioDuration: '',
    images: [],
  };
}

/** 将详情接口数据映射为登记表单状态（不含音频同步，由 composable 处理） */
export function mapDetailToAddHiddenDangerState(raw, specialtyOptions) {
  const eq = raw?.equipment || {};
  const { major, specialty } = resolveMajorDisplay(raw.major, specialtyOptions);
  const { images, audioUrl, audioDuration, audioAttachment } =
    parseBugReportAttachments(raw.attachmentPackage);

  return {
    recordId: raw?.id || '',
    recordStatus: normalizeStatusCode(raw?.status),
    attachmentPackageId: raw?.attachmentPackage?.id ?? null,
    selectedEquipment: eq?.id ? eq : null,
    form: {
      equipmentLabel: formatEquipmentLabel(eq),
      equipment: { id: eq.id || '', name: eq.name || '' },
      faultPosition: raw.faultPosition || '',
      findDate: raw.findDate
        ? formatAddHiddenDangerDatetime(raw.findDate)
        : getNowDatetimeText(),
      findAreaName: raw.findAreaName || '',
      specialty,
      major,
      expectDate: raw.expectDate
        ? formatAddHiddenDangerDatetime(raw.expectDate)
        : getDefaultExpectDatetimeText(),
      description: raw.description || '',
      audioPath: '',
      audioDuration: '',
      images,
    },
    audio: audioUrl
      ? {
          url: audioUrl,
          duration: audioDuration,
          attachment: audioAttachment,
        }
      : null,
  };
}

export function validateAddHiddenDangerForm(form, hasEquipmentSelected) {
  if (!hasEquipmentSelected) {
    showNoticeModal({
      title: $t('ehs.addEquipmentRequired'),
      icon: 'none',
    });
    return false;
  }
  if (form.expectDate && form.findDate) {
    const expectTs = parseDatetimeToTimestamp(form.expectDate);
    const findTs = parseDatetimeToTimestamp(form.findDate);
    if (expectTs != null && findTs != null && expectTs <= findTs) {
      showNoticeModal({
        title: $t('ehs.addExpectedTimeAfterFindTime'),
        icon: 'none',
      });
      return false;
    }
  }
  // 期望处理时间不能早于当前时间
  if (form.expectDate) {
    const expectTs = parseDatetimeToTimestamp(form.expectDate);
    if (expectTs != null && expectTs < Date.now()) {
      showNoticeModal({
        title: $t('ehs.addExpectedTimeNotBeforeNow'),
        icon: 'none',
      });
      return false;
    }
  }
  const description = String(form.description || '').trim();
  if (!description) {
    showNoticeModal({
      title: $t('ehs.addSymptomRequired'),
      icon: 'none',
    });
    return false;
  }
  if (description.length > 500) {
    showNoticeModal({
      title: $t('ehs.addSymptomTooLong'),
      icon: 'none',
    });
    return false;
  }
  return true;
}

export function buildAddHiddenDangerSaveParams({
  form,
  selectedEquipment,
  orgId,
  userInfo,
  status,
  attachmentPackage,
}) {
  return {
    orgId,
    equipment: selectedEquipment,
    description: form.description,
    expectDate: parseDatetimeToTimestamp(form.expectDate),
    findDate: parseDatetimeToTimestamp(form.findDate),
    findAreaName: form.findAreaName,
    faultPosition: form.faultPosition,
    major: form.major,
    status,
    isAuditorCheck: false,
    attachmentPackage,
    finderAccount: {
      id: userInfo.accountId,
      name: userInfo.personName,
    },
    bugRepairType: null,
    bugType: null,
    processMode: null,
    comment: '',
  };
}

/** 消费设备选择页回传的缓存 */
export function consumeHiddenDangerEquipmentSelection(storageKey) {
  const selection = uni.getStorageSync(storageKey);
  if (!selection) {
    return null;
  }
  uni.removeStorageSync(storageKey);
  const item = selection.item || selection;
  const label = selection.label || '';
  if (!item && !label) {
    return null;
  }
  return { item, label };
}

/**
 * 扫码/关键字查设备（childEquipmentsOfTreeNode）
 * 条件结构对齐选择设备页：OR(code/name) + value 必须为数组；旧实现 connect/value 错误会导致扫 code 也查不到
 */
export function buildEquipmentScanParams(orgId, keyword) {
  const children = [
    {
      property: 'orgId',
      value: [orgId],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
    {
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    },
  ];
  const kw = (keyword || '').trim();
  if (kw) {
    children.push({
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'OR',
      children: [
        {
          property: 'code',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
        {
          property: 'name',
          value: [kw],
          operator: 'LIKE',
          connect: 'SINGLE',
          children: null,
        },
      ],
    });
  }
  return {
    page: {
      orders: [{ property: 'id', direction: 'ASC' }],
      page: 0,
      size: 10,
    },
    condition: {
      property: null,
      value: null,
      type: null,
      operator: null,
      connect: 'AND',
      children,
    },
    addition: {
      id: orgId,
      type: 'ORG',
    },
  };
}
