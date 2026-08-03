
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { useDictStore } from '@/stores/dict.js';
import { DEFAULTING_PARTY_DICT } from '../utils/illegal-registration-list-constants.js';
import { mapIllegalDetailView } from '../utils/illegal-registration-detail-format.js';

/** 违章详情：拉取 get 接口并映射展示字段（对齐归档 breakruledetail） */
export function useIllegalRegistrationDetail() {
  const { t } = useI18n();
  const dictStore = useDictStore();

  const recordId = ref('');
  const loading = ref(false);
  const loadError = ref(false);
  const detail = ref(null);

  const getPartyLabel = value =>
    dictStore.getLabel(DEFAULTING_PARTY_DICT, value, '') ||
    (value === 'Inside'
      ? t('ehs.illegalPartyInside')
      : value === 'relatedParties'
        ? t('ehs.illegalPartyRelated')
        : value || '');

  const fetchDetail = async id => {
    if (!id) {
      loadError.value = true;
      detail.value = null;
      showNoticeModal({ title: t('ehs.illegalDetailMissingId'), icon: 'none' });
      return;
    }

    loading.value = true;
    loadError.value = false;
    try {
      await dictStore.ensureLoaded().catch(() => {});
      const res = await API.illegalRegistration.getIllegalRegistration(id);
      const data = res?.data;
      if (!data) {
        loadError.value = true;
        detail.value = null;
        showNoticeModal({ title: t('ehs.illegalDetailLoadFailed'), icon: 'none' });
        return;
      }
      detail.value = mapIllegalDetailView(data, getPartyLabel);
    } catch (error) {
      console.error('[违章详情] 加载失败:', error);
      loadError.value = true;
      detail.value = null;
      showNoticeModal({ title: t('ehs.illegalDetailLoadFailed'), icon: 'none' });
    } finally {
      loading.value = false;
    }
  };

  const initIllegalDetailPage = options => {
    const id = options?.id || '';
    recordId.value = id;
    fetchDetail(id);
  };

  const onPreviewImage = index => {
    const urls = detail.value?.imageUrls || [];
    if (!urls.length) return;
    uni.previewImage({
      urls,
      current: urls[index] || urls[0],
    });
  };

  return {
    recordId,
    loading,
    loadError,
    detail,
    initIllegalDetailPage,
    onPreviewImage,
  };
}
