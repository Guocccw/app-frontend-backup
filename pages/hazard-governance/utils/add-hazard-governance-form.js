import {
  HAZARD_ACCEPTANCE_PASS,
  HAZARD_INSPECTION_TYPE_DICT,
  HAZARD_IS_DANGER_DICT,
  HAZARD_LEVEL_DICT,
  HAZARD_SOURCE_REGISTER,
} from './add-hazard-governance-constants.js';

export function formatHazardGovDatetime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return `${value}`;
  const pad = num => String(num).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function createEmptyAttachmentPackage(orgId = '') {
  return {
    id: null,
    orgId,
    attachments: [],
  };
}

/** 新建默认：发现时间=现在，期望处理时间=+1 天（对齐归档 mounted） */
export function createEmptyAddHazardGovForm(userInfo = {}, orgId = '') {
  const now = Date.now();
  const expected = now + 24 * 60 * 60 * 1000;
  const userId = userInfo?.id || userInfo?.accountId || '';
  const personName =
    userInfo?.personName || userInfo?.userName || userInfo?.name || '';
  const depId = userInfo?.depId || userInfo?.currentDepId || '';
  const depName = userInfo?.depName || userInfo?.currentDepName || '';

  return {
    id: null,
    orgId,
    rectification: false,
    grade: '',
    name: '',
    discoverArea: null,
    address: '',
    discoverTime: now,
    expectedTime: expected,
    inspectionType: '',
    des: '',
    images: [],
    handleImages: [],
    creator: {
      orgId,
      id: userId,
      personName,
    },
    discover: {
      orgId,
      id: userId,
      personName,
    },
    discoverDepartment: depId ? { id: depId, name: depName } : null,
    departmentType: null,
    isDanger: null,
    isOverdue: null,
    wfSign: 2,
    preAuditor: null,
    preAuditorDate: null,
    preAuditorComment: '',
    dangerCategory: null,
    processingTime: null,
    measures: '',
    picture: createEmptyAttachmentPackage(orgId),
    acceptor: null,
    acceptanceTime: null,
    acceptanceEvaluation: HAZARD_ACCEPTANCE_PASS,
    acceptanceComments: '',
    acceptancePicture: createEmptyAttachmentPackage(orgId),
    sources: HAZARD_SOURCE_REGISTER,
    status: 'ESTABLISH',
    scenePictures: createEmptyAttachmentPackage(orgId),
  };
}

export function resolveDefaultDictKey(dictStore, category, preferLabels = []) {
  const items = dictStore.getItems(category) || [];
  for (const label of preferLabels) {
    const hit = items.find(
      item =>
        item.value === label || item.text === label || item.key === label
    );
    if (hit?.key) return hit.key;
  }
  return items[0]?.key || '';
}

export function getDictDisplayLabel(dictStore, category, key, fallback = '') {
  return dictStore.getLabel(category, key, '') || fallback || key || '';
}

/** 是否隐患选项：字典优先，缺省 误报/隐患（对齐归档） */
export function buildIsDangerOptions(dictStore, t) {
  const items = dictStore?.getItems?.(HAZARD_IS_DANGER_DICT) || [];
  if (items.length) {
    return items.map(item => {
      const raw = item.key ?? item.value;
      let value = raw;
      if (raw === 'true' || raw === true) value = true;
      if (raw === 'false' || raw === false) value = false;
      return {
        label: item.value || item.text || item.label || `${raw}`,
        value,
      };
    });
  }
  return [
    { label: t('ehs.hgAddFalseAlarm'), value: false },
    { label: t('ehs.hgAddIsHazard'), value: true },
  ];
}

function mapImagesToAttachments(images = []) {
  return (images || [])
    .filter(item => item?.attachment?.no)
    .map(item => ({
      id: item.attachment.id ?? null,
      name: item.attachment.name,
      no: item.attachment.no,
      type: item.attachment.type || 'picture',
      size: item.attachment.size || 0,
      status: item.attachment.status || 'success',
    }));
}

