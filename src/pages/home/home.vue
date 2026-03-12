<template>
    <view class="main-box">
        <!--   用户信息   -->
        <view class="user-info">
            <view class="info-left">
                <view class="user-text">
                    <view class="hello">你好,{{ userStore.userInfo?.name }}</view>
                    <view class="name" @click="changeOrg">
                        {{ userInfo?.orgUnit?.name }}
                    
                    </view>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { userInfoStore } from '@/stores/user'
import { onShow } from '@dcloudio/uni-app'

const userStore = userInfoStore()
const userInfo = computed(() => {
    return userStore.userInfo
})
const userOrgs = computed(() => {
    return userStore.userInfo.orgUnits || []
})
const total = ref({ applicationNum: 0, todoTaskNum: 0, disposedTasksNum: 0 })

const orgListRef = ref(null)
const changeOrg = () => {
    if (userOrgs.value.length > 1) {
        orgListRef.value.open()
    }
}

const notice = ref(null)

onShow(() => {
    console.log('come in home')
})
const tracker = () => {
    userStore.enterPage({
        resourceId: 'home',
        resourceName: '首页',
        rootResourceId: 'home',
        rootResourceName: '首页'
    })
}

const getTotalNum = () => {
    uni.$API.common.getTaskNum({ empId: userStore.userInfo.id }).then(res => {
        total.value = res
    })
}

const handleClose = () => {
    const today = new Date().toISOString().split('T')[0]
    uni.setStorageSync('notice_' + userStore.userInfo.mobile, today)
}

onMounted(() => {
    // 获取用户信息，并存store
    uni.$API.login
        .getUserInfo()
        .then(user => {
            userStore.getCurrentOrg(user)
            const noticeKey = 'notice_' + user.mobile
            const storedDate = uni.getStorageSync(noticeKey)
            const today = new Date().toISOString().split('T')[0]

            if (new Date() <= new Date('2026-02-28T23:59:59')) {
                // if (!storedDate || storedDate !== today) {
                notice.value.open()
                // }
            }
        })
        .catch(() => {
            uni.reLaunch({
                url: '/pages/index/index'
            })
        })
})
</script>
<style lang="scss" scoped>
@import '@style/variables.scss';
body {
    background-color: #f6f7fb;
}
.main-box {
    position: relative;
    background-color: #f6f7fb;
    padding-top: 66rpx;
    overflow: auto;
    color: #666666;
    font-size: 26rpx;
}

.main-box::-webkit-scrollbar {
    display: none;
    /* 隐藏滚动条 */
}

.user-info {
    padding: 32rpx;
    position: relative;
    z-index: 1;
    box-sizing: border-box;
    width: 100%;
    display: flex;
    justify-content: space-between;

    .info-left {
        display: flex;
        flex-grow: 1;

        .user-image {
            width: 90rpx;
            min-width: 90rpx;
            max-width: 90rpx;
            height: 90rpx;
        }

        .user-text {
            flex-grow: 1;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            color: #333;
            padding-left: 20rpx;
            padding-top: 6rpx;
            padding-bottom: 6rpx;

            .hello {
                font-size: 28rpx;
                font-weight: 500;
            }

            .name {
                font-size: 20rpx;
                font-weight: 400;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                display: flex;
                align-items: center;
                .down-icon {
                    width: 20px;
                    height: 20px;
                }
            }
        }
    }
}

</style>
