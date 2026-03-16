<style lang="scss">
	@import "@/uni_modules/uview-plus/index.scss";
</style>
<script>
import silenceUpdate from '@/uni_modules/rt-uni-update/js_sdk/silence-update.js' //引入静默更新
import { needAuth, hasToken } from '@/router/permission'

export default {
    onLaunch: function () {
        // 如需升级请参考demo
    },
    onShow: function () {
        // 路由鉴权：若当前页需要登录且无 token，则重定向到登录页
        const pages = getCurrentPages()
        if (pages.length) {
            const cur = pages[pages.length - 1]
            const path = cur.route ? `/${cur.route}` : ''
            if (path && needAuth(path) && !hasToken()) {
                uni.reLaunch({ url: '/pages/index/index' })
                // return
            }
        }

        //#ifdef APP-PLUS
        console.log('APP-plus')
        // 获取本地应用资源版本号
        plus.runtime.getProperty(plus.runtime.appid, inf => {
            //获取服务器的版本号
            console.log('inf.versionCode', inf.versionCode)
            uni.$API.common
                .newest({
                    editionType: '__UNI__D1B4CC7',
                    versionType: uni.getSystemInfoSync().platform, //android或者ios
                    editionNumber: inf.versionCode // 打包时manifest设置的版本号
                })
                .then(response => {
                    console.log('版本相关：', response)
                    const res = response.data
                    //判断后台返回版本号是否大于当前应用版本号 && 是否发行 （上架应用市场时一定不能弹出更新提示）
                    if (Number(res.editionNumber) > Number(inf.versionCode) && res.editionIssue) {
                        //如果是wgt升级，并且是静默更新 （注意！！！ 如果是手动检查新版本，就不用判断静默更新，请直接跳转更新页，不然点击检查新版本后会没反应）
                        if (res.packageType && res.editionSilence) {
                            //调用静默更新方法 传入下载地址
                            silenceUpdate(res.editionUrl)
                        } else {
                            //跳转更新页面 （注意！！！如果pages.json第一页的代码里有一打开就跳转其他页面的操作，下面这行代码最好写在setTimeout里面设置延时3到5秒再执行）
                            setTimeout(() => {
                              console.log('update.')
                                uni.navigateTo({
                                    url:
                                        '/uni_modules/rt-uni-update/components/rt-uni-update/rt-uni-update?obj=' +
                                        JSON.stringify({
                                            describe: res.description,
                                            edition_url: res.editionUrl,
                                            edition_force: res.editionForce,
                                            package_type: res.packageType,
                                            edition_issue: res.editionIssue,
                                            edition_number: res.editionNumber,
                                            edition_name: res.editionName,
                                            edition_silence: res.editionSilence
                                        })
                                })
                            }, 5000)
                        }
                    } else {
                        // 如果是手动检查新版本 需开启以下注释
                        /* uni.showModal({
									title: '提示',
									content: '已是最新版本',
									showCancel: false
								}) */
                    }
                })
                .catch(err => {
                    console.log('errr', err)
                    console.log(err)
                })
        })
        //#endif
    },
    onHide: function () {
        console.log('App Hide')
    }
}
</script>
<style>
@import url('./static/iconfont/iconfont.css');
::v-deep .uni-page-head__title {
    font-size: 18px !important;
    font-weight: 500;
    color: #000;
}
</style>

