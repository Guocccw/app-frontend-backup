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

  const productionLineList = computed(() =>
    PRODUCTION_LINE_OPTIONS.map(item => ({
      id: item.id,
      nameKey: item.nameKey,
    }))
  );

  const activeProductionLineLabel = computed(() => {
    const target = PRODUCTION_LINE_OPTIONS.find(
      item => item.id === activeProductionLineId.value
    );
    return t(target?.nameKey || 'cockpit.productionLine1');
  });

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
    setProductionLine,
  };
}
