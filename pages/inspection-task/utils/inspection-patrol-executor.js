
import { API } from '@/api/index.js';
import { $t } from '@/locale';
import {
  buildUploadFiles,
  getUserContext,
  normalizeUploadAttachments,
  pickFirst,
  unwrapData,
} from '@/pages/mine/scan/utils/scan-device.js';
import { sortPatrolTaskItems } from './inspection-task-sort.js';

export const LOCAL_PATROL_ITEMS_KEY = 'localPatrolItems';

export function hasValue(value) {
  return value !== undefined && value !== null && value !== '';
}

export function getValueMethod(item) {
  const method = String(
    item?.patrolItem?.valueMethod || item?.valueMethod || ''
  ).toUpperCase();
  if (method === 'TEMPERATURE') return 'TEMPATRUE';
  if (method === 'VIBRATION') return 'VIRBRATION';
  return method;
}

export function isSelectItem(item) {
  return getValueMethod(item) === 'SELECT';
}

/**
 * 取值方式=选择项 且选项数=2 → 开关（需求 3.1）
 * 选项数=1 或 >2 → 下拉/ActionSheet（需求 3.2，见 isSelectItem 分支）
 */
export function isBinarySelectItem(item) {
  return isSelectItem(item) && getSelectOptions(item).length === 2;
}

/** 取值方式=输入项 → 文本框（需求 3.3） */
export function isInputItem(item) {
  return getValueMethod(item) === 'INPUT';
}

/** OPC 自动获取：文本展示 + 进入页预取（需求 3.3） */
export function isOpcItem(item) {
  return getValueMethod(item) === 'OPC';
}

/**
 * 巡检仪测温/测振：只读输入区 + 采集回填（同属需求 3.3 输入类，设备采集替代手输）
 */
export function isTemperatureItem(item) {
  return getValueMethod(item) === 'TEMPATRUE';
}

export function isVibrationItem(item) {
  return getValueMethod(item) === 'VIRBRATION';
}

export function isMeasureItem(item) {
  return isTemperatureItem(item) || isVibrationItem(item);
}

export function isNumberInput(item) {
  return (
    String(item?.patrolItem?.dataType || item?.dataType || '').toUpperCase() ===
    'NUMBER'
  );
}

export function isAbnormalItem(item) {
  const decide = String(item?.patrolDecide || '').toUpperCase();
  return decide === 'LIGHT' || decide === 'SERIVAL';
}

export function getSelectOptions(item) {
  const options =
    item?.patrolItem?.itemDList ||
    item?.patrolItem?.options ||
    item?.itemDList ||
    [];
  return Array.isArray(options) ? options : [];
}

export function getOptionValue(option) {
  return (
    pickFirst(option, ['value', 'name', 'label', 'text']) ||
    String(option || '')
  );
}

export function getOptionLabel(option) {
  return getOptionValue(option);
}

export function getItemTitle(item, options = {}) {
  const { includePosition = true } = options;
  const name =
    item?.patrolItem?.name ||
    item?.patrolItem?.itemName ||
    $t('inspectionTask.defaultItemName');
  if (!includePosition) return name;
  return [item?.position, name].filter(Boolean).join(' ');
}

export function getItemPrecision(item) {
  const value = pickFirst(item, [
    'precision',
    'decimalDigits',
    'decimalPlaces',
    'scale',
    'patrolItem.precision',
    'patrolItem.decimalDigits',
    'patrolItem.decimalPlaces',
    'patrolItem.scale',
    'patrolItem.unit.precision',
    'patrolItem.unit.decimalDigits',
    'patrolItem.unit.decimalPlaces',
    'patrolItem.unit.scale',
    'unit.precision',
    'unit.decimalDigits',
    'unit.decimalPlaces',
    'unit.scale',
  ]);
  const precision = Number(value);
  return Number.isInteger(precision) && precision >= 0 ? precision : -1;
}

