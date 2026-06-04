/** 工作流进度来源，与旧版 prohistorywf titleMap / keyList 一致 */
export const REPAIR_WORKFLOW_PROGRESS_SOURCES = [
  'PATROL',
  'BUGREPORT',
  'INSPECTPLAN',
  'INSPECTWORK',
];

/** 维修详情跳转流程记录时传给接口的 source（与 eqtrepairdetail onHistory 一致） */
export const REPAIR_WORKFLOW_PROGRESS_API_SOURCE = 'INSPECTWORK';

/** 格式化为 yyyy/MM/dd HH:mm */
export const formatRepairProgressTime = (value) => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const mapSectionSteps = (rows, sectionTitle) => {
  return (rows || []).map((row) => {
    const nodeName = row?.processInstName || '';
    // 旧版：有 duration 表示待办，无 duration 表示已办
    const done = !row?.duration;
    return {
      title: nodeName ? `${sectionTitle}${nodeName}` : sectionTitle,
      actionLabel: nodeName ? `${nodeName}：` : '',
      timeText: done ? formatRepairProgressTime(row?.endTime) : '',
      personName: row?.assigneeName || '',
      done,
    };
  });
};

/**
 * 将 getAllWorkFlowInfo 返回数据转为多分组时间轴
 * @param {Array} list 接口 data
 * @param {Record<string, string>} titleMap source -> 分组标题（i18n 文案）
 */
export const mapRepairWorkFlowProgressSections = (list, titleMap = {}) => {
  if (!Array.isArray(list)) {
    return [];
  }
  const sections = [];
  REPAIR_WORKFLOW_PROGRESS_SOURCES.forEach((source) => {
    const block = list.find((item) => item?.source === source);
    const rows = block?.workFlowInfoDTOList || [];
    if (!rows.length) {
      return;
    }
    const sectionTitle = titleMap[source] || source;
    sections.push({
      source,
      title: sectionTitle,
      steps: mapSectionSteps(rows, sectionTitle),
    });
  });
  return sections;
};
