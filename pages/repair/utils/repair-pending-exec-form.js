import { $t } from '@/locale';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { mapRiskListFromDetail } from './risk-control-nav.js';
import {
  ENTRUST_TYPE_LABEL,
  MAJOR_LABEL,
} from './repair-pending-exec-constants.js';
import {
  formatDisplayDatetime,
  parseDisplayDatetime,
} from './repair-list-format.js';
import { parseCompletionAttachments } from './repair-pending-accept-form.js';

export const formatEquipmentLabel = equipment => {
  if (!equipment) {
    return '';
  }
  const code = equipment.code || '';
  const name = equipment.name || '';
  if (code && name) {
    return `【${code}】${name}`;
  }
  return code || name || '';
};

export const getInOutLabel = value => ENTRUST_TYPE_LABEL[value] || '';

export const getMajorLabel = value => {
  if (!value) {
    return $t('repair.repairTaskSpecialtyAny');
  }
  return MAJOR_LABEL[value] || value;
};

export function createMaterialRow() {
  return {
    localKey: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    materialId: '',
    materialCode: '',
    materialName: '',
    realUsage: '0',
  };
}

export function createEmptyPendingExecForm() {
  return {
    equipmentLabel: '',
    maintDesc: '',
    inOutLabel: '',
    serviceDeptLabel: '',
    specialtyLabel: '',
    maintLeaderLabel: '',
    maintainerLabel: '',
    safetyLeaderLabel: '',
    safetyLeaderId: '',
    cooperateStaff: '',
    delayDescription: '',
    planStartTime: '',
    planEndTime: '',
    completeDesc: '',
    actualStartTime: '',
    actualEndTime: '',
    images: [],
    audioPath: '',
    audioDuration: '',
  };
}

/** 将详情接口数据映射为待执行页表单状态 */
export function mapDetailToPendingExecState(data) {
  if (!data) {
    return {
      form: createEmptyPendingExecForm(),
      maintItems: [],
      manHourList: [],
      riskList: [],
      attachmentPackageId: null,
      completionAudio: null,
    };
  }

  const equipment = data.equipment || null;
  const form = createEmptyPendingExecForm();
  form.equipmentLabel = formatEquipmentLabel(equipment);
  form.maintDesc = data.maintDesc || '';

  const riskList = mapRiskListFromDetail(data);

  form.inOutLabel = getInOutLabel(data.entrustType);
  if (data.department?.name) {
    form.serviceDeptLabel = data.department.name;
  } else if (data.supplier?.name) {
    form.serviceDeptLabel = data.supplier.name;
  }
  form.specialtyLabel = getMajorLabel(data.major);

  form.maintLeaderLabel = data.leadingAccount?.personName || '';
  const accountNames = (data.accountList || [])
    .map(row => row.personName)
    .filter(Boolean);
  form.maintainerLabel = accountNames.join(',');

  form.safetyLeaderLabel = data.headOfSecurityAccount?.personName || '';
  form.safetyLeaderId = data.headOfSecurityAccount?.id || '';
  form.cooperateStaff = data.cooperateWithStaff || data.accountNames || '';
  form.delayDescription = data.delayDescription || '';
  form.planStartTime = formatDisplayDatetime(data.scheduleStartDate);
  form.planEndTime = formatDisplayDatetime(data.scheduleEndDate);
  form.completeDesc = data.completeDesc || '';

  const completionAtt = parseCompletionAttachments(data.attachmentPackage);
  form.images = (data.attachmentPackage?.attachments || [])
    .filter(att => {
      const type = String(att?.type || '').toLowerCase();
      return type === 'picture' || type === 'image';
    })
    .map(att => ({
      url: buildOssDownloadUrl(att?.no || att?.url) || '',
      attachment: {
        id: att?.id ?? null,
        name: att?.name || att?.fileName || '',
        no: att?.no || att?.url || '',
        type: att?.type || 'picture',
        size: att?.size || att?.fileSize || 0,
        status: att?.status || 'success',
      },
    }))
    .filter(item => item.url || item.attachment?.no);
  if (!form.images.length && completionAtt.images.length) {
    form.images = completionAtt.images;
  }

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const defaultStart = data.maintTaskStartDate || today.getTime();
  const defaultEnd = data.maintTaskEndDate || tomorrow.getTime();
  form.actualStartTime = formatDisplayDatetime(defaultStart);
  form.actualEndTime = formatDisplayDatetime(defaultEnd);

  const maintItems = (data.taskItemList || []).map((row, index) => ({
    ...row,
    localKey: row.id || `detail-${index}`,
    itemName: row.itemName || row.name || '',
    qaStandard: row.qaStandard || '',
    workerCount:
      row.workerCount != null && row.workerCount !== ''
        ? String(row.workerCount)
        : '1',
    workHour:
      row.workHour != null && row.workHour !== '' ? String(row.workHour) : '',
    taskMaterialList: (row.taskMaterialList || []).map((mat, matIndex) => ({
      localKey: mat.id || `mat-${index}-${matIndex}`,
      materialId: mat.materialId || mat.material?.id || '',
      materialCode: mat.materialCode || mat.material?.code || mat.code || '',
      materialName:
        mat.materialName || mat.name || mat.material?.name || '',
      realUsage:
        mat.realUsage != null && mat.realUsage !== ''
          ? String(mat.realUsage)
          : '0',
    })),
  }));

  const rawManHours = data.manHourList || [];
  let manHourList = [];
  if (rawManHours.length) {
    manHourList = rawManHours.map((row, index) => ({
      localKey: row.id || `mh-${index}`,
      manHour:
        row.manHour != null && row.manHour !== '' ? String(row.manHour) : '',
      personName: row.repair?.personName || row.personName || '',
    }));
  } else {
    manHourList = (data.accountList || []).map((account, index) => ({
      localKey: account.id || `mh-${index}`,
      manHour: '',
      personName: account.personName || '',
    }));
  }

  return {
    form,
    maintItems,
    manHourList,
    riskList,
    attachmentPackageId: data.attachmentPackage?.id ?? null,
    completionAudio: completionAtt.audioUrl
      ? {
          url: completionAtt.audioUrl,
          duration: completionAtt.audioDuration,
          attachment: completionAtt.audioAttachment,
        }
      : null,
  };
}

