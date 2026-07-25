import { $t } from '@/locale';

/** 工作流进度来源标识，与旧版 prohistorywf 一致 */
export const BUG_REPORT_PROGRESS_SOURCE = 'BUGREPORT';

const MODULE_TITLE = $t('ehs.progressSourceLabel');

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

/**
 * 将 getAllWorkFlowInfo 返回数据转为时间轴步骤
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
    const nodeName = row?.processInstName || '';
    // 旧版：有 duration 表示待办节点，无 duration 表示已办
    const done = !row?.duration;
    return {
      title: nodeName ? `${MODULE_TITLE}${nodeName}` : MODULE_TITLE,
      actionLabel: nodeName ? `${nodeName}：` : '',
      timeText: done ? formatProgressTime(row?.endTime) : '',
      personName: row?.assigneeName || '',
      // 处理意见：对齐用例「执行进度」展示
      opinion: done ? resolveProgressOpinion(row) : '',
      done,
    };
  });
};
