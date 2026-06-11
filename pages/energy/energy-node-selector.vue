<template>
  <app-page-shell
    :title="$t('energy.energyEnergyElectricityAnalysis.bedee8')"
    page-class="app-energy-page node-selector-page"
    header-class="app-energy-page__header node-selector-page__header"
    nav-tint-color="#2F2F2F"
    nav-title-align="left"
    @back="goBack"
  >
    <view class="breadcrumb">
      <text class="crumb" :class="{ active: pickerPath.length === 0 }" @tap="resetPicker">{{ $t('energy.energyEnergyElectricityAnalysis.6354ca') }}</text>
      <text v-for="(node, index) in pickerPath" :key="node.id" class="crumb" @tap="backToLevel(index)">
        / {{ node.name }}
      </text>
    </view>

    <view v-if="currentNode" class="current-card">
      <view class="current-main">
        <text class="current-title">{{ currentNode.name }}</text>
        <text class="current-subtitle">{{ $t('energy.currentLevel', { type: currentNode.type || 'ORG' }) }}</text>
      </view>
      <view class="select-btn" @tap="selectNode(currentNode)">{{ $t('energy.energyEnergyNodeSelector.3583cc') }}</view>
    </view>

    <scroll-view scroll-y class="selector-list">
      <view v-if="loading" class="empty-state">{{ $t('energy.energyEnergyCompareDetail.b5d12f') }}</view>
      <view v-else-if="!currentChildren.length" class="empty-state">{{ $t('energy.energyEnergyElectricityAnalysis.65fee0') }}</view>

      <view v-for="node in currentChildren" :key="node.id" class="selector-row">
        <view class="selector-main" @tap="enterNode(node)">
          <text class="selector-title">{{ node.name }}</text>
          <text class="selector-subtitle">{{ node.children?.length ? $t('energy.enterNextLevel') : $t('energy.noChildNode') }}</text>
        </view>
        <view class="row-actions">
          <view class="select-btn small" @tap.stop="selectNode(node)">{{ $t('energy.energyEnergyElectricityAnalysis.7c352c') }}</view>
          <uni-icons v-if="node.children?.length" type="right" size="18" color="#98a2b3" @tap="enterNode(node)" />
        </view>
      </view>
    </scroll-view>
  </app-page-shell>
</template>

<script setup>
import { useI18n } from 'vue-i18n';

import { computed, ref } from 'vue'
import AppPageShell from '@/components/app-page-shell/app-page-shell.vue'
const { t } = useI18n();
const SELECTION_KEY = 'energyNodeSelection'

const orgId = ref('')
const orgName = ref('')
const currentNodeId = ref('')
const source = ref('')
const loading = ref(false)
const treeRoot = ref(null)
const pickerPath = ref([])

const goBack = () => {
  uni.navigateBack()
}

const currentNode = computed(() => {
  if (!treeRoot.value) return null
  if (!pickerPath.value.length) return treeRoot.value
  return pickerPath.value[pickerPath.value.length - 1]
})

const currentChildren = computed(() => currentNode.value?.children || [])

const normalizeNodeType = value => {
  const text = String(value || '').trim().toUpperCase()
  return ['ORG', 'AREA', 'EQT'].includes(text) ? text : ''
}

const normalizeTree = node => {
  if (!node) return null
  const type = normalizeNodeType(node.type || node.nodeType || node.data?.type || node.data?.nodeType)
  return {
    id: String(node.id ?? node.data?.id ?? ''),
    name: node.name || node.data?.name || orgName.value || t('energy.energyEnergyNodeSelector.0763f1'),
    type: type || (node.root ? 'ORG' : 'AREA'),
    data: node.data || {},
    root: Boolean(node.root),
    children: Array.isArray(node.children) ? node.children.map(normalizeTree).filter(Boolean) : []
  }
}

const findNodePath = (node, targetId, path = []) => {
  if (!node || !targetId) return []
  const nextPath = node.root ? path : [...path, node]
  if (String(node.id) === String(targetId)) return nextPath
  for (const child of node.children || []) {
    const match = findNodePath(child, targetId, nextPath)
    if (match.length) return match
  }
  return []
}

