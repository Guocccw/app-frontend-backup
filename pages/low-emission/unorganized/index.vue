<script setup>
import { ref } from 'vue'

const workshopTabList = [{ name: '一车间' }, { name: '二车间' }, { name: '三车间' }]
const categoryTabList = [
    { name: '全部' },
    { name: '物料输送间' },
    { name: '物料存储' },
    { name: '生产工艺' },
    { name: '其他' }
]

const activeWorkshop = ref(0)
const activeCategory = ref(0)
const activeBottomTab = ref('home')

const sections = [
    {
        id: 'section-1',
        title: '2#、3#皮带下料点（至石灰石堆料机）',
        rows: [
            {
                type: 'nodes',
                nodes: [
                    { id: 's1-n1', name: '22.02 3#皮带机', value: '0.03', active: true },
                    { id: 's1-n2', name: '22.01 2#皮带机', value: '0', active: false }
                ]
            },
            { type: 'connector' },
            {
                type: 'nodes',
                center: true,
                nodes: [{ id: 's1-n3', name: '02.01A除尘室', value: '14.33', active: true }]
            }
        ]
    },
    {
        id: 'section-2',
        title: '总料库',
        rows: [
            { type: 'connector' },
            {
                type: 'nodes',
                nodes: [
                    { id: 's2-n1', name: 'HBSL01石再站顶除尘室', value: '0', active: false },
                    { id: 's2-n2', name: 'HBSL02飞灰库除尘器', value: '0', active: true },
                    { id: 's2-n3', name: '35.03石灰石矿收尘', value: '0', active: false }
                ]
            }
        ]
    },
    {
        id: 'section-3',
        title: '11.02皮带下料点（至原料库）',
        rows: [
            {
                type: 'nodes',
                nodes: [
                    { id: 's3-n1', name: '11.02 1#皮带机', value: '0', active: false },
                    { id: 's3-n2', name: '11.03 2#皮带机', value: '0', active: false },
                    { id: 's3-n3', name: '35.68A烘干机', value: '0', active: false }
                ]
            },
            { type: 'connector' }
        ]
    }
]

const resolveTabIndex = (payload, index) => {
    if (typeof index === 'number') return index
    if (typeof payload === 'number') return payload
    if (payload && typeof payload.index === 'number') return payload.index
    return 0
}

const handleWorkshopChange = (payload, index) => {
    activeWorkshop.value = resolveTabIndex(payload, index)
}

const handleCategoryChange = (payload, index) => {
    activeCategory.value = resolveTabIndex(payload, index)
}

const handleScan = () => {
    uni.showToast({
        title: '扫一扫',
        icon: 'none'
    })
}

const handleNavbarLeft = () => {
    uni.navigateBack({
        fail: () => {}
    })
}

const handleNavbarRight = () => {
    uni.showToast({
        title: '菜单',
        icon: 'none'
    })
}

const handleTabbarChange = (name) => {
    if (name === 'scan') {
        handleScan()
        return
    }
    activeBottomTab.value = name
}
</script>

<template>
    <view class="unorganized-page">
        <u-navbar
            class="page-navbar"
            title="无组织排放图示"
            left-icon="arrow-left"
            right-icon="list"
            title-color="#ffffff"
            left-icon-color="#ffffff"
            bg-color="#0d55d8"
            :auto-back="false"
            :fixed="false"
            :border="true"
            :safe-area-inset-top="true"
            @left-click="handleNavbarLeft"
            @right-click="handleNavbarRight"
        />

        <view class="workshop-tabs">
            <u-tabs
                :list="workshopTabList"
                :current="activeWorkshop"
                :scrollable="false"
                line-color="#0f56db"
                line-width="44rpx"
                line-height="4rpx"
                :active-style="{ color: '#0f56db', fontWeight: 600, fontSize: '30rpx' }"
                :inactive-style="{ color: '#37578d', fontSize: '30rpx' }"
                item-style="height:72rpx;padding:0;"
                @change="handleWorkshopChange"
            />
        </view>

        <view class="category-tabs">
            <u-tabs
                :list="categoryTabList"
                :current="activeCategory"
                :scrollable="true"
                line-color="#0f56db"
                line-width="44rpx"
                line-height="4rpx"
                :active-style="{ color: '#0f56db', fontWeight: 600, fontSize: '28rpx' }"
                :inactive-style="{ color: '#0d3c69', fontWeight: 500, fontSize: '28rpx' }"
                item-style="height:64rpx;padding:0 24rpx;"
                @change="handleCategoryChange"
            />
        </view>

        <view class="sections-wrap">
            <u-card
                v-for="section in sections"
                :key="section.id"
                class="process-card"
                :show-head="false"
                :show-foot="false"
                :border="false"
                margin="0 0 16rpx 0"
                padding-body="0"
            >
                <template #body>
                    <view class="process-head">
                        <text class="process-title">{{ section.title }}</text>
                        <view class="trend-link-wrap">
                            <text class="trend-link-text">查看趋势</text>
                            <u-icon name="arrow-right" color="#90c860" size="20"></u-icon>
                        </view>
                    </view>

                    <view class="process-body">
                        <template v-for="(row, rowIndex) in section.rows" :key="`${section.id}-${rowIndex}`">
                            <u-row
                                v-if="row.type === 'nodes'"
                                class="node-row"
                                :justify="row.center ? 'center' : 'between'"
                                align="center"
                            >
                                <view v-for="node in row.nodes" :key="node.id" class="node-card">
                                    <text class="node-name">{{ node.name }}</text>
                                    <view class="node-metric">
                                        <u-badge
                                            :is-dot="true"
                                            :bg-color="node.active ? '#10e562' : '#ffffff'"
                                            custom-style="margin-right: 10rpx;"
                                        />
                                        <text class="metric-value" :class="{ 'metric-value-active': node.active }">
                                            {{ node.value }}
                                        </text>
                                    </view>
                                </view>
                            </u-row>
                            <view v-else class="node-connector-wrap">
                                <u-line direction="col" length="42rpx" color="rgba(33, 177, 219, 0.85)"></u-line>
                            </view>
                        </template>
                    </view>
                </template>
            </u-card>
        </view>

        <u-tabbar
            class="bottom-bar"
            :value="activeBottomTab"
            active-color="#1a56de"
            inactive-color="#707787"
            background-color="#ffffff"
            :fixed="true"
            :placeholder="false"
            :safe-area-inset-bottom="true"
            :border="false"
            @change="handleTabbarChange"
        >
            <u-tabbar-item name="home" icon="home" text="首页"></u-tabbar-item>
            <u-tabbar-item name="scan" mode="midButton" icon="scan" text="扫一扫"></u-tabbar-item>
            <u-tabbar-item name="todo" icon="grid" text="待办任务" :dot="true"></u-tabbar-item>
        </u-tabbar>
    </view>
