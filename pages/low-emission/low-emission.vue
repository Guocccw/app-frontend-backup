<!-- 超低排放-菜单页 -->
<template>
    <view class="low-emission-page">
        <view class="low-emission-home">
            <view class="top-wrap flex col">
                <view class="flex between vcenter">
                    <view class="title-bar">未同步率情况</view>
                    <view class="fs-12 real-refresh-btn">实时更新</view>
                </view>

                <view class="fs-12 pl-10 pt-8 pb-8 color info">
                    当前统计周期：{{ formatDate(new Date(), 'yyyy/MM/dd') }}
                </view>
                <view class="flex-1 indicator-wrap flex col vcenter center">
                    <view class="tac fs-24 pb-10 indicator-value">
                        {{ unorgSynchRate }}
                    </view>
                    <text class="fs-13"
                        >无组织
                        <text class="color info fs-12">同步率</text>
                    </text>
                </view>
            </view>
            <scroll-view class="main-scroll" scroll-y enable-back-to-top>
                <up-grid :border="false" gap="30">
                    <up-grid-item
                        v-for="menuItem in lowEmissionRouteMap"
                        :key="menuItem.name"
                        class="pt-20 menu-item"
                    >
                        <up-image
                            v-if="menuItem.menuIcon"
                            :src="getMenuIcon(menuItem)"
                            width="36px"
                            height="36px"
                            @click="handleAppClick(menuItem)"
                        ></up-image>
                        <up-icon
                            v-else
                            :size="36"
                            name="photo"
                            @click="handleAppClick(menuItem)"
                        ></up-icon>

                        <text class="grid-text">{{ menuItem.name }}</text>
                    </up-grid-item>
                </up-grid>
            </scroll-view>
        </view>
        <up-loading-page :loading="isLoading"></up-loading-page>
    </view>
</template>
<script setup>
import { ref } from 'vue';
import { onReady } from '@dcloudio/uni-app';
import { getAlarmRecordDashboard } from '@/api/modules/lowEmission';
import { formatDate } from '@/common/utils.js';

const isLoading = ref(false);
const unorgSynchRate = ref('--');
const lowEmissionRouteMap = [
    {
        name: '环保大屏',
        url: '/pages/low-emission/overview/overview',
        menuIcon: 'epemission',
    },
    {
        name: '有组织排放',
        url: '/pages/low-emission/organized/index',
        menuIcon: 'informationdossier',
    },
    {
        name: '无组织排放',
        url: '/pages/low-emission/unorganized/index',
        menuIcon: 'interestedParty',
    },
    {
        name: '进出厂车辆统计',
        url: '/pages/low-emission/vehicle-intry-exit-stats/vehicle-intry-exit-stats',
        menuIcon: 'qaenter',
    },
    {
        name: '治理车辆作业统计',
        url: '/pages/low-emission/operation-statistics/operation-statistics',
        menuIcon: 'qaenter2',
    },
    {
        name: '视频管理',
        url: '/pages/low-emission/cameraManage/index',
        menuIcon: 'cameraManage',
    },
];
// 应用图标
function getMenuIcon(item) {
    return `/static/image/low-emission/${item.menuIcon}.png`;
}
function handleAppClick(app) {
    if (app.url) {
        // $storage.pageParams = {
        //   title: app.menuName,
        //   type: app.menuNo,
        //   children: app.children, //将下挂菜单带入
        // };
        uni.navigateTo({
            url: app.url,
        });
    } else {
        uni.$toast('正在开发中，敬请期待');
    }
}
// 查询无组织同步率
function fetchAlarmRecordDashboard() {
    getAlarmRecordDashboard({
        startTime: new Date(new Date().toLocaleDateString()).getTime(),
        endTime: new Date().getTime(),
    })
        .then(({ data }) => {
            if (data?.unorgSynchRate != null) {
                unorgSynchRate.value = `${Math.round(data.unorgSynchRate * 100)}%`;
            }
        })
        .catch(err => {
            uni.$toast(err.message);
        });
}
onReady(() => {
    fetchAlarmRecordDashboard();
});
</script>
<style lang="scss">
page {
    height: 100%;
    overflow: hidden;
}
</style>

<style lang="scss" scoped>
.low-emission-page {
    height: 100%;
    background: linear-gradient(to top, #ffffff, #4081ff);
    position: relative;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    overflow-x: hidden;
}

.low-emission-home {
    height: 100%;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-sizing: border-box;
    padding: 20rpx 20rpx 20rpx;

    .top-wrap {
        flex-shrink: 0;
        min-height: 300rpx;
        padding: 20rpx 30rpx 30rpx;
        margin: 0 0 16rpx;
        background-color: #ffffff;
        box-shadow: rgba(191, 229, 224, 0.35) 16rpx 16rpx 32rpx 0px;
        border-radius: 22rpx;
        .real-refresh-btn {
            padding: 10rpx;
            background-color: rgba(236, 245, 255, 1);
            border-radius: 8rpx;
            color: #006fff;
        }
        .indicator-wrap {
            background: rgb(236, 245, 255, 0.7);
            border-radius: 22rpx;
            .indicator-value {
                font-weight: bold;
                color: #006fff;
            }
        }
    }

    .main-scroll {
        flex: 1;
        height: 0;
        min-width: 0;
        width: 100%;
        max-width: 100%;
        box-sizing: border-box;
        background: #ffffff;
        border-radius: 22rpx;
        overflow: hidden;
        padding: 24rpx 20rpx 32rpx;
    }

    .grid-text {
        font-size: 20rpx;
        color: #909399;
        padding: 10rpx 0 20rpx 0rpx;
        /* #ifndef APP-PLUS */
        box-sizing: border-box;
        /* #endif */
    }
}
</style>

