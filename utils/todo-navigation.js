import { API } from '@/api/index.js';

const getResponseData = response => response?.data ?? response ?? null;

const getStatusCode = status => {
  if (status && typeof status === 'object') {
    return String(
      status.code || status.value || status.name || status.label || ''
    ).toUpperCase();
  }
  return String(status || '').toUpperCase();
};

const getStatusText = status => {
  if (status && typeof status === 'object') {
    return status.name || status.label || status.text || status.value || status.code || '';
  }
  return String(status || '');
};

const encodeParam = value => encodeURIComponent(JSON.stringify(value));

const openUrl = (url, t) => {
  uni.navigateTo({
    url,
    fail: () => showNoticeModal({ title: t('system.todoPageNotReady'), icon: 'none' }),
  });
};

const navigateRepair = (bizData, t) => {
  const id = bizData?.id || '';
  const statusCode = getStatusCode(bizData?.status);
  const statusText = getStatusText(bizData?.status);
  const query = `id=${id}&needWf=1&tab=waitForMeNum`;

  if (statusText === '已完工' || ['YIZHIXING', 'YIWANGONG', 'YIWANCHENG'].includes(statusCode)) {
    openUrl(`/pages/repair/repair-pending-acceptance?${query}&type=check`, t);
    return;
  }
  if (statusCode === 'DAIZHIXING') {
    openUrl(`/pages/repair/repair-pending-execution?${query}`, t);
    return;
  }
  openUrl(`/pages/repair/repair-info?${query}`, t);
};

const navigateMaintenance = (bizData, t) => {
  const id = bizData?.id || '';
  const statusCode = getStatusCode(bizData?.status);

  if (statusCode === 'XINJIAN') {
    openUrl(`/pages/maintenance/maintenance-dispatch?id=${id}`, t);
    return;
  }
  if (statusCode === 'YIZHIXING') {
    openUrl(`/pages/maintenance/maintenance-detail?id=${id}`, t);
    return;
  }
  openUrl(`/pages/maintenance/maintenance-handle?id=${id}`, t);
};

const navigateBugReport = (bizData, t) => {
  const id = bizData?.id || '';
  const status = getStatusCode(bizData?.status);
  const baseParam = {
    bug: { id, status: bizData?.status },
    task: null,
    tab: 'waitForMeNum',
    needWf: true,
  };
  const extra = `&param=${encodeParam(baseParam)}`;

  if (['XINJIAN', 'TUIHUI'].includes(status)) {
    openUrl(`/pages/hidden-danger-manage/add-hidden-danger?id=${id}${extra}`, t);
    return;
  }
  if (status === 'DAISHENHE') {
    openUrl(
      `/pages/hidden-danger-manage/hidden-danger-review?id=${id}&status=${status}&needWf=1&iCreate=0${extra}`,
      t
    );
    return;
  }
  openUrl(`/pages/hidden-danger-manage/hidden-danger-information?id=${id}&status=${status}${extra}`, t);
};

const navigateHiddenDangerMgt = (bizData, t) => {
  const id = bizData?.id || '';
  const status = String(bizData?.status || '').toUpperCase();

  if (status === 'ESTABLISH' || status === 'GOBACK') {
    openUrl(`/pages/hidden-danger-manage/add-hidden-danger?id=${id}`, t);
    return;
  }
  if (status === 'PREAUDIT' || status === 'AUDIT') {
    openUrl(`/pages/hidden-danger-manage/hidden-danger-review?id=${id}&needWf=1`, t);
    return;
  }
  if (status === 'REVIEWED' || status === 'COMPLETE') {
    openUrl(`/pages/hidden-danger-manage/hidden-danger-processing?id=${id}&needWf=1`, t);
    return;
  }
  openUrl(`/pages/hidden-danger-manage/hidden-danger-information?id=${id}`, t);
};

const navigateByBusiness = (bizData, t) => {
  if (bizData?.businessKey === 'inspectWork' && bizData?.taskType === 'BAOYANG') {
    navigateMaintenance(bizData, t);
    return true;
  }
  if (bizData?.businessKey === 'inspectWork' && bizData?.taskType === 'WEIXIU') {
    navigateRepair(bizData, t);
    return true;
  }
  if (bizData?.businessKey === 'bugReport') {
    navigateBugReport(bizData, t);
    return true;
  }
  if (bizData?.businessKey === 'hiddenDangerMgt') {
    navigateHiddenDangerMgt(bizData, t);
    return true;
  }
  showNoticeModal({ title: t('system.todoPageNotReady'), icon: 'none' });
  return false;
};

/**
 * 首页待办卡片直接打开对应业务详情。
 * 字段和业务分流与 pages/todo/todo.vue 的既有详情链路保持一致。
 */
export async function openTodoTaskDetail(item, t) {
  const raw = item?.raw || item || {};
  const processInstId = raw.processInstanceId || raw.processInstId || raw.procInsId;
  const taskId = raw.taskId || item?.id;
  if (!processInstId || !taskId) {
    showNoticeModal({ title: t('system.todoParamMissing'), icon: 'none' });
    return false;
  }

  uni.showLoading({ title: t('system.todoLoading'), mask: true });
  try {
    const wfData = getResponseData(
      await API.todo.getFormVariable({ processInstId, taskId })
    );
    if (!wfData) return false;

    let bizData = wfData;
    if (wfData.businessKey === 'inspectWork' && wfData.taskType === 'WEIXIU') {
      bizData = {
        ...getResponseData(await API.todo.getRepairDetail(wfData.id)),
        businessKey: 'inspectWork',
        taskType: 'WEIXIU',
      };
    } else if (wfData.businessKey === 'bugReport') {
      bizData = {
        ...getResponseData(await API.todo.getBugDetail(wfData.id)),
        businessKey: 'bugReport',
      };
    } else if (wfData.businessKey === 'hiddenDangerMgt') {
      bizData = {
        ...getResponseData(await API.todo.getHiDangerDetail(wfData.id)),
        businessKey: 'hiddenDangerMgt',
      };
    }
    return navigateByBusiness(bizData, t);
  } catch (error) {
    console.error('打开首页待办详情失败:', error);
    showNoticeModal({
      title: error?.errors?.[0]?.errmsg || t('system.todoOpenFailed'),
      icon: 'none',
    });
    return false;
  } finally {
    uni.hideLoading();
  }
}
