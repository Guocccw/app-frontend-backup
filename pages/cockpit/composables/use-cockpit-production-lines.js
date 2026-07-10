import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  DEFAULT_PRODUCTION_LINE_ID,
  PRODUCTION_LINE_OPTIONS,
} from '../utils/cockpit-production-line-mock.js';

/** 产线选择：列表与当前选中态，文案走 $t(nameKey) 以支持语言切换 */
export function useCockpitProductionLines() {
  const { t } = useI18n();
  const activeProductionLineId = ref(DEFAULT_PRODUCTION_LINE_ID);
  const lineOptions = ref([]);

  const productionLineList = computed(() => lineOptions.value);

  const activeProductionLineLabel = computed(() => {
    const target = lineOptions.value.find(
      item => item.id === activeProductionLineId.value
    );
    if (target?.nameKey) {
      return t(target.nameKey);
    }
    if (target?.name) {
      return target.name;
    }
    return t('cockpit.productionLine1');
  });

  /** 进入驾驶舱页时拉取产线列表（当前 mock，后续对接接口） */
  async function loadProductionLineList() {
    // const res = await API.cockpit.getProductionLineList();
    lineOptions.value = PRODUCTION_LINE_OPTIONS.map(item => ({
      id: item.id,
      nameKey: item.nameKey,
    }));
    if (
      lineOptions.value.length &&
      !lineOptions.value.some(item => item.id === activeProductionLineId.value)
    ) {
      activeProductionLineId.value = lineOptions.value[0].id;
    }
  }

  const setProductionLine = item => {
    if (!item?.id) {
      return;
    }
    activeProductionLineId.value = item.id;
  };

  return {
    activeProductionLineId,
    productionLineList,
    activeProductionLineLabel,
    loadProductionLineList,
    setProductionLine,
  };
}