/** 提交审核前校验：完工说明、实际时间与项目名称必填 */
export function validatePendingExecForm(form, maintItems) {
  if (!String(form.completeDesc || '').trim()) {
    uni.showToast({
      title: $t('repair.repairPendingExecValidateCompleteDesc'),
      icon: 'none',
    });
    return false;
  }
  if (!form.actualStartTime) {
    uni.showToast({
      title: $t('repair.repairBatchValidateActualStart'),
      icon: 'none',
    });
    return false;
  }
  if (!form.actualEndTime) {
    uni.showToast({
      title: $t('repair.repairBatchValidateActualEnd'),
      icon: 'none',
    });
    return false;
  }
  const startTs = parseDisplayDatetime(form.actualStartTime);
  const endTs = parseDisplayDatetime(form.actualEndTime);
  if (startTs && endTs && startTs >= endTs) {
    uni.showToast({
      title: $t('repair.repairBatchValidateTimeOrder'),
      icon: 'none',
    });
    return false;
  }
  for (let i = 0; i < maintItems.length; i += 1) {
    const item = maintItems[i];
    if (!String(item.itemName || '').trim()) {
      uni.showToast({
        title: `${$t('repair.repairTaskMaintItemName')}: ${$t('repair.repairTaskMaintItemValidateName')}`,
        icon: 'none',
      });
      return false;
    }
  }
  return true;
}

/** 合并待执行表单到详情实体，提交完工（status=YIZHIXING） */
export function buildPendingExecSubmitPayload({
  taskDetail,
  taskId,
  form,
  maintItems,
  manHourList,
  riskList,
  attachmentPackage,
}) {
  const base = taskDetail ? { ...taskDetail } : { id: taskId };
  base.status = 'YIZHIXING';
  base.completeDesc = String(form.completeDesc || '').trim();
  base.cooperateWithStaff = form.cooperateStaff;
  base.headOfSecurityAccount = form.safetyLeaderId
    ? {
        ...(base.headOfSecurityAccount || {}),
        id: form.safetyLeaderId,
        personName: form.safetyLeaderLabel,
      }
    : base.headOfSecurityAccount;
  base.taskItemList = maintItems;
  base.riskList = riskList;
  base.manHourList = manHourList.map(row => ({
    ...row,
    manHour: row.manHour === '' ? null : Number(row.manHour),
  }));

  const scheduleStart = parseDisplayDatetime(form.planStartTime);
  const scheduleEnd = parseDisplayDatetime(form.planEndTime);
  if (scheduleStart) {
    base.scheduleStartDate = scheduleStart;
  }
  if (scheduleEnd) {
    base.scheduleEndDate = scheduleEnd;
  }
  const maintTaskStartDate = parseDisplayDatetime(form.actualStartTime);
  const maintTaskEndDate = parseDisplayDatetime(form.actualEndTime);
  if (maintTaskStartDate) {
    base.maintTaskStartDate = maintTaskStartDate;
  }
  if (maintTaskEndDate) {
    base.maintTaskEndDate = maintTaskEndDate;
  }
  if (attachmentPackage) {
    base.attachmentPackage = attachmentPackage;
  } else if (taskDetail?.attachmentPackage) {
    base.attachmentPackage = taskDetail.attachmentPackage;
  }
  return base;
}
