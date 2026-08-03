
import { ref, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { useDictStore } from '@/stores/dict.js';
import {
  HAZARD_GOV_DEFAULT_TAB_KEY,
  HAZARD_GOV_LIST_REFRESH_KEY,
  HAZARD_GOV_PAGE_SIZE,
  HAZARD_GOV_TABS,
  HAZARD_LEVEL_DICT,
  HAZARD_STATUS_DICT,
} from '../utils/hazard-governance-list-constants.js';
import {
  formatTabBadge,
  normalizeHazardGovItem,
  parseHazardGovRows,
} from '../utils/hazard-governance-list-format.js';
import {
  buildHazardGovCountParams,
  buildHazardGovListParams,
} from '../utils/hazard-governance-list-query.js';
import {
  navigateHazardGovItem,
  navigateToCreateHazardGov,
} from '../utils/hazard-governance-list-nav.js';

/** 隐患治理列表：Tab + 搜索 + z-paging（对齐归档 hidangermain） */
export function useHazardGovernanceList(orgId) {
  const { t } = useI18n();
  const dictStore = useDictStore();

  const searchKeyword = ref('');
  const activeTabKey = ref(HAZARD_GOV_DEFAULT_TAB_KEY);
  const tabs = ref(
    HAZARD_GOV_TABS.map(tab => ({
      ...tab,
      label: t(tab.labelKey),
      badge: '',
    }))
  );

  const recordList = ref([]);
  const listReady = ref(false);
  const pagingKey = ref(0);
  const pagingRef = ref(null);
  const pageSize = HAZARD_GOV_PAGE_SIZE;
  let searchTimer = null;

  const getDictLabel = (category, key) =>
    dictStore.getLabel(category, key, '') || key || '';

  const getActiveTab = () =>
    tabs.value.find(tab => tab.key === activeTabKey.value) || tabs.value[0];

  const getQueryContext = () => ({
    orgId: orgId.value,
    processTodo: getActiveTab()?.processTodo,
    searchKeyword: searchKeyword.value,
  });

  const getPagingInstance = () => {
    const paging = pagingRef.value;
    return paging && typeof paging.reload === 'function' ? paging : null;
  };

  const reloadPaging = () => {
    nextTick(() => {
      const paging = getPagingInstance();
      if (paging) {
        paging.reload().catch(() => {});
        return;
      }
      pagingKey.value += 1;
    });
  };

  const completePaging = rows => {
    const paging = pagingRef.value;
    if (!paging || typeof paging.complete !== 'function') return;
    paging.complete(rows);
  };

  const fetchCountStateNum = async () => {
    if (!orgId.value) return;
    try {
      const params = buildHazardGovCountParams(getQueryContext());
      const res = await API.hazardGovernance.countDangerStateNum(params);
      if (res?.status === 'success' && res.data) {
        tabs.value.forEach(tab => {
          if (!tab.countKey) {
            tab.badge = '';
            return;
          }
          tab.badge = formatTabBadge(res.data[tab.countKey]);
        });
      }
    } catch (error) {
      console.error('[隐患治理] 统计数量失败:', error);
    }
  };

  const queryList = async (pageNo, pageSizeParam) => {
    if (!orgId.value) {
      completePaging([]);
      return;
    }
    if (pageNo === 1) {
      fetchCountStateNum();
    }
    try {
      const params = buildHazardGovListParams(
        getQueryContext(),
        pageNo - 1
      );
      const res = await API.hazardGovernance.getDangerManages({
        ...params,
        page: {
          ...params.page,
          size: pageSizeParam || pageSize,
        },
      });
      const rawList = parseHazardGovRows(res);
      const list = rawList.map(item =>
        normalizeHazardGovItem(item, getDictLabel)
      );
      completePaging(list);
    } catch (error) {
      console.error('[隐患治理] 列表加载失败:', error);
      showNoticeModal({ title: t('ehs.hgLoadFailed'), icon: 'none' });
      const paging = pagingRef.value;
      if (paging && typeof paging.complete === 'function') {
        paging.complete(false);
      }
    }
  };

  const onTabChange = tab => {
    if (!tab || tab.key === activeTabKey.value) return;
    activeTabKey.value = tab.key;
    reloadPaging();
  };

  const onSearchConfirm = () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    reloadPaging();
  };

  const onSearchInput = value => {
    searchKeyword.value = value;
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      searchTimer = null;
      reloadPaging();
    }, 400);
  };

  const onCardClick = item => {
    navigateHazardGovItem(item, activeTabKey.value);
  };

  const onProcessTap = item => {
    navigateHazardGovItem(item, activeTabKey.value);
  };

  const onCreateTap = () => {
    navigateToCreateHazardGov();
  };

  const initHazardGovListPage = async () => {
    try {
      await dictStore.ensureLoaded();
      // 刷新 Tab 文案（字典加载后仍用 i18n）
      tabs.value = HAZARD_GOV_TABS.map(tab => ({
        ...tab,
        label: t(tab.labelKey),
        badge: tabs.value.find(x => x.key === tab.key)?.badge || '',
      }));
      // 预热等级/状态字典引用，避免首屏空白
      dictStore.getItems(HAZARD_LEVEL_DICT);
      dictStore.getItems(HAZARD_STATUS_DICT);
    } catch (error) {
      console.warn('[隐患治理] 字典加载失败:', error);
    }
    listReady.value = true;
  };

  const refreshHazardGovListIfNeeded = () => {
    const needRefresh = uni.getStorageSync(HAZARD_GOV_LIST_REFRESH_KEY);
    if (!needRefresh) return;
    uni.removeStorageSync(HAZARD_GOV_LIST_REFRESH_KEY);
    fetchCountStateNum();
    reloadPaging();
  };

  return {
    searchKeyword,
    activeTabKey,
    tabs,
    recordList,
    listReady,
    pagingKey,
    pagingRef,
    pageSize,
    queryList,
    onTabChange,
    onSearchConfirm,
    onSearchInput,
    onCardClick,
    onProcessTap,
    onCreateTap,
    initHazardGovListPage,
    refreshHazardGovListIfNeeded,
  };
}