const loadTree = async () => {
  if (!orgId.value) {
    uni.showToast({ title: t('energy.energyEnergyElectricityAnalysis.f3e15d'), icon: 'none' })
    return
  }
  loading.value = true
  try {
    const res = source.value === 'equipment'
      ? await uni.$API.deviceCard.getAreaAndEquipmentTree(orgId.value)
      : await uni.$API.shiftHandover.getShiftTree(orgId.value)
    const root = normalizeTree(res?.data)
    treeRoot.value = root || {
      id: String(orgId.value),
      name: orgName.value || t('energy.energyEnergyNodeSelector.0763f1'),
      type: 'ORG',
      root: true,
      data: {},
      children: []
    }
    if (!treeRoot.value.id) {
      treeRoot.value.id = String(orgId.value)
    }
    if (!treeRoot.value.name) {
      treeRoot.value.name = orgName.value || t('energy.energyEnergyNodeSelector.0763f1')
    }
    const path = findNodePath(treeRoot.value, currentNodeId.value)
    pickerPath.value = path
  } catch (error) {
    console.error('[能源节点选择] 加载树失败:', error)
    treeRoot.value = {
      id: String(orgId.value),
      name: orgName.value || t('energy.energyEnergyNodeSelector.0763f1'),
      type: 'ORG',
      root: true,
      data: {},
      children: []
    }
    uni.showToast({ title: t('energy.energyEnergyNodeSelector.b6c8ac'), icon: 'none' })
  } finally {
    loading.value = false
  }
}

const resetPicker = () => {
  pickerPath.value = []
}

const backToLevel = index => {
  pickerPath.value = pickerPath.value.slice(0, index + 1)
}

const enterNode = node => {
  if (node.children && node.children.length) {
    pickerPath.value = [...pickerPath.value, node]
  }
}

const selectNode = node => {
  if (!node?.id) return
  uni.setStorageSync(SELECTION_KEY, {
    id: node.id,
    name: node.name,
    type: normalizeNodeType(node.type) || (node.root ? 'ORG' : 'AREA'),
    path: node.root ? [node.name] : [...pickerPath.value.map(item => item.name), node.name],
    time: Date.now()
  })
  uni.navigateBack()
}

onLoad(async options => {
  source.value = options?.source || ''
  orgId.value = options?.orgId || ''
  orgName.value = decodeURIComponent(options?.orgName || '')
  currentNodeId.value = options?.currentNodeId || ''
  await loadTree()
})
</script>

<style scoped lang="scss">
:deep(.node-selector-page) {
  padding-bottom: 40rpx;
  color: #222222;
}

:deep(.node-selector-page__header) {
  padding-bottom: 80rpx;
}

.breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8rpx;
  position: relative;
  z-index: 2;
  margin: -50rpx 22rpx 0;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  color: #667085;
  font-size: 24rpx;
  box-sizing: border-box;
}

.crumb.active {
  color: #1778fd;
}

.current-card {
  margin: 20rpx 22rpx 0;
  padding: 24rpx;
  border-radius: 16rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}

.current-main,
.selector-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.current-title,
.selector-title {
  font-size: 28rpx;
  line-height: 40rpx;
  color: #222222;
  font-weight: 600;
}

.current-subtitle,
.selector-subtitle {
  font-size: 24rpx;
  line-height: 34rpx;
  color: #8a94a6;
}

.select-btn {
  flex: none;
  min-width: 132rpx;
  height: 56rpx;
  padding: 0 18rpx;
  border-radius: 28rpx;
  background: #1778fd;
  color: #ffffff;
  font-size: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
}

.select-btn.small {
  min-width: 88rpx;
  height: 48rpx;
  border-radius: 24rpx;
  background: #e8f3ff;
  color: #1778fd;
}

.selector-list {
  height: calc(100vh - 300rpx);
  margin-top: 20rpx;
  padding: 0 22rpx 32rpx;
  box-sizing: border-box;
}

.selector-row {
  min-height: 104rpx;
  padding: 22rpx 24rpx;
  margin-bottom: 16rpx;
  border-radius: 16rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  box-sizing: border-box;
}

.selector-main {
  flex: 1;
}

.row-actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.empty-state {
  padding: 120rpx 24rpx;
  text-align: center;
  color: #98a2b3;
  font-size: 28rpx;
}
</style>
