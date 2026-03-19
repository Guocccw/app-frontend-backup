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
                    v-model="loginForm.loginName"
                />
            </view>

            <view class="input-wrap">
                <text class="title">{{ $t('login.password') }}</text>
                <input
                    class="flex1"
                    :type="isShowPassword ? 'text' : 'password'"
                    placeholder="请输入登录密码"
                    v-model="loginForm.passWord"
                />
                <view @tap="switchEye" :class="`eye ${isShowPassword ? 'open' : ''}`"></view>
            </view>
            <!-- uView Plus 按钮组件 -->
            <u-button type="primary" @click="showTestSuc">uView Plus 测试按钮</u-button>
            <!-- uView Plus 提示框组件 -->
            <u-toast ref="uToastRef" />
            <button type="primary" class="button-wrap" @tap="login">登录</button>
        </view>
    </view>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { userInfoStore } from '@/stores/user'
import { $t } from '@/locale'
const userStore = userInfoStore()
let isShowPassword = ref(false)
const loginForm = ref({
    loginName: '',
    passWord: ''
})
const switchEye = () => {
    isShowPassword.value = !isShowPassword.value
}
const uToastRef = ref(null)

const showToast = (msg, type) => {
  uToastRef.value.show({
    message: msg,
    type: type || 'default',
    duration: 2000
  })
}
const rembered = ref(true)
const ACCOUNT_KEY = 'account_key'
const PASSWORD_KEY = 'pwd_key'

const showTestSuc = () => {
  showToast('uView Plus 安装成功！', 'success')
}


const dologin = (account, force) => {
    uni.$API.login.login({
        force: force,
        accountName: account.accountName,
        password: loginForm.value.passWord,
    }).then(res => {
        console.log(res.data)
        userStore.setUserInfo(res.data)
        uni.setStorageSync('token', res.data.token)
        uni.hideLoading()
        getMenuPermissions()
        // uni.reLaunch({
        //     url: '/pages/home/home'
        // }).catch(() => {
        //     uni.reLaunch({
        //         url: '/pages/index/index'
        //     })
        // })
    }).catch((err) => {
        if (err.errors[0].errcode == "sys_errormsg_common_20013") {
            uni.hideLoading()
            uni.showModal({
                title: $t("api.message"),
                content: $t("other.login_accountLoggedIn"),
                confirmText: $t("common.confirm"),
                cancelText: $t("common.cancel"),
                success: ({ confirm }) => {
                    if (confirm) {
                        dologin(account, true);
                    }
                }
            });

        } else {
            uni.hideLoading()
            showToast(err.errors[0].errmsg, 'false')
            uni.reLaunch({
                url: '/pages/index/index'
            })
        }
    })
}

const getMenuPermissions = () => {
    uni.$API.login.getMenuPermissions().then(res => {
        // 这是APP的菜单权限，根据权限在路由跳转的时候实现鉴权
        const menuPermissions = res.data || []
        // 可以将权限存入state或本地存储，后续路由跳转时校验访问权限
        userStore.setMenuPermissions && userStore.setMenuPermissions(menuPermissions)
        uni.setStorageSync('menuPermissions', menuPermissions)
        
    })
} 

async function login() {
    // 数据检测
    if (loginForm.value.loginName == '') {
        showToast('请输入登录账号')
        return
    }
    if (loginForm.value.passWord == '') {
        showToast('请输入登录密码')
        return
    }
    if (rembered.value) {
        try {
            uni.setStorageSync(ACCOUNT_KEY, loginForm.value.loginName)
        } catch (e) {
            console.log(e)
        }
        uni.setStorageSync(ACCOUNT_KEY, loginForm.value.loginName)
        uni.setStorageSync(PASSWORD_KEY, loginForm.value.passWord)
    } else {
        uni.removeStorageSync(ACCOUNT_KEY)
        uni.removeStorageSync(PASSWORD_KEY)
    }
    uni.showLoading({
        mask: true,
        title: '加载中'
    })
    uni.$API.login
        .preLogin(loginForm.value)
        .then(res => {
            console.log('data',res)
            const data = res.data
            if (data.children && data.children.length == 1) {
                dologin({
                    uuid: data.children[0].uuid,
                    accountName: data.children[0].accountName,
                });
            } else {
                // 多租户登录
                // _this.accounts = data.children;
                // _this.showOrgs = true;
                // _this.doing = false;
            }
        })
        .catch(err => {
            showToast(err.message, 'false')
            uni.hideLoading()
        })
}
onMounted(() => {
    const token = uni.getStorageSync('token')
    // 自动填入账号密码
    const account = uni.getStorageSync(ACCOUNT_KEY)
    const pwd = uni.getStorageSync(PASSWORD_KEY)
    loginForm.value = { loginName: account, passWord: pwd }

    // 使用菜单权限接口判断token有效性
    if (token) {
        uni.$API.login
            .getMenuPermissions()
            .then(res => {
                // token有效，直接跳转主页
                uni.reLaunch({
                    url: '/pages/home/home'
                })
            })
            .catch(() => {
                // token失效，清楚相关信息
                userStore.setUserInfo({})
                uni.removeStorageSync('token')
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