</template>

<style lang="scss" scoped>
.unorganized-page {
    min-height: 100vh;
    background: #0b4d63;
    padding-bottom: 180rpx;
    box-sizing: border-box;
}

.page-navbar {
    :deep(.u-navbar__content) {
        height: 74rpx !important;
        border-bottom: 1rpx solid rgba(255, 255, 255, 0.35);
    }

    :deep(.u-navbar__content__left),
    :deep(.u-navbar__content__right) {
        padding: 0 22rpx;
    }

    :deep(.u-navbar__content__title) {
        font-size: 38rpx;
        font-weight: 600;
        letter-spacing: 1rpx;
    }
}

.workshop-tabs {
    background: #ffffff;
    height: 72rpx;
    display: flex;
    align-items: center;
}

.workshop-tabs :deep(.u-tabs) {
    width: 100%;
}

.workshop-tabs :deep(.u-tabs__wrapper__nav) {
    height: 72rpx;
    align-items: center;
}

.workshop-tabs :deep(.u-tabs__wrapper__nav__line) {
    bottom: 10rpx;
    border-radius: 4rpx;
}

.category-tabs {
    background: #ffffff;
    border-bottom: 1rpx solid rgba(11, 74, 96, 0.2);
}

.category-tabs :deep(.u-tabs__wrapper__nav) {
    height: 64rpx;
    align-items: center;
}

.category-tabs :deep(.u-tabs__wrapper__nav__line) {
    bottom: 8rpx;
    border-radius: 4rpx;
}

.sections-wrap {
    padding: 14rpx 12rpx 0;
}

.process-card {
    :deep(.u-card) {
        border: 1rpx solid #149ac2;
        border-radius: 6rpx;
        background: #0d4a60;
        box-shadow: none !important;
    }
}

.process-head {
    height: 64rpx;
    padding: 0 16rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.process-title {
    color: #19d74d;
    font-size: 26rpx;
    font-weight: 600;
}

.trend-link-wrap {
    display: flex;
    align-items: center;
}

.trend-link-text {
    color: #90c860;
    font-size: 22rpx;
    margin-right: 4rpx;
}

.process-body {
    padding: 16rpx 14rpx 20rpx;
    border-top: 1rpx solid rgba(20, 154, 194, 0.35);
}

.node-row {
    width: 100%;
}

.node-card {
    width: 206rpx;
    min-height: 106rpx;
    border: 1rpx solid #239ab7;
    border-radius: 8rpx;
    background: linear-gradient(180deg, #1b6881 0%, #145a72 100%);
    box-shadow: inset 0 0 10rpx rgba(20, 164, 206, 0.35);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    padding: 8rpx;
}

.node-name {
    color: #ddf2ff;
    font-size: 20rpx;
    text-align: center;
    line-height: 1.35;
}

.node-metric {
    margin-top: 8rpx;
    display: flex;
    align-items: center;
}

.metric-value {
    color: #ffffff;
    font-size: 34rpx;
    font-weight: 500;
    line-height: 1;
}

.metric-value-active {
    color: #18e75d;
}

.node-connector-wrap {
    width: 100%;
    display: flex;
    justify-content: center;
    margin: 10rpx auto;
}

.bottom-bar {
    :deep(.u-tabbar__content) {
        box-shadow: 0 -6rpx 20rpx rgba(0, 0, 0, 0.12);
    }

    :deep(.u-tabbar-item__text) {
        font-size: 22rpx;
        margin-top: 8rpx;
    }
}
</style>
