/** 工作流进度来源标识，与旧版 prohistorywf 一致 */
export const BUG_REPORT_PROGRESS_SOURCE = 'BUGREPORT';

const EMPTY_TEXT = '--';

/** 格式化为 yyyy/MM/dd HH:mm */
export const formatProgressTime = value => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** 兼容工作流节点上的处理意见字段 */
function resolveProgressOpinion(row) {
  if (!row) {
    return '';
  }
  const raw =
    row.downComment ??
    row.comment ??
    row.suggestion ??
    row.remark ??
    row.opinion ??
    row.message ??
    '';
  return String(raw || '').trim();
}

/** 节点名称：getAllWorkFlowInfo → processInstName */
function resolveProgressNodeName(row) {
  if (!row) {
    return '';
  }
  return String(row.processInstName || '').trim();
}

/**
 * 处理操作名称：对齐 Imom 工作流记录 buttonAction
 *（getAllWorkFlowInfo → workFlowInfoDTOList.buttonAction）
 */
function resolveProgressOperate(row) {
  if (!row) {
    return '';
  }
  return String(row.buttonAction || '').trim();
}

/** 处理人：优先实际处理人，其次签收人 */
function resolveProgressHandler(row) {
  if (!row) {
    return '';
  }
  const fromAccount =
    row.actualHandleAccount?.personName ||
    row.actualHandleAccount?.name ||
    '';
  return String(
    fromAccount || row.assigneeName || row.handlerName || row.userName || ''
  ).trim();
}

/**
 * 是否已办节点。
 * 优先看 endTime / actualHandleDate（接口常对已办也带 duration，仅用 !duration 会误判待办）。
 * 无时间字段时再回退旧版：无 duration 视为已办。
 */
function resolveProgressDone(row) {
  if (!row) {
    return false;
  }
  if (row.endTime != null && String(row.endTime).trim() !== '') {
    return true;
  }
  if (row.actualHandleDate != null && String(row.actualHandleDate).trim() !== '') {
    return true;
  }
  const duration = row.duration;
  return duration == null || duration === '' || duration === 0 || duration === '0';
}

/**
 * 将 getAllWorkFlowInfo 返回数据转为时间轴步骤
 * 每步：nodeName(=processInstName) / operate(=buttonAction) / handler / timeText / opinion
 * @param {Array} list 接口 data 数组
 * @param {string} source 默认 BUGREPORT
 */
export const mapWorkFlowProgressSteps = (
  list,
  source = BUG_REPORT_PROGRESS_SOURCE
) => {
  const block = Array.isArray(list)
    ? list.find(item => item?.source === source)
    : null;
  const rows = block?.workFlowInfoDTOList || [];
  return rows.map(row => {
    const nodeName = resolveProgressNodeName(row);
    const operate = resolveProgressOperate(row);
    const done = resolveProgressDone(row);
    const timeRaw = row?.endTime || row?.actualHandleDate || row?.startTime;
    const timeText = formatProgressTime(timeRaw);
    const handler = resolveProgressHandler(row);
    const opinion = done ? resolveProgressOpinion(row) : '';
    return {
      nodeName: nodeName || EMPTY_TEXT,
      operate: operate || EMPTY_TEXT,
      handler: handler || EMPTY_TEXT,
      timeText: timeText || EMPTY_TEXT,
      opinion: opinion || EMPTY_TEXT,
      // 兼容旧模板字段
      title: nodeName || EMPTY_TEXT,
      actionLabel: operate ? `${operate}：` : '',
      personName: handler,
      done,
    };
  });
};
