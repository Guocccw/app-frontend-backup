
import { $t } from '@/locale';
import { ILLEGAL_LIST_REFRESH_KEY } from './add-illegal-registration-constants.js';

/** 带失败提示的页面跳转 */
function navigate(url) {
  uni.navigateTo({
    url,
    fail: err => {
      console.error('[违章登记] 页面跳转失败:', url, err);
      showNoticeModal({
        title: err?.errMsg || $t('common.loadFailed'),
        icon: 'none',
      });
    },
  });
}

/** 列表 FAB → 新增页 */
export function navigateToCreateIllegal() {
  navigate('/pages/illegal-registration/add-illegal-registration');
}

/** 列表进详情 */
export function navigateToIllegalDetail(_t, item) {
  const id = item?.id;
  if (!id) {
    showNoticeModal({
      title: $t('ehs.illegalDetailMissingId'),
      icon: 'none',
    });
    return;
  }
  navigate(`/pages/illegal-registration/illegal-registration-detail?id=${id}`);
}

export { ILLEGAL_LIST_REFRESH_KEY };