export function formatNumberByPrecision(value, precision) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  if (precision < 0) return String(num);
  const fixed = num.toFixed(precision);
  return precision > 0 ? fixed.replace(/\.?0+$/, '') : fixed;
}

export function normalizeNumberInput(item, value, forceFormat = false) {
  if (!isNumberInput(item)) return value;
  let text = String(value ?? '').replace(/[^\d.-]/g, '');
  text = text.replace(/(?!^)-/g, '');
  const parts = text.split('.');
  if (parts.length > 2) {
    text = `${parts.shift()}.${parts.join('')}`;
  }
  const precision = getItemPrecision(item);
  if (precision >= 0 && text.includes('.')) {
    const [intPart, decimalPart = ''] = text.split('.');
    text = `${intPart}.${decimalPart.slice(0, precision)}`;
    if (precision === 0) text = intPart;
  }
  return forceFormat ? formatNumberByPrecision(text, precision) : text;
}

export function getFactoryObjParamId(item) {
  return pickFirst(item, [
    'factoryObjParam.id',
    'factoryObjectParam.id',
    'objParam.id',
    'factoryObjParamId',
    'factoryObjectParamId',
    'objParamId',
    'paramId',
  ]);
}

export function resolveRealtimeValue(data, paramId) {
  if (Array.isArray(data)) {
    const target =
      data.find(
        row =>
          String(pickFirst(row, ['id', 'paramId', 'factoryObjParamId'])) ===
          String(paramId)
      ) || data[0];
    return pickFirst(target, [
      'value',
      'val',
      'dataValue',
      'realValue',
      'result',
    ]);
  }
  if (data && typeof data === 'object') {
    return (
      data[paramId] ||
      pickFirst(data, ['value', 'val', 'dataValue', 'realValue', 'result'])
    );
  }
  return data || '';
}

/** 归档 judgeItemDecide：按采集方式与阈值判定巡检项结果 */
export function judgeItemDecide(item) {
  if (!hasValue(item?.patrolValue) || !item?.patrolItem) {
    item.patrolDecide = null;
    return;
  }

  const method = getValueMethod(item);
  if (method === 'SELECT') {
    const option = getSelectOptions(item).find(
      row => getOptionValue(row) === item.patrolValue
    );
    item.patrolDecide = option?.decide || option?.patrolDecide || 'NORMAL';
  } else if (isNumberInput(item)) {
    const value = Number(item.patrolValue);
    if (!Number.isFinite(value)) {
      item.patrolDecide = 'NORMAL';
    } else if (
      (hasValue(item.hhAlarm) && value > Number(item.hhAlarm)) ||
      (hasValue(item.llAlarm) && value < Number(item.llAlarm))
    ) {
      item.patrolDecide = 'SERIVAL';
    } else if (
      (hasValue(item.halarm) && value > Number(item.halarm)) ||
      (hasValue(item.lalarm) && value < Number(item.lalarm))
    ) {
      item.patrolDecide = 'LIGHT';
    } else {
      item.patrolDecide = 'NORMAL';
    }
  } else {
    item.patrolDecide = 'NORMAL';
  }

  if (isAbnormalItem(item) && !item.treatDesc) {
    item.treatDesc = `${item.position ? `${item.position} ` : ''}${item.patrolItem.name || ''}-${item.patrolValue}-`;
  }
}

function ensureItemDraftFields(item, index, taskIndex) {
  if (!item.draftKey) {
    item.draftKey = String(item.id || `${taskIndex}-${index}`);
  }
  if (!Array.isArray(item.localPhotos)) {
    item.localPhotos = pickLocalPhotos(item);
  }
  if (item.localAudio === undefined) {
    item.localAudio = null;
  }
}

function pickLocalPhotos(item) {
  const attachments = item?.patrolItemPic?.attachments || [];
  return attachments
    .map(row => row?.url || row?.path || row?.no || '')
    .filter(Boolean);
}

