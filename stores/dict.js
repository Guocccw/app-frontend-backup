import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { getDictsAll } from '@/api/modules/common.js';

const STORAGE_KEY = 'DICT_CACHE_V1';
const CACHE_TTL = 12 * 60 * 60 * 1000;

const normalizeItem = item => ({
  categoryKey: item?.categoryKey || '',
  key: item?.key || '',
  sort: Number.isFinite(Number(item?.sort)) ? Number(item.sort) : 0,
  value: item?.value || '',
  text: item?.text || '',
  description: item?.description || '',
  internationalKey: item?.internationalKey || '',
  parentKey: item?.parentKey || '',
  raw: item,
});

const sortItems = list => [...list].sort((a, b) => {
  const sortDiff = Number(a.sort || 0) - Number(b.sort || 0);
  if (sortDiff) return sortDiff;
  return String(a.value || a.text || a.key).localeCompare(String(b.value || b.text || b.key), 'zh-Hans-CN');
});

export const useDictStore = defineStore('dict', () => {
  const items = ref([]);
  const loadedAt = ref(0);
  const loading = ref(false);
  const pending = ref(null);

  const byCategory = computed(() => {
    const map = {};
    items.value.forEach(item => {
      if (!item.categoryKey) return;
      if (!map[item.categoryKey]) map[item.categoryKey] = [];
      map[item.categoryKey].push(item);
    });
    Object.keys(map).forEach(key => {
      map[key] = sortItems(map[key]);
    });
    return map;
  });

  const byCategoryAndKey = computed(() => {
    const map = {};
    items.value.forEach(item => {
      if (item.categoryKey && item.key) map[`${item.categoryKey}:${item.key}`] = item;
    });
    return map;
  });

  const isFresh = () => Boolean(items.value.length && Date.now() - loadedAt.value < CACHE_TTL);

  const restore = () => {
    if (items.value.length) return true;
    try {
      const cached = uni.getStorageSync(STORAGE_KEY);
      const payload = typeof cached === 'string' ? JSON.parse(cached) : cached;
      if (!payload?.savedAt || !Array.isArray(payload.items)) return false;
      if (Date.now() - payload.savedAt > CACHE_TTL) return false;
      items.value = payload.items.map(normalizeItem);
      loadedAt.value = payload.savedAt;
      return true;
    } catch (error) {
      console.warn('[DictStore] 恢复字典缓存失败:', error);
      return false;
    }
  };

  const persist = () => {
    try {
      uni.setStorageSync(STORAGE_KEY, {
        savedAt: loadedAt.value,
        items: items.value,
      });
    } catch (error) {
      console.warn('[DictStore] 保存字典缓存失败:', error);
    }
  };

  const load = async ({ force = false } = {}) => {
    if (!force && isFresh()) return items.value;
    if (!force && restore()) return items.value;
    if (pending.value) return pending.value;

    loading.value = true;
    pending.value = getDictsAll()
      .then(res => {
        const rows = Array.isArray(res?.data) ? res.data : [];
        items.value = rows.map(normalizeItem);
        loadedAt.value = Date.now();
        persist();
        return items.value;
      })
      .finally(() => {
        loading.value = false;
        pending.value = null;
      });

    return pending.value;
  };

  const ensureLoaded = () => load();

  const getItems = categoryKey => byCategory.value[categoryKey] || [];

  const getOptions = categoryKey => getItems(categoryKey).map(item => ({
    label: item.value || item.text || item.key,
    value: item.key,
    parentKey: item.parentKey,
    item,
  }));

  const getLabel = (categoryKey, key, fallback = '') => (
    byCategoryAndKey.value[`${categoryKey}:${key}`]?.value ||
    byCategoryAndKey.value[`${categoryKey}:${key}`]?.text ||
    fallback ||
    key ||
    ''
  );

  const getTree = categoryKey => {
    const categoryItems = getItems(categoryKey);
    const childrenMap = {};
    categoryItems.forEach(item => {
      const parentKey = item.parentKey || '';
      if (!childrenMap[parentKey]) childrenMap[parentKey] = [];
      childrenMap[parentKey].push(item);
    });

    let roots = childrenMap[''] || [];
    if (!roots.length) {
      const childKeys = new Set(categoryItems.map(item => item.key));
      roots = categoryItems.filter(item => !item.parentKey || !childKeys.has(item.parentKey));
    }

    return sortItems(roots).map(item => ({
      ...item,
      children: sortItems(childrenMap[item.key] || []),
    }));
  };

  const clear = () => {
    items.value = [];
    loadedAt.value = 0;
    pending.value = null;
    uni.removeStorageSync(STORAGE_KEY);
  };

  return {
    items,
    loadedAt,
    loading,
    byCategory,
    load,
    ensureLoaded,
    getItems,
    getOptions,
    getLabel,
    getTree,
    clear,
  };
});