/** 校验：对齐 UI 必填 + 归档现场已整改规则 */
export function validateAddHazardGovForm(form, t) {
  if (!form.images?.length) {
    return t('ehs.hgAddImageRequired');
  }
  if (!(form.des || '').trim()) {
    return t('ehs.hgAddDesRequired');
  }
  if (!form.grade) {
    return t('ehs.hgAddGradeRequired');
  }
  if (!form.discoverArea?.id) {
    return t('ehs.hgAddAreaRequired');
  }
  if (!(form.address || '').trim()) {
    return t('ehs.hgAddAddressRequired');
  }
  if (!form.discoverTime) {
    return t('ehs.hgAddDiscoverTimeRequired');
  }
  if (!form.inspectionType) {
    return t('ehs.hgAddInspectionRequired');
  }
  if (form.expectedTime && form.discoverTime) {
    if (Number(form.expectedTime) <= Number(form.discoverTime)) {
      return t('ehs.hgAddExpectedAfterDiscover');
    }
  }

  // 现场已整改：类别、措施、处理图片必填（对齐归档 immedcorrect.validData）
  if (form.rectification) {
    if (form.isDanger !== true && form.isDanger !== false) {
      return t('ehs.hgAddIsDangerRequired');
    }
    if (!form.dangerCategory?.id) {
      return t('ehs.hgAddCategoryRequired');
    }
    if (!(form.measures || '').trim()) {
      return t('ehs.hgAddMeasuresRequired');
    }
    if (!form.handleImages?.length) {
      return t('ehs.hgAddHandleImageRequired');
    }
  }
  return '';
}

export function buildHazardGovSavePayload(form, orgId) {
  const sceneAttachments = mapImagesToAttachments(form.images);
  const handleAttachments = mapImagesToAttachments(form.handleImages);

  const payload = {
    id: form.id || null,
    orgId,
    rectification: Boolean(form.rectification),
    grade: form.grade,
    name: (form.name || '').trim(),
    discoverArea: form.discoverArea
      ? { id: form.discoverArea.id, name: form.discoverArea.name }
      : null,
    address: (form.address || '').trim(),
    discoverTime: form.discoverTime,
    expectedTime: form.expectedTime || null,
    inspectionType: form.inspectionType,
    des: (form.des || '').trim(),
    creator: form.creator,
    discover: form.discover,
    discoverDepartment: form.discoverDepartment,
    departmentType: form.departmentType,
    isOverdue: form.isOverdue,
    wfSign: form.wfSign ?? 2,
    sources: form.sources || HAZARD_SOURCE_REGISTER,
    status: form.status || 'ESTABLISH',
    scenePictures: {
      id: form.scenePictures?.id ?? null,
      orgId,
      attachments: sceneAttachments,
    },
  };

  if (form.rectification) {
    payload.isDanger = form.isDanger === false ? false : true;
    payload.preAuditor = form.preAuditor;
    payload.preAuditorDate = form.preAuditorDate;
    payload.preAuditorComment = (form.preAuditorComment || '').trim();
    payload.dangerCategory = form.dangerCategory
      ? { id: form.dangerCategory.id, name: form.dangerCategory.name }
      : null;
    payload.processingTime = form.processingTime || null;
    payload.measures = (form.measures || '').trim();
    payload.picture = {
      id: form.picture?.id ?? null,
      orgId,
      attachments: handleAttachments,
    };
    payload.acceptor = form.acceptor;
    payload.acceptanceTime = form.acceptanceTime || null;
    payload.acceptanceEvaluation =
      form.acceptanceEvaluation || HAZARD_ACCEPTANCE_PASS;
    payload.acceptanceComments = (form.acceptanceComments || '').trim();
    payload.acceptancePicture = {
      id: form.acceptancePicture?.id ?? null,
      orgId,
      attachments: form.acceptancePicture?.attachments || [],
    };
  } else {
    payload.isDanger = null;
    payload.preAuditor = null;
    payload.preAuditorDate = null;
    payload.preAuditorComment = '';
    payload.processingTime = null;
    payload.dangerCategory = null;
    payload.acceptanceTime = null;
    payload.measures = null;
    payload.acceptanceComments = null;
    payload.acceptanceEvaluation = HAZARD_ACCEPTANCE_PASS;
    payload.picture = createEmptyAttachmentPackage(orgId);
    payload.acceptancePicture = createEmptyAttachmentPackage(orgId);
  }

  return payload;
}

export { HAZARD_LEVEL_DICT, HAZARD_INSPECTION_TYPE_DICT, HAZARD_IS_DANGER_DICT };
