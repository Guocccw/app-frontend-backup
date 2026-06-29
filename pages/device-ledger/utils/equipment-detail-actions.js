import { $t } from '@/locale/index.js';

/**
 * 设备详情 Tab 点击跳转（对齐旧版 eqtdetail.js 传参；路由用新项目已有页面，缺页走 tobeDeveloped）
 */

/** 台账运维巡检列表项 → URL 传参（仅保留列表卡片与旧版详情头用到的字段） */
function buildPatrolTaskNavPayload(task) {
  const payload = {
    id: task.id,
    patrolResult: task.patrolResult || '',
    remark: task.remark || '',
    actualEndTime: task.actualEndTime || '',
  };
  if (task.equipment) {
    payload.equipment = {
      code: task.equipment.code || '',
      name: task.equipment.name || '',
    };
  }
  if (task.eqtPatrolScheme) {
    payload.eqtPatrolScheme = { name: task.eqtPatrolScheme.name || '' };
  }
  if (task.actualAccount) {
    payload.actualAccount = { personName: task.actualAccount.personName || '' };
  }
  if (task.patrolPic) {
    payload.patrolPic = task.patrolPic;
  }
  if (task.patrolAudio) {
    payload.patrolAudio = task.patrolAudio;
  }
  return payload;
}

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
      uni.showToast({ title: $t('device.detail.pagePending'), icon: 'none' });
    },
  });
}


/**
 * 运维巡检（旧版 clickOpPatrol → eqtAnalysisPatrolDetail，传列表 task；明细由详情页按 id 再查）
 */
export function navigateEqtPatrolItem(task) {
  if (!task?.id) return;
  // 后面联调巡检详情参数接收
  const navTask = buildPatrolTaskNavPayload(task);
  const url = `/pages/patrol/patrol-detail?task=${encodeURIComponent(JSON.stringify(navTask))}`;
  navigateWithFail(url);
}

/** 隐患记录（旧版 bugListItem → bugDetail，传 { bug:{id,status}, task:{id} }） */
export function navigateEqtBugItem(item) {
  const bugId = item?.bugReportId || item?.id;
  if (!bugId) return;

  const bug = { id: bugId, status: item?.status || '' };
  const task = { id: item?.taskId || '' };
  const url = `/pages/hidden-danger-manage/hidden-danger-information?bug=${encodeURIComponent(JSON.stringify(bug))}&task=${encodeURIComponent(JSON.stringify(task))}`;
  navigateWithFail(url);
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
        needWf: false,
        nobtn: true,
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

/** 维护记录（旧版 repairClick：BAOYANG → maintAddFinish{type:nobtn}，否则 eqtRepairDetail） */
export function navigateEqtRepairItem(task) {
  const taskId = task?.maintTaskId || task?.id || task?.taskId;

  // nobtn维修详情目前没读取
  if (!taskId) return;
  navigateWithFail(
    appendQuery('/pages/repair/repair-info', {
      id: taskId,
      needWf: false,
      nobtn: true,
    })
  );
}


