<template>
  <view>
    <CustomGlobalModal />
  </view>
</template>

<style lang="scss">
@import "./uni_modules/uview-plus/index.scss";
</style>
<script>
// #ifdef APP-PLUS
import silenceUpdate from './uni_modules/rt-uni-update/js_sdk/silence-update.js' //引入静默更新
// #endif
// #ifdef APP-HARMONY
import {
  HARMONY_APP_GALLERY_URL,
  openHarmonyAppStore,
  ensureHarmonyNfcForeground,
  disableHarmonyNfcForeground,
} from '@/utils/harmony-api.js';
// #endif
import { needAuth, hasToken, hasServerConfig } from './router/permission'
import { useConfigStore } from '@/stores/config'
import { userInfoStore } from '@/stores/user'
import { scheduleTabBarLocaleSync } from '@/locale'
import { syncStatusBarHeightCssVar } from '@/utils/status-bar-height'
import {
  checkMessageRealtime,
  onMessageSocketAuthInvalid,
  startMessageRealtime,
} from '@/utils/realtime/message-socket.js'
import {
  ensureMessageSyncListener,
} from '@/utils/realtime/message-sync.js'
import { initializeMessageNotifications } from '@/utils/realtime/message-notification.js'
import {
  clearAuthStorage,
  handleUnauthorizedSession,
} from '@/utils/auth-session.js'
import { getAuthSessionSnapshot } from '@/utils/auth-session-context.js'
import CustomGlobalModal from './components/custom-global-modal/custom-global-modal.vue'

let __realtimeNetworkListenerRegistered = false
let __realtimeAuthListenerRegistered = false

function handleRealtimeAuthInvalid({ kind } = {}) {
  const invalidated = handleUnauthorizedSession({
    requestSession: getAuthSessionSnapshot(),
    requestUrl: `websocket:${kind || 'auth-invalid'}`,
  })
  if (invalidated) {
    userInfoStore().resetInMemoryState()
  }
}

function initializeMessageRealtime() {
  ensureMessageSyncListener()
  initializeMessageNotifications()

  if (!__realtimeAuthListenerRegistered) {
    onMessageSocketAuthInvalid(handleRealtimeAuthInvalid)
    __realtimeAuthListenerRegistered = true
  }

  if (__realtimeNetworkListenerRegistered || typeof uni.onNetworkStatusChange !== 'function') {
    return
  }

  uni.onNetworkStatusChange(({ isConnected }) => {
    if (isConnected) checkMessageRealtime()
  })
  __realtimeNetworkListenerRegistered = true
}

// #ifdef APP-PLUS
let __nfcAdapter = null
let __nfcPendingIntent = null
let __nfcIntentFiltersArray = null
let __nfcTechLists = null
let __nfcNewIntentBound = false

function __bytesToHex(bytes) {
  const HEX_CHARS = '0123456789ABCDEF'
  let out = ''
  for (const b of bytes) {
    const v = b & 0xff
    out += HEX_CHARS[(v >>> 4) & 0x0f]
    out += HEX_CHARS[v & 0x0f]
  }
  return out
}

function __ensureNfcForegroundDispatch() {
  try {
    if (!(plus.os && plus.os.name === 'Android')) return

    const main = plus.android.runtimeMainActivity()
    const NfcAdapter = plus.android.importClass('android.nfc.NfcAdapter')
    const Intent = plus.android.importClass('android.content.Intent')
    const PendingIntent = plus.android.importClass('android.app.PendingIntent')
    const IntentFilter = plus.android.importClass('android.content.IntentFilter')

    __nfcAdapter = NfcAdapter.getDefaultAdapter(main)
    if (!__nfcAdapter) return

    if (!__nfcPendingIntent) {
      const intent = new Intent(main, main.getClass())
      intent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
      __nfcPendingIntent = PendingIntent.getActivity(main, 0, intent, 0)

      const tech = new IntentFilter(NfcAdapter.ACTION_TECH_DISCOVERED)
      __nfcIntentFiltersArray = [tech]
      __nfcTechLists = [
        ['android.nfc.tech.IsoDep'],
        ['android.nfc.tech.NfcA'],
        ['android.nfc.tech.NfcB'],
        ['android.nfc.tech.NfcF'],
        ['android.nfc.tech.NfcV'],
        ['android.nfc.tech.NdefFormatable'],
        ['android.nfc.tech.MifareClassic'],
        ['android.nfc.tech.MifareUltralight']
      ]
    }

    __nfcAdapter.enableForegroundDispatch(main, __nfcPendingIntent, __nfcIntentFiltersArray, __nfcTechLists)

    if (!__nfcNewIntentBound) {
      plus.globalEvent.addEventListener('newintent', () => {
        try {
          const intent = main.getIntent()
          const action = intent.getAction()
          if (action !== NfcAdapter.ACTION_TECH_DISCOVERED) return

          const bytesId = intent.getByteArrayExtra(NfcAdapter.EXTRA_ID)
          if (!bytesId || bytesId.length <= 0) return

          const tagId = __bytesToHex(bytesId)
          uni.$emit('nfc-tag', tagId)
        } catch (e) {
          console.error('[App][NFC] 处理 newintent 异常:', e)
        }
      })
      __nfcNewIntentBound = true
    }
  } catch (e) {
    console.error('[App][NFC] 初始化前台分发异常:', e)
  }
}

