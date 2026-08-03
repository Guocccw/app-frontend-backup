
import { $t } from '@/locale/index.js';

/**
 * 设备详情 Tab 点击跳转（对齐旧版 eqtdetail.js 传参；路由用新项目已有页面，缺页走 tobeDeveloped）
 */

function appendQuery(path, params) {
  const query = Object.entries(params || {})
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return query ? `${path}?${query}` : path;
}


// 待开发页面
function navigateWithFail(url) {
  uni.navigateTo({
    url,
    fail: () => {
      showNoticeModal({ title: t('device.detail.pagePending'), icon: 'none' });
    },
  });
}


/**
 * 运维巡检（旧版 clickOpPatrol → getPatrolTask(id)；复用 inspection-task-detail 只读展示）
 */
export function navigateEqtPatrolItem(task) {
  if (!task?.id) return;
  navigateWithFail(
    appendQuery('/pages/inspection-task/inspection-task-detail', {
      taskId: task.id,
      status: 'PATROLED',
    })
  );
}

/** 隐患记录（旧版 bugListItem → bugDetail） */
export function navigateEqtBugItem(item) {
  const id = item?.id || item?.bugReportId;
  if (!id) return;

  if (item.status === 'YISHENHE') {
    navigateWithFail(
      appendQuery('/pages/hidden-danger-manage/hidden-danger-processing', { id, needWf: '0' })
    );
    return;
  }

  navigateWithFail(
    appendQuery('/pages/hidden-danger-manage/hidden-danger-information', {
      id,
      status: item.status === 'YICHULI' ? 'processing' : 'accepted',
    })
  );
}

/** 润滑/备件任务（旧版 clickTask：WEIXIU → eqtRepairDetail，否则 maintAddFinish） */
export function navigateEqtTaskItem(item) {
  const taskId = item?.id || item?.taskId;
  if (!taskId) return;

  // 跳到维修
  if (item?.taskType === 'WEIXIU') {
    navigateWithFail(
      appendQuery('/pages/repair/repair-info', {
        id: taskId,
        nobtn: '1',
      })
    );
    return;
  }

  // 跳到保养
  navigateWithFail(
    appendQuery('/pages/maintenance/maintenance-detail', {
      id: taskId,
    })
  );
}

/** 维护记录（旧版 repairClick → eqtRepairDetail） */
export function navigateEqtRepairItem(task) {
  const taskId = task?.id || task?.taskId;
  if (!taskId) return;
  navigateWithFail(
    appendQuery('/pages/repair/repair-info', {
      id: taskId,
      nobtn: '1',
    })
  );
}