function applyInitialValue(item, localItem) {
  if (localItem) {
    item.patrolValue = localItem.patrolValue;
    item.patrolDecide = localItem.patrolDecide;
    item.treatDesc = localItem.treatDesc;
    item.treatMode = localItem.treatMode;
    item.submitStatus = localItem.submitStatus;
    item.localPhotos = Array.isArray(localItem.localPhotos)
      ? localItem.localPhotos
      : [];
    item.localAudio = localItem.localAudio || null;
    return;
  }

  if (!item.resultRequired) {
    const referenceValue =
      item.referenceValue || item.patrolItem?.referenceValue;
    if (hasValue(referenceValue)) {
      item.patrolValue = referenceValue;
      judgeItemDecide(item);
    }
  }

  const options = getSelectOptions(item);
  if (
    isSelectItem(item) &&
    options.length === 2 &&
    !hasValue(item.patrolValue)
  ) {
    item.patrolValue = getOptionValue(options[0]);
    judgeItemDecide(item);
  }
}

function pickEquipmentList(res) {
  const data = unwrapData(res);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

function pickPatrolTaskList(res) {
  const data = unwrapData(res);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(res?.data)) return res.data;
  return [];
}

/** 设备是否已绑定 RFID（空/空白视为未绑） */
export function isEquipmentRfidBound(eqt) {
  const raw = eqt?.rfid;
  if (raw == null) return false;
  return String(raw)
    .split(',')
    .map(part => part.trim())
    .some(Boolean);
}

function mergePatrolTaskRowsById(base = [], extra = []) {
  const map = new Map();
  [...(Array.isArray(base) ? base : []), ...(Array.isArray(extra) ? extra : [])].forEach(
    task => {
      const key = hasValue(task?.id) ? String(task.id) : '';
      if (!key) return;
      if (!map.has(key)) map.set(key, task);
    }
  );
  return [...map.values()];
}

/**
 * 扫码/RFID 命中父设备后：查出未绑 RFID 的子设备，并拉取其时效内待检任务合并展示。
 * 子设备自身有卡时需单独刷卡，不在此带出。
 */
export async function appendUnboundRfidChildPatrolTasks(
  parentEqtId,
  parentTasks = []
) {
  const base = Array.isArray(parentTasks) ? parentTasks : [];
  if (!hasValue(parentEqtId)) return base;

  let childEquipments = [];
  try {
    const user = getUserContext();
    const orgId = user.orgId;
    const children = [];
    if (hasValue(orgId)) {
      children.push({
        property: 'orgId',
        value: [orgId],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      });
    }
    children.push({
      property: 'isDelete',
      value: [false],
      operator: 'EQ',
      connect: 'SINGLE',
      children: null,
    });

    const res = await API.deviceLedger.getChildEquipmentsOfTreeNode({
      page: {
        page: 0,
        size: 200,
        orders: [{ property: 'id', direction: 'ASC' }],
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children,
      },
      addition: { id: String(parentEqtId), type: 'EQT' },
    });
    childEquipments = pickEquipmentList(res).filter(
      eqt =>
        hasValue(eqt?.id) &&
        String(eqt.id) !== String(parentEqtId) &&
        !isEquipmentRfidBound(eqt)
    );
  } catch (error) {
    console.warn('[巡检详情] 未绑 RFID 子设备查询失败:', error);
    return base;
  }

  if (!childEquipments.length) return base;

  const childTaskChunks = await Promise.all(
    childEquipments.map(async eqt => {
      try {
        const res = await API.inspectionTask.listTopatrolByEqt(eqt.id);
        return pickPatrolTaskList(res);
      } catch (error) {
        console.warn('[巡检详情] 子设备待检任务拉取失败:', eqt.id, error);
        return [];
      }
    })
  );

  return mergePatrolTaskRowsById(base, childTaskChunks.flat());
}

