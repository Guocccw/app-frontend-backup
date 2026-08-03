
import { $t } from '@/locale';

function navigate(url) {
  uni.navigateTo({
    url,
    fail: err => {
      console.error('[隐患治理] 跳转失败:', url, err);
      showNoticeModal({
        title: err?.errMsg || $t('common.loadFailed'),
        icon: 'none',
      });
    },
  });
}

/** 列表 FAB → 新增隐患 */
export function navigateToCreateHazardGov() {
  navigate('/pages/hazard-governance/add-hazard-governance');
}

/**
 * 列表点击 / 处理：对齐归档 clickItem 分流；
 * 新建/退回进编辑页，其余子页未落地时提示。
 */
export function navigateHazardGovItem(item, activeTabKey) {
  if (!item?.id) {
    showNoticeModal({ title: $t('ehs.hgMissingId'), icon: 'none' });
    return;
  }
  if (item.status === 'ESTABLISH' || item.status === 'GOBACK') {
    navigate(
      `/pages/hazard-governance/add-hazard-governance?id=${item.id}&status=${item.status || ''}`
    );
    return;
  }
  showNoticeModal({ title: $t('ehs.hgFeaturePending'), icon: 'none' });
}
