<template>
    <view class="login">
        <view class="logo"></view>
        <view class="form-wrap">
            <view class="input-wrap">
                <text class="title">{{ $t('login.login') }}</text>
                <input
                    class="flex1"
                    type="text"
                    placeholder="请输入登录账号"
                    v-model="loginForm.userName"
                />
            </view>

            <view class="input-wrap">
                <text class="title">{{ $t('login.password') }}</text>
                <input
                    class="flex1"
                    :type="isShowPassword ? 'text' : 'password'"
                    placeholder="请输入登录密码"
                    v-model="loginForm.password"
                />
                <view @tap="switchEye" :class="`eye ${isShowPassword ? 'open' : ''}`"></view>
            </view>
            <!-- uView Plus 按钮组件 -->
            <u-button type="primary" @click="showToast">uView Plus 测试按钮</u-button>
            <!-- uView Plus 提示框组件 -->
            <u-toast ref="uToastRef" />
            <button type="primary" class="button-wrap" @tap="login">登录</button>
        </view>
    </view>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { userInfoStore } from '@/stores/user'
const userStore = userInfoStore()
let isShowPassword = ref(false)
const loginForm = ref({
    userName: '',
    password: ''

    // userName: '18000010014',
    // password: 'aida666888'
})
const switchEye = () => {
    isShowPassword.value = !isShowPassword.value
}
const uToastRef = ref(null)

const showToast = () => {
  uToastRef.value.show({
    title: 'uView Plus 安装成功！',
    type: 'success',
    duration: 2000
  })
}
const rembered = ref(true)
const ACCOUNT_KEY = 'account_key'
const PASSWORD_KEY = 'pwd_key'
async function login() {
    // 数据检测
    if (loginForm.value.userName == '') {
        uni.$toast('请输入登录账号')
        return
    }
    if (loginForm.value.password == '') {
        uni.$toast('请输入登录密码')
        return
    }
    if (rembered.value) {
        try {
            uni.setStorageSync(ACCOUNT_KEY, loginForm.value.userName)
        } catch (e) {
            console.log(e)
        }
        uni.setStorageSync(ACCOUNT_KEY, loginForm.value.userName)
        uni.setStorageSync(PASSWORD_KEY, loginForm.value.password)
    } else {
        uni.removeStorageSync(ACCOUNT_KEY)
        uni.removeStorageSync(PASSWORD_KEY)
    }
    uni.showLoading({
        mask: true,
        title: '加载中'
    })
    uni.$API.login
        .getLogin(loginForm.value)
        .then(data => {
            uni.setStorageSync('token', data.token)
            uni.setStorageSync('tanentId', data.currentTenant?.id)
            uni.$API.login
                .getSolutionId({
                    code: 'tsib-web'
                })
                .then(sol => {
                    uni.hideLoading()
                    uni.setStorageSync('solutionId', sol.id)
                    uni.reLaunch({
                        url: '/pages/home/home'
                    })
                })
        })
        .catch(err => {
            uni.$toast(err.message)
            uni.hideLoading()
        })
}
onMounted(() => {
    const token = uni.getStorageSync('token')
    const account = uni.getStorageSync(ACCOUNT_KEY)
    const pwd = uni.getStorageSync(PASSWORD_KEY)
    loginForm.value = { userName: account, password: pwd }

    if (token != '') {
        // 判断token是否还在有效期内
        uni.$API.login
            .getUserInfo()
            .then(user => {
                // 免登录直接跳转至home页面
                userStore.getCurrentOrg(user)
                uni.reLaunch({
                    url: '/pages/home/home'
                })
            })
            .catch(() => {
                // token 失效
                userStore.setUserInfo({})
                uni.removeStorageSync('token')
                uni.removeStorageSync('tanentId')
                uni.removeStorageSync('solutionId')
            })
    }
})
</script>
<style lang="scss" scoped>
.login {
    height: 100vh;
    padding: 0 60rpx;
    background-size: 100%;
    background-repeat: no-repeat;
}
.logo {
    background-size: 70%;
    padding-top: 400rpx;
    background-position: center bottom;
}
.form-wrap {
    padding-top: 80rpx;
}
.input-wrap {
    margin-top: 40px;
    border-bottom: 1px solid #e7e7e7;
    display: flex;
    align-items: center;
    padding-bottom: 40rpx;
    .title {
        font-size: 32rpx;
        font-weight: 600;
        color: #333333;
        font-family: 'PingFang SC', 'Courier New', Courier, monospace;
        margin-right: 100rpx;
    }
}
.button-wrap {
    margin-top: 120rpx;
    border-radius: 40rpx;
    background-color: #eb5344;

    &:active,
    &:hover {
        background-color: #eb3030;
    }
}
.sign-in-button {
    margin-top: 24rpx;
    border-radius: 40rpx;
    border: 2rpx solid #eb5344;
    background: #fff;
    color: #eb5344;

    &:active,
    &:hover {
        background-color: #ffeeee;
    }
}
.eye {
    width: 80rpx;
    height: 40rpx;
    background-size: auto 40rpx;
    background-position: center center;
    background-repeat: no-repeat;
}
.eye.open {
}
</style>
