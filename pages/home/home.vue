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
                    <u-button type="primary" @click="uni.navigateTo({ url: '/pages/low-emission/low-emission' })">超低排放</u-button>
                    <u-button type="primary" @click="logout">登出</u-button>
                </view>
            </view>
        </view>
    </view>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue'
import { userInfoStore } from '@/stores/user'

const userStore = userInfoStore()
const userInfo = computed(() => {
    return userStore.userInfo
})
const total = ref({ applicationNum: 0, todoTaskNum: 0, disposedTasksNum: 0 })

const orgListRef = ref(null)
const changeOrg = () => {
    if (userOrgs.value.length > 1) {
        orgListRef.value.open()
    }
}

const notice = ref(null)
const menus = ref([])

const tracker = () => {
    userStore.enterPage({
        resourceId: 'home',
        resourceName: '首页',
        rootResourceId: 'home',
        rootResourceName: '首页'
    })
}


const logout = async () => {
    uni.showLoading({
        mask: true,
        title: '退出中'
    })
    await uni.$API.login.logout()
    uni.hideLoading()
    uni.reLaunch({
        url: '/pages/index/index'
    })
}

const getMenuPermissions = () => {
    uni.$API.login.getMenuPermissions().then(res => {
        // 这是APP的菜单权限，根据权限在路由跳转的时候实现鉴权
        const menuPermissions = res.data || []
        // 可以将权限存入state或本地存储，后续路由跳转时校验访问权限
        userStore.setMenuPermissions && userStore.setMenuPermissions(menuPermissions)
        uni.setStorageSync('menuPermissions', menuPermissions)
        menus.value = menuPermissions
    })
}

onMounted(() => {
    getMenuPermissions()
})
</script>
<style lang="scss" scoped>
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