/** 归档 listPatrol / listTopatrol 返回后初始化任务默认值 */
export function prepareEditableTasks(
  tasks = [],
  localMap = buildLocalItemMap()
) {
  return (Array.isArray(tasks) ? tasks : []).map((task, taskIndex) => {
    const nextTask = {
      ...task,
      patrolResult: task.patrolResult || 'NORMAL',
      patrolSchemeName:
        task.patrolSchemeName ||
        task.eqtPatrolScheme?.name ||
        $t('inspectionTask.noPlan'),
      abnormalItemIds: Array.isArray(task.abnormalItemIds)
        ? task.abnormalItemIds
        : [],
      taskItemList: sortPatrolTaskItems(task.taskItemList || []).map(
        (item, index) => {
          const nextItem = { ...item };
          ensureItemDraftFields(nextItem, index, taskIndex);
          const localItem =
            localMap.get(String(nextItem.draftKey)) ||
            localMap.get(String(nextItem.id));
          applyInitialValue(nextItem, localItem);
          return nextItem;
        }
      ),
    };
    return nextTask;
  });
}

export function readLocalItems() {
  try {
    const value = uni.getStorageSync(LOCAL_PATROL_ITEMS_KEY);
    const rows = typeof value === 'string' ? JSON.parse(value) : value;
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    return [];
  }
}

export function buildLocalItemMap() {
  return new Map(
    readLocalItems().map(item => [String(item.draftKey || item.id), item])
  );
}

export function getTaskDraftKeys(taskList = []) {
  const keys = new Set();
  taskList.forEach(task => {
    (task.taskItemList || []).forEach(item => {
      if (item.draftKey) keys.add(String(item.draftKey));
    });
  });
  return keys;
}

export function clearLocalTasks(keys = new Set()) {
  if (!keys.size) return;
  const rows = readLocalItems().filter(
    item => !keys.has(String(item.draftKey || item.id))
  );
  if (rows.length) {
    uni.setStorageSync(LOCAL_PATROL_ITEMS_KEY, JSON.stringify(rows));
  } else {
    uni.removeStorageSync(LOCAL_PATROL_ITEMS_KEY);
  }
}

/** 是否已操作但未提交（需本地缓存，时效内再刷卡可续填） */
function hasDraftOperation(item) {
  return (
    hasValue(item?.patrolValue) ||
    !!String(item?.treatDesc || '').trim() ||
    item?.submitStatus === 'TREATED' ||
    !!item?.treatMode ||
    (item?.localPhotos || []).length > 0 ||
    !!item?.localAudio?.url
  );
}

export function saveLocalTasks(taskList = []) {
  if (!Array.isArray(taskList) || !taskList.length) return;
  const currentKeys = getTaskDraftKeys(taskList);
  const rows = readLocalItems().filter(
    item => !currentKeys.has(String(item.draftKey || item.id))
  );
  taskList.forEach(task => {
    (task.taskItemList || []).forEach(item => {
      // 已操作未提交项写入本地；提交成功后由 clearLocalTasks 清除
      if (hasDraftOperation(item)) {
        rows.push({
          id: item.id,
          draftKey: item.draftKey,
          patrolValue: item.patrolValue,
          patrolDecide: item.patrolDecide,
          treatDesc: item.treatDesc,
          treatMode: item.treatMode,
          submitStatus: item.submitStatus,
          localPhotos: item.localPhotos,
          localAudio: item.localAudio,
        });
      }
    });
  });
  if (rows.length) {
    uni.setStorageSync(LOCAL_PATROL_ITEMS_KEY, JSON.stringify(rows));
  } else {
    clearLocalTasks(currentKeys);
  }
}

function hasItemPhotos(item) {
  return (
    (item.localPhotos || []).length > 0 ||
    (item.patrolItemPic?.attachments || []).length > 0
  );
}

