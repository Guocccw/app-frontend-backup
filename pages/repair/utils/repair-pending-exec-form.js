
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
import { parseCompletionAttachments, resolveTaskBugReport } from './repair-pending-accept-form.js';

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
    bugReportId: '',
    bugReportLabel: '',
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
  // 对齐旧版 disBugCode：兼容仅有 id、或缺 code 的嵌套对象
  const bugRef = resolveTaskBugReport(data);
  form.bugReportId = bugRef.id;
  form.bugReportLabel = bugRef.label;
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

  // 与旧版 disLeaderName 一致：优先 leaderAccount，兼容 leadingAccount
  form.maintLeaderLabel =
    data.leaderAccount?.personName ||
    data.leadingAccount?.personName ||
    '';
  const accountNames = (data.accountList || [])
    .map(row => row.personName)
    .filter(Boolean);
  form.maintainerLabel = accountNames.join(',');

  form.safetyLeaderLabel = data.headOfSecurityAccount?.personName || '';
  form.safetyLeaderId = data.headOfSecurityAccount?.id || '';
  // 归档仅展示 cooperateWithStaff；accountNames 是维修人姓名串，不能回退到配合人员
  form.cooperateStaff = data.cooperateWithStaff || '';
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
    taskMaterialList: (row.taskMaterialList || []).map((mat, matIndex) => {
      const materialId = mat.materialId || mat.material?.id || '';
      const materialCode =
        mat.materialCode || mat.material?.code || mat.code || '';
      const materialName =
        mat.materialName || mat.name || mat.material?.name || '';
      return {
        ...mat,
        localKey: mat.id || `mat-${index}-${matIndex}`,
        materialId,
        materialCode,
        materialName,
        realUsage:
          mat.realUsage != null && mat.realUsage !== ''
            ? String(mat.realUsage)
            : '0',
        // 归档 collapse 使用 material.name / material.id，提交时必须保留嵌套对象
        material: mat.material ||
          (materialId
            ? { id: materialId, code: materialCode, name: materialName }
            : null),
      };
    }),
  }));

  const rawManHours = data.manHourList || [];
  let manHourList = [];
  if (rawManHours.length) {
    manHourList = rawManHours.map((row, index) => ({
      ...row,
      localKey: row.id || `mh-${index}`,
      manHour:
        row.manHour != null && row.manHour !== '' ? String(row.manHour) : '',
      personName: row.repair?.personName || row.personName || '',
    }));
  } else {
    // 对齐归档 getDetail：无工时则按维修人生成 manHourList
    manHourList = (data.accountList || []).map((account, index) => ({
      localKey: account.id || `mh-${index}`,
      manHour: '0',
      personName: account.personName || '',
      sortOrder: index + 1,
      repair: account,
      task: { id: data.id, code: data.code },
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

/** 提交审核前校验：对齐旧版 filterTaskItemList（不强制完工说明） */
export function validatePendingExecForm(form, maintItems) {
  if (!form.actualStartTime) {
    showNoticeModal({
      title: $t('repair.repairBatchValidateActualStart'),
      icon: 'none',
    });
    return false;
  }
  if (!form.actualEndTime) {
    showNoticeModal({
      title: $t('repair.repairBatchValidateActualEnd'),
      icon: 'none',
    });
    return false;
  }
  const startTs = parseDisplayDatetime(form.actualStartTime);
  const endTs = parseDisplayDatetime(form.actualEndTime);
  if (startTs && endTs && startTs >= endTs) {
    showNoticeModal({
      title: $t('repair.repairBatchValidateTimeOrder'),
      icon: 'none',
    });
    return false;
  }

  // 旧版：项目可无物料；有物料时须选物料且数量 > 0
  for (let i = 0; i < maintItems.length; i += 1) {
    const item = maintItems[i];
    if (!String(item.itemName || '').trim()) {
      showNoticeModal({
        title: $t('repair.repairTaskMaintItemValidateName'),
        icon: 'none',
      });
      return false;
    }
    const materials = item.taskMaterialList || [];
    for (let j = 0; j < materials.length; j += 1) {
      const mat = materials[j];
      const materialName = String(
        mat.materialName || mat.material?.name || ''
      ).trim();
      const materialId = mat.materialId || mat.material?.id || '';
      if (!materialName && !materialId) {
        showNoticeModal({
          title: $t('repair.repairPendingExecValidateMaterialInfo'),
          icon: 'none',
        });
        return false;
      }
      const usage = Number(mat.realUsage);
      if (
        mat.realUsage == null ||
        mat.realUsage === '' ||
        Number.isNaN(usage) ||
        usage === 0
      ) {
        showNoticeModal({
          title: $t('repair.repairPendingExecValidateMaterialQty'),
          icon: 'none',
        });
        return false;
      }
    }
  }
  return true;
}

/**
 * 是否为前端临时 localKey（非后端实体 id）
 */
function isTempLocalKey(key) {
  const value = String(key || '');
  return (
    value.startsWith('mat-') ||
    value.startsWith('detail-') ||
    value.startsWith('mh-')
  );
}

function toNullableNumber(value, fallback = null) {
  if (value === '' || value == null) {
    return fallback;
  }
  const num = Number(value);
  return Number.isNaN(num) ? fallback : num;
}

/**
 * 对齐归档 filterTaskItemList / collapse：嵌套 material、sortOrder、数值用量
 */
function normalizeTaskItemListForSubmit(maintItems) {
  return (maintItems || []).map((item, index) => {
    const itemId = item.id && !isTempLocalKey(item.id) ? item.id : null;
    const materials = (item.taskMaterialList || []).map((mat, matIndex) => {
      const materialId = mat.materialId || mat.material?.id || null;
      const materialCode =
        mat.materialCode || mat.material?.code || mat.code || '';
      const materialName =
        mat.materialName || mat.material?.name || mat.name || '';
      const matId =
        mat.id && !isTempLocalKey(mat.id)
          ? mat.id
          : mat.localKey && !isTempLocalKey(mat.localKey)
            ? mat.localKey
            : null;
      return {
        id: matId,
        sortOrder: matIndex + 1,
        realUsage: toNullableNumber(mat.realUsage, 0),
        standardUsage:
          mat.standardUsage != null
            ? toNullableNumber(mat.standardUsage, null)
            : toNullableNumber(mat.realUsage, null),
        material: materialId
          ? {
              ...(mat.material && typeof mat.material === 'object'
                ? mat.material
                : {}),
              id: materialId,
              code: materialCode,
              name: materialName,
            }
          : null,
      };
    });

    return {
      id: itemId,
      itemName: String(item.itemName || '').trim(),
      qaStandard: item.qaStandard || '',
      workerCount: toNullableNumber(item.workerCount, 1),
      workHour: toNullableNumber(item.workHour, null),
      sortOrder: index + 1,
      taskMaterialList: materials,
    };
  });
}

/**
 * 对齐归档 getDetail 工时结构：保留 repair / task，仅回填 manHour
 */
function normalizeManHourListForSubmit(manHourList, taskDetail) {
  const formRows = manHourList || [];
  const original = taskDetail?.manHourList || [];
  if (original.length) {
    return original.map((row, index) => {
      const formRow = formRows[index];
      const hour =
        formRow && formRow.manHour !== undefined
          ? formRow.manHour
          : row.manHour;
      return {
        ...row,
        manHour: toNullableNumber(hour, 0),
      };
    });
  }
  return (taskDetail?.accountList || []).map((account, index) => {
    const formRow = formRows[index];
    return {
      sortOrder: index + 1,
      manHour: toNullableNumber(formRow?.manHour, 0),
      repair: account,
      task: {
        id: taskDetail?.id,
        code: taskDetail?.code,
      },
    };
  });
}

/**
 * 合并待执行表单到详情实体，作为工作流 variables.inspectWork
 * 对齐归档：完工不先 update、不在前端改 status，由流程监听改状态
 */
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
  base.completeDesc = String(form.completeDesc || '').trim();
  base.cooperateWithStaff = form.cooperateStaff;
  base.headOfSecurityAccount = form.safetyLeaderId
    ? {
        ...(base.headOfSecurityAccount || {}),
        id: form.safetyLeaderId,
        personName: form.safetyLeaderLabel,
      }
    : base.headOfSecurityAccount;
  base.taskItemList = normalizeTaskItemListForSubmit(maintItems);
  base.riskList = riskList;
  base.manHourList = normalizeManHourListForSubmit(manHourList, taskDetail);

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