function __disableNfcForegroundDispatch() {
  try {
    if (!(plus.os && plus.os.name === 'Android')) return
    const main = plus.android.runtimeMainActivity()
    if (__nfcAdapter) __nfcAdapter.disableForegroundDispatch(main)
  } catch (e) {
    console.error('[App][NFC] 禁用前台分发异常:', e)
  }
}
// #endif

/**
 * App 启动时将已选服务器配置同步到 configStore
 * 解决：非登录页（首页、App.vue 版本检查等）发起请求时 configStore.fullBaseUrl 为空的问题
 */
function syncSelectedServiceToConfigStore() {
  try {
    const configStore = useConfigStore()
    const raw = uni.getStorageSync('login_selected_service_config_item')
    if (!raw) return
    const item = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (item?.serverIp && item?.serverPort) {
      configStore.updateServerConfig(item.serverIp, item.serverPort)
      console.log('[App] 已同步服务器配置到 configStore:', `${item.serverIp}:${item.serverPort}`)
    } else if (item?.ip) {
      configStore.updateBaseUrl(item.ip)
      console.log('[App] 已同步服务器地址到 configStore:', item.ip)
    }
  } catch (e) {
    console.error('[App] 同步服务器配置失败:', e)
  }
}

/**
 * 清理半登录态：有 token 但没有服务器地址时，不能进入业务页。
 * 这种状态常见于同包名覆盖安装、调试包残留数据或历史版本存储结构变化。
 */
function clearInvalidSession() {
  if (!hasToken() || hasServerConfig()) return
  try {
    userInfoStore().clearUserData()
  } catch (e) {
    clearAuthStorage()
  }
  console.warn('[App] 已清理缺少服务器配置的登录态')
}

const AI_MID_BUTTON_URL = '/pages/ai/ai'

function openAiMidButtonPage() {
  uni.switchTab({
    url: AI_MID_BUTTON_URL,
    fail: () => {
      uni.navigateTo({ url: AI_MID_BUTTON_URL })
    }
  })
}

function registerTabBarMidButtonTap() {
  if (typeof uni.onTabBarMidButtonTap !== 'function') return
  try {
    uni.onTabBarMidButtonTap(openAiMidButtonPage)
  } catch (e) {
    console.warn('[App] 注册 tabBar midButton 点击事件失败:', e)
  }
}

