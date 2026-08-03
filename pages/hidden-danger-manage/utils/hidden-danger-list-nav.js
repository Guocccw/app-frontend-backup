
import { $t } from '@/locale';
import { INFO_NAV_STATUS_KEYS } from './hidden-danger-list-constants.js';
import { normalizeStatusCode } from './hidden-danger-list-format.js';
import { isBugReportCreator } from './bug-report-workflow.js';

/** 带失败提示的页面跳转 */
function navigate(url) {
  uni.navigateTo({
    url,
    fail: err => {
      console.error('[隐患记录] 页面跳转失败:', url, err);
      showNoticeModal({
        title: err?.errMsg || $t('common.loadFailed'),
        icon: 'none',
      });
    },
  });
}

/**
 * 根据列表项状态与当前 Tab 跳转：
 * - 新建 / 创建人的已退回 → 登记页（可编辑重提）
 * - 退回（非创建人）/ 待审核只读 → 信息页仅「隐患信息」
 * - 待我+待审核 → 审核办理页
 * - 已审核只读 → 信息页「信息+审核」；待我 → 处理办理页
 * - 已处理/已验收 → 信息页三板块
 * @param {object} item 列表项
 * @param {string|null} activeProcessTodo Tab 对应 processTodo
 * @param {object} [userInfo] 当前用户，用于创建人判断
 */
export function navigateToBugReportDetail(
  item,
  activeProcessTodo,
  userInfo
) {
  const statusCode = normalizeStatusCode(item.status);
  const isWaitForMe = activeProcessTodo === '0';
  const isCreator = isBugReportCreator(item, userInfo);

  if (statusCode === 'XINJIAN') {
    navigate(`/pages/hidden-danger-manage/add-hidden-danger?id=${item.id}`);
    return;
  }

  // 已退回：创建人进登记重提；非创建人进只读详情（仅隐患信息）
  if (statusCode === 'TUIHUI') {
    if (isCreator) {
      navigate(`/pages/hidden-danger-manage/add-hidden-danger?id=${item.id}`);
      return;
    }
    navigate(
      `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=returned`
    );
    return;
  }

  if (statusCode === 'DAISHENHE') {
    // 待我处理：审核办理；其余：只读详情（仅隐患信息）
    if (isWaitForMe) {
      navigate(
        `/pages/hidden-danger-manage/hidden-danger-review?id=${item.id}&needWf=1`
      );
      return;
    }
    navigate(
      `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=audit`
    );
    return;
  }

  if (statusCode === 'YISHENHE') {
    // 待我处理：处理办理；其余：只读详情（信息+审核）
    if (isWaitForMe) {
      navigate(
        `/pages/hidden-danger-manage/hidden-danger-processing?id=${item.id}&needWf=1`
      );
      return;
    }
    navigate(
      `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=audited`
    );
    return;
  }

  const statusKey = item?.statusKey || '';
  if (INFO_NAV_STATUS_KEYS.includes(statusKey) || statusCode === 'YICHULI') {
    const pageStatus =
      statusKey ||
      (statusCode === 'YICHULI' ? 'processed' : 'accepted');
    navigate(
      `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=${pageStatus}`
    );
    return;
  }

  if (!statusKey) {
    showNoticeModal({
      title: $t('ehs.listStatusUnsupported'),
      icon: 'none',
    });
    return;
  }

  navigate(
    `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=${statusKey}`
  );
}

export function navigateToCreateBugReport() {
  navigate('/pages/hidden-danger-manage/add-hidden-danger');
}