export function validateTask(task, t) {
  for (let i = 0; i < (task.taskItemList || []).length; i += 1) {
    const item = task.taskItemList[i];
    const title = getItemTitle(item);
    if (!hasValue(item.patrolValue)) {
      return t
        ? t('inspectionTask.detailValidateFillItem', { title })
        : `请填写${title}`;
    }
    // 异常项须上传隐患照片（与归档 patroltasks 校验一致）
    if (isAbnormalItem(item) && !hasItemPhotos(item)) {
      return t
        ? t('inspectionTask.detailValidateUploadPhoto', { title })
        : `请上传${title}隐患照片`;
    }
  }
  return '';
}

function hasSubmitPhotos(item) {
  return (item.patrolItemPic?.attachments || []).length > 0;
}

async function uploadItemMedia(item, t) {
  const audioPath = item.localAudio?.filePath || item.localAudio?.url || '';
  const paths = (item.localPhotos || []).concat(audioPath ? [audioPath] : []);
  if (!paths.length) return;

  const res = await API.patrol.uploadPatrolTaskAttachment({
    files: buildUploadFiles(paths),
    formData: {
      name: '附件包',
      filename: '附件包',
    },
  });
  const attachments = normalizeUploadAttachments(res, paths);
  const photoAttachments = attachments.slice(0, item.localPhotos.length);
  const audioAttachment = audioPath
    ? attachments[item.localPhotos.length]
    : null;

  if (photoAttachments.length) {
    const currentAttachments = item.patrolItemPic?.attachments || [];
    item.patrolItemPic = {
      id: item.patrolItemPic?.id || null,
      orgId: item.orgId || getUserContext().orgId,
      attachments: currentAttachments
        .concat(
          photoAttachments.map(row => normalizeSubmitAttachment(row, 'picture'))
        )
        .slice(0, 3),
    };
    item.localPhotos = [];
  } else if ((item.localPhotos || []).length) {
    const uploadFailedText = t
      ? t('inspectionTask.detailValidateUploadPhotoFailed')
      : '隐患照片上传失败，请重试';
    throw new Error(uploadFailedText);
  }

  if (audioAttachment) {
    item.localAudio = item.localAudio || {};
    item.localAudio.attachment = normalizeSubmitAttachment(
      audioAttachment,
      'audio'
    );
    item.patrolItemAudio = {
      id: item.patrolItemAudio?.id || null,
      orgId: item.orgId || getUserContext().orgId,
      attachments: [item.localAudio.attachment],
    };
  }
}

function normalizeSubmitAttachment(attachment, fallbackType = 'picture') {
  return {
    id: null,
    name: attachment?.name || attachment?.fileName || '',
    no:
      attachment?.no ||
      attachment?.fileNo ||
      attachment?.ossNo ||
      attachment?.url ||
      '',
    type: attachment?.type || attachment?.objectType || fallbackType,
    size: attachment?.size || attachment?.fileSize || 0,
    status: attachment?.status || 'success',
  };
}

function cleanAttachmentPackage(packageValue, fallbackType = 'picture') {
  if (!packageValue?.attachments?.length) return null;
  return {
    id: null,
    orgId: packageValue.orgId || getUserContext().orgId,
    attachments: packageValue.attachments.map(row =>
      normalizeSubmitAttachment(row, fallbackType)
    ),
  };
}

function normalizeTreatMode(value) {
  if (value === 'XIANCHANGYICHULI') return 'SITING';
  if (value === 'SITING' || value === 'FAULT' || value === 'TODO') return value;
  return value || null;
}