export default {
  components: {
    CustomGlobalModal,
  },
  onLaunch: function () {
    console.log('App Launch');
    initializeMessageRealtime()
    syncStatusBarHeightCssVar()
    scheduleTabBarLocaleSync()
    registerTabBarMidButtonTap()
    // App 启动时立即同步服务器配置，确保后续请求能拿到 baseUrl
    syncSelectedServiceToConfigStore()
    clearInvalidSession()
    if (hasToken() && hasServerConfig()) {
      startMessageRealtime()
    }
    // #ifdef APP-PLUS
    plus.navigator.setStatusBarStyle('light');
    // #endif
  },
  onShow: function () {
    console.log('App Show');
    initializeMessageRealtime()
    syncStatusBarHeightCssVar()
    scheduleTabBarLocaleSync()
    syncSelectedServiceToConfigStore()
    clearInvalidSession()
    if (hasToken() && hasServerConfig()) {
      checkMessageRealtime()
    }
    // 路由鉴权：若当前页需要登录且无 token，则重定向到登录页
    const pages = getCurrentPages()
    if (pages.length) {
      const cur = pages[pages.length - 1]
      const path = cur.route ? `/${cur.route}` : ''
      if (path && needAuth(path) && (!hasToken() || !hasServerConfig())) {
        uni.reLaunch({ url: '/pages/login/login' })
        // return
      }
    }

    //#ifdef APP-PLUS
    console.log('APP-plus')
    // App 在前台期间常驻启用 NFC 前台分发：避免贴卡时弹“选择应用”框
    __ensureNfcForegroundDispatch()
    // 获取本地应用资源版本号
    // plus.runtime.getProperty(plus.runtime.appid, inf => {
    //   console.log('inf', inf.versionCode)
    //   uni.$API.common
    //     .newest({
    //       editionType: '__UNI__58C37CC',
    //       versionType: uni.getSystemInfoSync().platform, //android或者ios
    //       editionNumber: inf.versionCode // 打包时manifest设置的版本号
    //     })
    //     .then(response => {
    //       console.log('版本相关：', response)
    //       const res = response.data
    //       //判断后台返回版本号是否大于当前应用版本号 && 是否发行 （上架应用市场时一定不能弹出更新提示）
    //       if (Number(res.editionNumber) > Number(inf.versionCode) && res.editionIssue) {
    //         //如果是wgt升级，并且是静默更新 （注意！！！ 如果是手动检查新版本，就不用判断静默更新，请直接跳转更新页，不然点击检查新版本后会没反应）
    //         if (res.packageType && res.editionSilence) {
    //           //调用静默更新方法 传入下载地址
    //           silenceUpdate(res.editionUrl)
    //         } else {
    //           //跳转更新页面 （注意！！！如果pages.json第一页的代码里有一打开就跳转其他页面的操作，下面这行代码最好写在setTimeout里面设置延时3到5秒再执行）
    //           setTimeout(() => {
    //             console.log('update.')
    //             uni.navigateTo({
    //               url: '/uni_modules/rt-uni-update/components/rt-uni-update/rt-uni-update?obj=' +
    //                 JSON.stringify({
    //                   describe: res.description,
    //                   edition_url: res.editionUrl,
    //                   edition_force: res.editionForce,
    //                   package_type: res.packageType,
    //                   edition_issue: res.editionIssue,
    //                   edition_number: res.editionNumber,
    //                   edition_name: res.editionName,
    //                   edition_silence: res.editionSilence
    //                 })
    //             })
    //           }, 5000)
    //         }
    //       } else {
    //         // 如果是手动检查新版本 需开启以下注释
    //         /* uni.showModal({
    //           title: '提示',
    //           content: '已是最新版本',
    //           showCancel: false
    //         }) */
    //       }
    //     })
    //     .catch(err => {
    //       console.log('errr', err)
    //       console.log(err)
    //     })
    // })
    //#endif

    // #ifdef APP-HARMONY
    // 鸿蒙前台读卡：对齐安卓 ForegroundDispatch，贴卡后仍走 uni.$emit('nfc-tag')
    ensureHarmonyNfcForeground()
    // const harmonyBase = uni.getAppBaseInfo()
    // const harmonyVersionCode = harmonyBase.appVersionCode || ''
    // uni.$API.common
    //   .newest({
    //     editionType: '__UNI__58C37CC',
    //     versionType: uni.getSystemInfoSync().osName || 'harmonyos',
    //     editionNumber: String(harmonyVersionCode),
    //   })
    //   .then(response => {
    //     console.log('版本相关：', response)
    //     const res = response.data
    //     //判断后台返回版本号是否大于当前应用版本号 && 是否发行 （上架应用市场时一定不能弹出更新提示）
    //     if (Number(res.editionNumber) > Number(harmonyVersionCode) && res.editionIssue) {
    //       // 鸿蒙不支持 wgt 热更新，引导应用市场
    //       if (res.packageType && res.editionSilence) {
    //         uni.showModal({
    //           title: '更新提示',
    //           content: '鸿蒙暂不支持 wgt 热更新，请通过应用市场安装新版本',
    //           showCancel: false,
    //           success: () => {
    //             openHarmonyAppStore(HARMONY_APP_GALLERY_URL)
    //           },
    //         })
    //       } else {
    //         setTimeout(() => {
    //           uni.navigateTo({
    //             url:
    //               '/uni_modules/rt-uni-update/components/rt-uni-update/rt-uni-update?obj=' +
    //               JSON.stringify({
    //                 describe: res.description,
    //                 edition_url: HARMONY_APP_GALLERY_URL,
    //                 edition_force: res.editionForce,
    //                 package_type: res.packageType,
    //                 edition_issue: res.editionIssue,
    //                 edition_number: res.editionNumber,
    //                 edition_name: res.editionName,
    //                 edition_silence: res.editionSilence,
    //               }),
    //           })
    //         }, 2000)
    //       }
    //     }
    //   })
    //   .catch(err => {
    //     console.log('errr', err)
    //     console.log(err)
    //   })
    // #endif
  },
  onHide: function () {
    console.log('App Hide');
    // #ifdef APP-PLUS
    __disableNfcForegroundDispatch()
    // #endif
    // #ifdef APP-HARMONY
    disableHarmonyNfcForeground()
    // #endif
  },
};
</script>

<style>
@import url('./static/iconfont/iconfont.css');

::v-deep .uni-page-head__title {
  font-size: 18px !important;
  font-weight: 500;
  color: #000;
}

.container {
  padding: 15px;
}

button {
  margin-bottom: 15px;
}
</style>
