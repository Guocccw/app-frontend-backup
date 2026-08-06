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

const openUrl = (url, t, onNavigate) => {
  uni.navigateTo({
    url,
    success: () => onNavigate?.(),
    fail: () => showNoticeModal({ title: t('system.todoPageNotReady'), icon: 'none' }),
  });
};

const navigateRepair = (bizData, t, activeTab, onNavigate) => {
  const id = bizData?.id || '';
  const statusCode = getStatusCode(bizData?.status);
  const statusText = getStatusText(bizData?.status);
  const needWf = activeTab === 'waitForMeNum';
  const query = `id=${id}&needWf=${needWf ? '1' : '0'}&tab=${encodeURIComponent(activeTab)}`;

  if (statusText === '已完工' || ['YIZHIXING', 'YIWANGONG', 'YIWANCHENG'].includes(statusCode)) {
    openUrl(`/pages/repair/repair-pending-acceptance?${query}&type=check`, t, onNavigate);
    return;
  }
  if (statusCode === 'DAIZHIXING') {
    openUrl(`/pages/repair/repair-pending-execution?${query}`, t, onNavigate);
    return;
  }
  openUrl(`/pages/repair/repair-info?${query}`, t, onNavigate);
};

const navigateMaintenance = (bizData, t, onNavigate) => {
  const id = bizData?.id || '';
  const statusCode = getStatusCode(bizData?.status);

  if (statusCode === 'XINJIAN') {
    openUrl(`/pages/maintenance/maintenance-dispatch?id=${id}`, t, onNavigate);
    return;
  }
  if (statusCode === 'YIZHIXING') {
    openUrl(`/pages/maintenance/maintenance-detail?id=${id}`, t, onNavigate);
    return;
  }
  openUrl(`/pages/maintenance/maintenance-handle?id=${id}`, t, onNavigate);
};

const navigateBugReport = (bizData, t, activeTab, onNavigate) => {
  const id = bizData?.id || '';
  const status = getStatusCode(bizData?.status);
  const needWf = activeTab === 'waitForMeNum';
  const baseParam = {
    bug: { id, status: bizData?.status },
    task: null,
    tab: activeTab,
    needWf,
  };
  const extra = `&param=${encodeParam(baseParam)}`;

  if (['XINJIAN', 'TUIHUI'].includes(status)) {
    openUrl(`/pages/hidden-danger-manage/add-hidden-danger?id=${id}${extra}`, t, onNavigate);
    return;
  }
  if (status === 'DAISHENHE') {
    const iCreate = activeTab === 'inewlyCreatedNum' ? '1' : '0';
    openUrl(
      `/pages/hidden-danger-manage/hidden-danger-review?id=${id}&status=${status}&needWf=${needWf ? '1' : '0'}&iCreate=${iCreate}${extra}`,
      t,
      onNavigate
    );
    return;
  }
  openUrl(`/pages/hidden-danger-manage/hidden-danger-information?id=${id}&status=${status}${extra}`, t, onNavigate);
};

const navigateHiddenDangerMgt = (bizData, t, activeTab, onNavigate) => {
  const id = bizData?.id || '';
  const status = String(bizData?.status || '').toUpperCase();
  const isWaitForMe = activeTab === 'waitForMeNum';

  if (status === 'ESTABLISH' || status === 'GOBACK') {
    openUrl(`/pages/hidden-danger-manage/add-hidden-danger?id=${id}`, t, onNavigate);
    return;
  }

  if (isWaitForMe) {
    if (status === 'PREAUDIT' || status === 'AUDIT') {
      openUrl(`/pages/hidden-danger-manage/hidden-danger-review?id=${id}&needWf=1`, t, onNavigate);
      return;
    }
    if (status === 'REVIEWED' || status === 'COMPLETE') {
      openUrl(`/pages/hidden-danger-manage/hidden-danger-processing?id=${id}&needWf=1`, t, onNavigate);
      return;
    }
  }

  openUrl(`/pages/hidden-danger-manage/hidden-danger-information?id=${id}`, t, onNavigate);
};

const navigateByBusiness = (bizData, t, activeTab, onNavigate) => {
  if (bizData?.businessKey === 'inspectWork' && bizData?.taskType === 'BAOYANG') {
    navigateMaintenance(bizData, t, onNavigate);
    return true;
  }
  if (bizData?.businessKey === 'inspectWork' && bizData?.taskType === 'WEIXIU') {
    navigateRepair(bizData, t, activeTab, onNavigate);
    return true;
  }
  if (bizData?.businessKey === 'bugReport') {
    navigateBugReport(bizData, t, activeTab, onNavigate);
    return true;
  }
  if (bizData?.businessKey === 'hiddenDangerMgt') {
    navigateHiddenDangerMgt(bizData, t, activeTab, onNavigate);
    return true;
  }
  showNoticeModal({ title: t('system.todoPcOnly'), icon: 'none' });
  return false;
};

const resolveTodoBusinessData = async wfData => {
  if (wfData.businessKey === 'inspectWork' && wfData.taskType === 'WEIXIU') {
    return {
      ...getResponseData(await API.todo.getRepairDetail(wfData.id)),
      businessKey: 'inspectWork',
      taskType: 'WEIXIU',
    };
  }
  if (wfData.businessKey === 'bugReport') {
    return {
      ...getResponseData(await API.todo.getBugDetail(wfData.id)),
      businessKey: 'bugReport',
    };
  }
  if (wfData.businessKey === 'hiddenDangerMgt') {
    return {
      ...getResponseData(await API.todo.getHiDangerDetail(wfData.id)),
      businessKey: 'hiddenDangerMgt',
    };
  }
  return wfData;
};

/**
 * 首页和待办页共用旧 app 的工作流跳转逻辑：
 * 先取表单变量，再按 businessKey / taskType / status 分流。
 */
export async function openTodoTaskDetail(item, t, options = {}) {
  const activeTab = options.activeTab || 'waitForMeNum';
  const raw = item?.raw || item || {};
  const processInstId = raw.processInstanceId;
  const taskId = raw.taskId;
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

    const bizData = await resolveTodoBusinessData(wfData);
    return navigateByBusiness(bizData, t, activeTab, options.onNavigate);
  } catch (error) {
    console.error('打开待办失败:', error);
    showNoticeModal({
      title: error?.errors?.[0]?.errmsg || t('system.todoOpenFailed'),
      icon: 'none',
    });
    return false;
  } finally {
    uni.hideLoading();
  }
}