function cleanSubmitItem(item) {
  return {
    orgId: item.orgId,
    patrolItem: item.patrolItem,
    position: item.position,
    sortOrder: item.sortOrder,
    resultRequired: item.resultRequired,
    factoryObjParam: item.factoryObjParam,
    llAlarm: item.llAlarm,
    hhAlarm: item.hhAlarm,
    referenceValue: item.referenceValue,
    guide: item.guide,
    scoreWt: item.scoreWt,
    lalarm: item.lalarm,
    halarm: item.halarm,
    patrolValue: item.patrolValue,
    patrolDecide: item.patrolDecide,
    treatMode: normalizeTreatMode(item.treatMode),
    major: item.major,
    treatDesc: item.treatDesc,
    submitStatus: item.submitStatus,
    bugReportId: item.bugReportId,
    bugReportCode: item.bugReportCode,
    vibra: item.vibra,
    patrolItemPic: cleanAttachmentPackage(item.patrolItemPic, 'picture'),
    patrolItemAudio: cleanAttachmentPackage(item.patrolItemAudio, 'audio'),
    id: Number(item.id) < 0 ? null : item.id,
    patrolTaskItemTempId: item.patrolTaskItemTempId,
  };
}

/** 解析提交接口错误文案：优先 errors[0].errmsg（与维修/隐患一致），过滤 service 默认 "Error" */
export function resolveSubmitErrorMessage(error) {
  if (!error) return '';
  if (typeof error === 'string') {
    const text = error.trim();
    return !text || text === 'Error' ? '' : text;
  }

  // service 业务失败会 reject 整包 { status:'failure', errors:[{ errmsg }] }
  const fromErrors =
    error?.errors?.[0]?.errmsg ||
    error?.data?.errors?.[0]?.errmsg ||
    error?.response?.data?.errors?.[0]?.errmsg;
  if (fromErrors) {
    return String(fromErrors).trim();
  }

  if (error instanceof Error && error.message && error.message !== 'Error') {
    return String(error.message).trim();
  }

  const data = unwrapData(error);
  const message = pickFirst(data, [
    'errmsg',
    'message',
    'msg',
    'errMsg',
    'error',
    'data.message',
    'data.msg',
    'data.error',
  ]);
  const text = message ? String(message).trim() : '';
  if (!text || text === 'Error') return '';
  return text;
}

async function buildSubmitPayload(task, equipmentId, t) {
  const user = getUserContext();
  const abnormalItemIds = [];
  const taskItemList = [];
  let hasAbnormal = false;

  for (let i = 0; i < (task.taskItemList || []).length; i += 1) {
    const item = task.taskItemList[i];
    judgeItemDecide(item);
    if (!item.patrolDecide) item.patrolDecide = 'NORMAL';

    if (isAbnormalItem(item)) {
      hasAbnormal = true;
      // 对齐 Imom submitTask：异常项一律进 abnormalItemIds 生成隐患
      // 未勾选现场已处理 → FAULT 待治理；勾选后 → 保持 SITING，submitStatus 统一改 TOREPORT
      //（若保留 TREATED，后端可能不建单或状态不对）
      if (item.submitStatus !== 'TREATED') {
        item.treatMode = 'FAULT';
      } else {
        item.treatMode = 'SITING';
      }
      item.submitStatus = 'TOREPORT';
      abnormalItemIds.push(item.id || item.patrolTaskItemTempId);
      await uploadItemMedia(item, t);
      if (!hasSubmitPhotos(item)) {
        const title = getItemTitle(item);
        throw new Error(
          t
            ? t('inspectionTask.detailValidateUploadPhoto', { title })
            : `请上传${title}隐患照片`
        );
      }
    }

    taskItemList.push(cleanSubmitItem(item));
  }

  // 归档 submitDao 提交整包 task，但 taskItemList 须清洗；保留 planId/排程等后端依赖字段
  const approveStatus = abnormalItemIds.length
    ? 'APPROVED'
    : task.approveStatus;
  const payload = {
    ...task,
    orgId: task.orgId || user.orgId,
    equipment: task.equipment || { id: equipmentId },
    patrolResult: hasAbnormal ? 'EXCEPTION' : 'NORMAL',
    patrolStatus: 'PATROLED',
    actualEndTime: Date.now(),
    actualAccount: { id: user.accountId },
    abnormalItemIds,
    taskItemList,
    ...(approveStatus ? { approveStatus } : {}),
  };
  if (hasValue(task.id)) payload.id = task.id;
  if (hasValue(task.code)) payload.code = task.code;
  return payload;
}

