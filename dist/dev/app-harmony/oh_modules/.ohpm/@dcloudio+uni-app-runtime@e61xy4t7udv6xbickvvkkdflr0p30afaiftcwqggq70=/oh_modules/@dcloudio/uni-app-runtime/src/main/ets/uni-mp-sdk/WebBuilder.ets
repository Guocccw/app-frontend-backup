import webview from '@ohos.web.webview';
import { abilityAccessCtrl, bundleManager, common, Permissions } from '@kit.AbilityKit';
import { getAbilityContext } from './sdk'
import { BusinessError } from '@kit.BasicServicesKit';

interface JavaScriptProxy {
  object: object;
  name: string;
  methodList: Array<string>;
  controller: WebviewController;
}

interface pageStyle {
  backgroundColor: string
}

interface WebBuilderOptions extends WebOptions {
  darkmode: boolean
  controller: webview.WebviewController
  javaScriptProxy: JavaScriptProxy
  safeAreaEdges: Array<SafeAreaEdge>
  backgroundColor?: string
  onPageBegin: () => void
  onPageEnd: () => void
  onFocus: () => void
  onBlur: () => void
  onPageVisible: () => void
  onInterceptRequest: () => WebResourceResponse
  onNativeEmbedLifecycleChange: (event: NativeEmbedDataInfo) => void
  onNativeEmbedGestureEvent: (event: NativeEmbedTouchInfo) => void
  onAreaChange: (oldValue: Area, newValue: Area) => void
  onControllerAttached: () => void
}

@Builder
export function WebBuilder(options: WebBuilderOptions) {
  Web(options)
    .darkMode(options.darkmode ? WebDarkMode.Auto : WebDarkMode.Off)
    .keyboardAvoidMode(WebKeyboardAvoidMode.OVERLAYS_CONTENT)
    .backgroundColor(options.backgroundColor || Color.Transparent)
    .javaScriptProxy(options.javaScriptProxy)
    .onFocus(() => {
      options.onFocus()
    })
    .onBlur(() => {
      options.onBlur()
    })
    .onConsole(event => {
      if (event) {
        console.log(event.message.getMessage())
      }
      return false
    })
    .onErrorReceive(event => {
      if (event) {
        console.error(event.error.getErrorInfo())
      }
    })
    .onDisAppear(() => {
      webview.WebCookieManager.saveCookieAsync()
    })
    .nestedScroll({
      scrollForward: NestedScrollMode.PARENT_FIRST,
      scrollBackward: NestedScrollMode.PARENT_FIRST
    })
    .onSslErrorEventReceive((event) => {
      event.handler.handleConfirm()
    })
    .onPageBegin(options.onPageBegin)
    .onPageEnd(() => {
      options.onPageEnd()
      options.controller?.setPathAllowingUniversalAccess([])
    })
    .mixedMode(MixedMode.All)
    .onPageVisible(options.onPageVisible)
    .onInterceptRequest(options.onInterceptRequest)
    .enableNativeEmbedMode(true)
    .onNativeEmbedLifecycleChange(options.onNativeEmbedLifecycleChange)
    .onNativeEmbedGestureEvent(options.onNativeEmbedGestureEvent)
    .fileAccess(true)
    .imageAccess(true)
    .onlineImageAccess(true)
    .domStorageAccess(true)
    .overScrollMode(OverScrollMode.NEVER)
    .expandSafeArea([SafeAreaType.SYSTEM, SafeAreaType.KEYBOARD], options.safeAreaEdges)
    .metaViewport(true)
    .mediaPlayGestureAccess(false)
    .onAreaChange(options.onAreaChange)
    .onControllerAttached(options.onControllerAttached)
    .onPermissionRequest((event) => {
      const request = event.request
      const requestedResources = request.getAccessibleResource()
      const permissions: Permissions[] = []
      const resources: ProtectedResourceType[] = []
      if (requestedResources.includes(ProtectedResourceType.VIDEO_CAPTURE)) {
        permissions.push('ohos.permission.CAMERA')
        resources.push(ProtectedResourceType.VIDEO_CAPTURE)
      }
      if (requestedResources.includes(ProtectedResourceType.AUDIO_CAPTURE)) {
        permissions.push('ohos.permission.MICROPHONE')
        resources.push(ProtectedResourceType.AUDIO_CAPTURE)
      }
      if (permissions.length > 0) {
        const context = getContext() as common.UIAbilityContext;
        const atManager = abilityAccessCtrl.createAtManager();
        atManager.requestPermissionsFromUser(context, permissions).then((data) => {
          const granted: ProtectedResourceType[] =
            resources.filter((resource, index) => data.authResults[index] === 0)
          if (granted.length === 0) {
            request.deny()
            return
          }
          request.grant(granted)
        }).catch((error: BusinessError) => {
          console.error(`Failed to request permissions from user. Code is ${error.code}, message is ${error.message}`);
          request.deny()
        })
      }
    })
    .onLoadIntercept((event) => {
      let url = event.data.getRequestUrl()
      if (
        url.startsWith('file:/') &&
          (url.includes(getContext()!.tempDir) || url.includes(getContext()!.getApplicationContext().tempDir) ||
          url.includes(getContext()!.cacheDir) || url.includes(getContext()!.getApplicationContext().cacheDir))
      ) {
        options.controller?.setPathAllowingUniversalAccess([])
      } else {
        const internalHtmlDirs = [
          getContext()!.filesDir,
          getContext()!.getApplicationContext().filesDir,
          getContext()!.resourceDir,
          getContext()!.getApplicationContext().resourceDir
        ].filter(item =>!!item).map(item => item + '/apps')
        options.controller?.setPathAllowingUniversalAccess(internalHtmlDirs)
        if (!(url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file:/')) &&
        /\w+:/.test(url)) {
          const scheme = (url.match(/(\w+:)\w/) ?? [])[1]
          if (scheme) {
            url = url.replace(scheme, scheme + '//')
          }
          try {
            let canOpen = bundleManager.canOpenLink(url);
            if (canOpen) {
              getAbilityContext()?.openLink(url)
              return true
            } else {
              console.error('Web failed to open link: ' + url)
            }
          } catch (e) {
            console.error('Web failed to open link: ' + url + '. ' + e)
          }
        }
      }
      return false
    })
}
