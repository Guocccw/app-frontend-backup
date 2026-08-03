
import { ref, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { useDictStore } from '@/stores/dict.js';
import {
  DEFAULTING_PARTY_DICT,
  ILLEGAL_REGISTRATION_PAGE_SIZE,
} from '../utils/illegal-registration-list-constants.js';
import {
  normalizeIllegalItem,
  parseIllegalRows,
} from '../utils/illegal-registration-list-format.js';
import { buildIllegalListParams } from '../utils/illegal-registration-list-query.js';
import {
  navigateToCreateIllegal,
  navigateToIllegalDetail,
  ILLEGAL_LIST_REFRESH_KEY,
} from '../utils/illegal-registration-list-nav.js';

/** 违章登记列表：搜索 + z-paging 分页（对齐归档 breakrulemain） */
export function useIllegalRegistrationList(orgId) {
  const { t } = useI18n();
  const dictStore = useDictStore();

  const searchKeyword = ref('');
  const recordList = ref([]);
  const listReady = ref(false);
  const pagingKey = ref(0);
  const pagingRef = ref(null);
  const pageSize = ILLEGAL_REGISTRATION_PAGE_SIZE;
  let searchTimer = null;

  const getPartyLabel = value =>
    dictStore.getLabel(DEFAULTING_PARTY_DICT, value, '') ||
    (value === 'Inside'
      ? t('ehs.illegalPartyInside')
      : value === 'relatedParties'
        ? t('ehs.illegalPartyRelated')
        : value || '');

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

  const queryList = async (pageNo, pageSizeParam) => {
    if (!orgId.value) {
      completePaging([]);
      return;
    }

    try {
      const params = buildIllegalListParams(
        {
          orgId: orgId.value,
          searchKeyword: searchKeyword.value,
        },
        pageNo - 1
      );
      const res = await API.illegalRegistration.searchIllegalRegistrations({
        ...params,
        page: {
          ...params.page,
          size: pageSizeParam || pageSize,
        },
      });
      const rawList = parseIllegalRows(res);
      const list = rawList.map(item =>
        normalizeIllegalItem(item, getPartyLabel)
      );
      completePaging(list);
    } catch (error) {
      console.error('[违章登记] 列表加载失败:', error);
      showNoticeModal({ title: t('ehs.illegalLoadFailed'), icon: 'none' });
      const paging = pagingRef.value;
      if (paging && typeof paging.complete === 'function') {
        paging.complete(false);
      }
    }
  };

  const onSearchConfirm = () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
      searchTimer = null;
    }
    reloadPaging();
  };

  /** 输入防抖：贴近设计稿「边输边搜」体验，避免每键击打接口 */
  const onSearchInput = value => {
    searchKeyword.value = value;
    if (searchTimer) {
      clearTimeout(searchTimer);
    }
    searchTimer = setTimeout(() => {
      searchTimer = null;
      reloadPaging();
    }, 400);
  };

  const onCardClick = item => {
    navigateToIllegalDetail(t, item);
  };

  const onCreateTap = () => {
    navigateToCreateIllegal();
  };

  const initIllegalListPage = async () => {
    try {
      await dictStore.ensureLoaded();
    } catch (error) {
      console.warn('[违章登记] 字典加载失败，将使用本地兜底文案:', error);
    }
    listReady.value = true;
  };

  const refreshIllegalListIfNeeded = () => {
    const needRefresh = uni.getStorageSync(ILLEGAL_LIST_REFRESH_KEY);
    if (!needRefresh) {
      return;
    }
    uni.removeStorageSync(ILLEGAL_LIST_REFRESH_KEY);
    reloadPaging();
  };

  return {
    searchKeyword,
    recordList,
    listReady,
    pagingKey,
    pagingRef,
    pageSize,
    queryList,
    onSearchConfirm,
    onSearchInput,
    onCardClick,
    onCreateTap,
    initIllegalListPage,
    refreshIllegalListIfNeeded,
  };
}
