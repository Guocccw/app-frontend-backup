import { ref } from 'vue';

export function useStatLegendToggle() {
  const hiddenKeys = ref([]);

  function isLegendHidden(key) {
    return hiddenKeys.value.includes(key);
  }

  function toggleLegend(key) {
    if (isLegendHidden(key)) {
      hiddenKeys.value = hiddenKeys.value.filter(item => item !== key);
      return;
    }
    hiddenKeys.value = [...hiddenKeys.value, key];
  }

  function filterVisibleSegments(segments) {
    return (segments || []).filter(item => !isLegendHidden(item.key));
  }

  function sumVisibleSegments(segments) {
    return filterVisibleSegments(segments).reduce(
      (sum, item) => sum + Number(item.value || 0),
      0
    );
  }

  function resetLegendToggle() {
    hiddenKeys.value = [];
  }

  return {
    hiddenKeys,
    isLegendHidden,
    toggleLegend,
    filterVisibleSegments,
    sumVisibleSegments,
    resetLegendToggle,
  };
}