/** 归档 submitTask：逐条校验并提交巡检任务 */
export async function submitPatrolTaskList(taskList = [], equipmentId, t) {
  const failedTasks = [];
  const errorMessages = [];
  let okNum = 0;

  for (let i = 0; i < taskList.length; i += 1) {
    const task = taskList[i];
    const errorMessage = validateTask(task, t);
    if (errorMessage) {
      failedTasks.push(task);
      errorMessages.push(errorMessage);
      continue;
    }

    try {
      const payload = await buildSubmitPayload(task, equipmentId, t);
      await API.patrol.submitPatrolTask(payload);
      okNum += 1;
    } catch (error) {
      failedTasks.push(task);
      const message =
        resolveSubmitErrorMessage(error) ||
        (error instanceof Error ? error.message : '');
      errorMessages.push(message === 'Error' ? '' : message);
    }
  }

  return { okNum, failedTasks, errorMessages };
}

export async function fetchOpcValue(item, silent = false) {
  const paramId = getFactoryObjParamId(item);
  if (!paramId) {
    if (!silent) {
      showNoticeModal({
        title: $t('inspectionTask.opcParamNotBound'),
        icon: 'none',
      });
    }
    return false;
  }

  try {
    const res = await API.patrol.getRealTimeByObjParam([paramId]);
    const value = resolveRealtimeValue(unwrapData(res), paramId);
    if (hasValue(value)) {
      item.patrolValue = normalizeNumberInput(item, String(value), true);
      judgeItemDecide(item);
      return true;
    }
  } catch (error) {
    if (!silent) {
      showNoticeModal({
        title: $t('inspectionTask.opcRealtimeFailed'),
        icon: 'none',
      });
    }
  }
  return false;
}

export async function prefetchOpcValues(taskList = []) {
  const jobs = [];
  taskList.forEach(task => {
    (task.taskItemList || []).forEach(item => {
      if (isOpcItem(item)) {
        jobs.push(fetchOpcValue(item, true));
      }
    });
  });
  await Promise.all(jobs);
}

/**
 * 现场已处理：仍生成隐患，处理方式固定为「现场已处理完工」(SITING)。
 * 取消勾选则回到待上报(FAULT)。
 */
export function toggleTreatedOnSite(item) {
  if (item.submitStatus === 'TREATED') {
    item.submitStatus = 'TOREPORT';
    item.treatMode = 'FAULT';
  } else {
    item.submitStatus = 'TREATED';
    item.treatMode = 'SITING';
  }
}

export function switchBinarySelectItem(item) {
  const options = getSelectOptions(item);
  if (options.length !== 2) return;
  const firstValue = getOptionValue(options[0]);
  item.patrolValue =
    item.patrolValue === firstValue ? getOptionValue(options[1]) : firstValue;
  judgeItemDecide(item);
}

export function displayPatrolValue(item) {
  if (hasValue(item.patrolValue)) return item.patrolValue;
  if (isSelectItem(item)) return $t('inspectionTask.detailSelectPlaceholder');
  if (isOpcItem(item)) return $t('inspectionTask.detailOpcPlaceholder');
  if (isTemperatureItem(item)) return $t('inspectionTask.detailTempPlaceholder');
  if (isVibrationItem(item)) {
    return $t('inspectionTask.detailVibrationPlaceholder');
  }
  return $t('inspectionTask.detailInputPlaceholder');
}

export function getDecideText(decide) {
  const key = String(decide || '').toUpperCase();
  if (key === 'NORMAL') return $t('common.normal');
  if (key === 'LIGHT' || key === 'SERIVAL') return $t('common.abnormal');
  return '';
}

