import webview from "@ohos:web.webview";
import abilityAccessCtrl from "@ohos:abilityAccessCtrl";
import bundleManager from "@ohos:bundle.bundleManager";
import type common from "@ohos:app.ability.common";
import type { Permissions } from "@ohos:abilityAccessCtrl";
import { getAbilityContext } from "@normalized:N&&&@dcloudio/uni-mp-sdk/sdk&1.0.0";
import type { BusinessError } from "@ohos:base";
interface JavaScriptProxy {
    object: object;
    name: string;
    methodList: Array<string>;
    controller: WebviewController;
}
interface pageStyle {
    backgroundColor: string;
}
interface WebBuilderOptions extends WebOptions {
    darkmode: boolean;
    controller: webview.WebviewController;
    javaScriptProxy: JavaScriptProxy;
    safeAreaEdges: Array<SafeAreaEdge>;
    backgroundColor?: string;
    onPageBegin: () => void;
    onPageEnd: () => void;
    onFocus: () => void;
    onBlur: () => void;
    onPageVisible: () => void;
    onInterceptRequest: () => WebResourceResponse;
    onNativeEmbedLifecycleChange: (event: NativeEmbedDataInfo) => void;
    onNativeEmbedGestureEvent: (event: NativeEmbedTouchInfo) => void;
    onAreaChange: (oldValue: Area, newValue: Area) => void;
    onControllerAttached: () => void;
}
export function WebBuilder(options: WebBuilderOptions, parent = null) {
    const __options__ = options;
    (parent ? parent : this).observeComponentCreation2((elmtId, isInitialRender, options = __options__) => {
        Web.create(options);
        Web.darkMode(options.darkmode ? WebDarkMode.Auto : WebDarkMode.Off);
        Web.keyboardAvoidMode(WebKeyboardAvoidMode.OVERLAYS_CONTENT);
        Web.backgroundColor(options.backgroundColor || Color.Transparent);
        Web.javaScriptProxy(options.javaScriptProxy);
        Web.onFocus(() => {
            options.onFocus();
        });
        Web.onBlur(() => {
            options.onBlur();
        });
        Web.onConsole(event => {
            if (event) {
                console.log(event.message.getMessage());
            }
            return false;
        });
        Web.onErrorReceive(event => {
            if (event) {
                console.error(event.error.getErrorInfo());
            }
        });
        Web.onDisAppear(() => {
            webview.WebCookieManager.saveCookieAsync();
        });
        Web.nestedScroll({
            scrollForward: NestedScrollMode.PARENT_FIRST,
            scrollBackward: NestedScrollMode.PARENT_FIRST
        });
        Web.onSslErrorEventReceive((event) => {
            event.handler.handleConfirm();
        });
        Web.onPageBegin(options.onPageBegin);
        Web.onPageEnd(() => {
            options.onPageEnd();
            options.controller?.setPathAllowingUniversalAccess([]);
        });
        Web.mixedMode(MixedMode.All);
        Web.onPageVisible(options.onPageVisible);
        Web.onInterceptRequest(options.onInterceptRequest);
        Web.enableNativeEmbedMode(true);
        Web.onNativeEmbedLifecycleChange(options.onNativeEmbedLifecycleChange);
        Web.onNativeEmbedGestureEvent(options.onNativeEmbedGestureEvent);
        Web.fileAccess(true);
        Web.imageAccess(true);
        Web.onlineImageAccess(true);
        Web.domStorageAccess(true);
        Web.overScrollMode(OverScrollMode.NEVER);
        Web.expandSafeArea([SafeAreaType.SYSTEM, SafeAreaType.KEYBOARD], options.safeAreaEdges);
        Web.metaViewport(true);
        Web.mediaPlayGestureAccess(false);
        Web.onAreaChange(options.onAreaChange);
        Web.onControllerAttached(options.onControllerAttached);
        Web.onPermissionRequest((event) => {
            const request = event.request;
            const requestedResources = request.getAccessibleResource();
            const permissions: Permissions[] = [];
            const resources: ProtectedResourceType[] = [];
            if (requestedResources.includes(ProtectedResourceType.VIDEO_CAPTURE)) {
                permissions.push('ohos.permission.CAMERA');
                resources.push(ProtectedResourceType.VIDEO_CAPTURE);
            }
            if (requestedResources.includes(ProtectedResourceType.AUDIO_CAPTURE)) {
                permissions.push('ohos.permission.MICROPHONE');
                resources.push(ProtectedResourceType.AUDIO_CAPTURE);
            }
            if (permissions.length > 0) {
                const context = getContext() as common.UIAbilityContext;
                const atManager = abilityAccessCtrl.createAtManager();
                atManager.requestPermissionsFromUser(context, permissions).then((data) => {
                    const granted: ProtectedResourceType[] = resources.filter((resource, index) => data.authResults[index] === 0);
                    if (granted.length === 0) {
                        request.deny();
                        return;
                    }
                    request.grant(granted);
                }).catch((error: BusinessError) => {
                    console.error(`Failed to request permissions from user. Code is ${error.code}, message is ${error.message}`);
                    request.deny();
                });
            }
        });
        Web.onLoadIntercept((event) => {
            let url = event.data.getRequestUrl();
            if (url.startsWith('file:/') &&
                (url.includes(getContext()!.tempDir) || url.includes(getContext()!.getApplicationContext().tempDir) ||
                    url.includes(getContext()!.cacheDir) || url.includes(getContext()!.getApplicationContext().cacheDir))) {
                options.controller?.setPathAllowingUniversalAccess([]);
            }
            else {
                const internalHtmlDirs = [
                    getContext()!.filesDir,
                    getContext()!.getApplicationContext().filesDir,
                    getContext()!.resourceDir,
                    getContext()!.getApplicationContext().resourceDir
                ].filter(item => !!item).map(item => item + '/apps');
                options.controller?.setPathAllowingUniversalAccess(internalHtmlDirs);
                if (!(url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file:/')) &&
                    /\w+:/.test(url)) {
                    const scheme = (url.match(/(\w+:)\w/) ?? [])[1];
                    if (scheme) {
                        url = url.replace(scheme, scheme + '//');
                    }
                    try {
                        let canOpen = bundleManager.canOpenLink(url);
                        if (canOpen) {
                            getAbilityContext()?.openLink(url);
                            return true;
                        }
                        else {
                            console.error('Web failed to open link: ' + url);
                        }
                    }
                    catch (e) {
                        console.error('Web failed to open link: ' + url + '. ' + e);
                    }
                }
            }
            return false;
        });
    }, Web);
}
