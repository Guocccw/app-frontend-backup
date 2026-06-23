import { $t } from '@/locale';
import { INFO_NAV_STATUS_KEYS } from './hidden-danger-list-constants.js';
import { normalizeStatusCode } from './hidden-danger-list-format.js';

/** 根据列表项状态与当前 Tab 跳转对应详情/审核/登记页 */
export function navigateToBugReportDetail(item, activeProcessTodo) {
  const statusCode = normalizeStatusCode(item.status);
  const isWaitForMe = activeProcessTodo === '0';
  const isCreatedByMe = activeProcessTodo === '1';

  if (statusCode === 'XINJIAN' || statusCode === 'TUIHUI') {
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/add-hidden-danger?id=${item.id}`,
    });
    return;
  }

  if (statusCode === 'DAISHENHE') {
    if (isCreatedByMe) {
      uni.navigateTo({
        url: `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=audit`,
      });
      return;
    }
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/hidden-danger-review?id=${item.id}&needWf=${isWaitForMe ? '1' : '0'}`,
    });
    return;
  }

  if (statusCode === 'YISHENHE') {
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/hidden-danger-processing?id=${item.id}&needWf=${isWaitForMe ? '1' : '0'}`,
    });
    return;
  }

  const statusKey = item?.statusKey;
  if (!statusKey) {
    uni.showToast({
      title: $t('ehs.hiddenDanger.hiddenDangerManageHiddenDangerManage.c8664d'),
      icon: 'none',
    });
    return;
  }

  if (INFO_NAV_STATUS_KEYS.includes(statusKey) || statusCode === 'YICHULI') {
    uni.navigateTo({
      url: `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=${statusKey || 'accepted'}`,
    });
    return;
  }

  uni.navigateTo({
    url: `/pages/hidden-danger-manage/hidden-danger-information?id=${item.id}&status=${statusKey}`,
  });
}

export function navigateToCreateBugReport() {
  uni.navigateTo({
    url: '/pages/hidden-danger-manage/add-hidden-danger',
  });
}
