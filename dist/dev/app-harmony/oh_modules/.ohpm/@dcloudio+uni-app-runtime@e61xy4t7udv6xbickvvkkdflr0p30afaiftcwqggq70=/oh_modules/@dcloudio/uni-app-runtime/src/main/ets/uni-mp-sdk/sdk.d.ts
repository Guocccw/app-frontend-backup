import * as window from '@ohos.window';
import window__default from '@ohos.window';
import { NodeRenderType, NodeController, FrameNode, BuilderNode } from '@ohos.arkui.node';
import harmonyWebView from '@ohos.web.webview';
import UIAbility from '@ohos.app.ability.UIAbility';
import bundleManager from '@ohos.bundle.bundleManager';
import common from '@ohos.app.ability.common';
import Want from '@ohos.app.ability.Want';
import AbilityConstant from '@ohos.app.ability.AbilityConstant';

declare const uni: Record<string, any>;
/**
 * 仅供内部api初始化使用
 * 注意：内部api中发布到ohpm的包不会使用此方式进行初始化，如：uni.startFacialRecognitionVerify = startFacialRecognitionVerify
 */
declare function initUniApi(api: any): any;

interface IManifestApp {
    darkmode?: boolean;
    useragent?: {
        value?: string;
        concatenate?: boolean;
    };
    safearea?: {
        background?: string;
        bottom?: {
            offset?: 'auto' | 'none';
        };
    };
    distribute?: {
        bundleName?: string;
        splashScreens?: {
            startWindowIcon?: string;
            startWindowBackground?: string;
        };
    };
}
interface Manifest {
    id: string;
    name: string;
    version: {
        name: string;
        code: string;
    };
    description?: string;
    'app-harmony'?: IManifestApp;
    plus: IManifestApp & {
        launchwebview: {
            id: string;
        };
        tabBar?: {
            selectedIndex?: number;
            list?: Array<{
                pagePath?: string;
                text?: string;
                iconPath?: string;
                selectedIconPath?: string;
            }>;
        };
        'uni-app': {
            compilerVersion: string;
        };
    };
    launch_path: string;
}

declare function getCurrentMP(): UniMP | null;
declare function getCurrentWindow$1(): window__default.Window | null | undefined;
interface IUserAgent {
    value: string;
    concatenate: boolean;
    fullUserAgent: string;
}
interface IAppVersionInfo {
    name: string;
    code: string;
}
declare function getAppVersionInfo(appId: string): IAppVersionInfo | null;
type UNIMP_EVENT = '_init' | 'close' | 'show' | 'hide' | 'beforeClose' | 'plusMessage' | 'menuItemClick' | 'uniMPEvent' | '_nativeEventReceive';
interface IUniMP {
    appId: string;
    hide(): void;
    show(): void;
    close(): void;
    isRunning(): boolean;
    getCurrentPageUrl(): string;
    sendUniMPEvent: (event: string, data: any) => void;
    on(event: 'uniMPEvent', callback: (event: string, data: any, notify: (...args: any[]) => void) => void): void;
    on(event: 'menuItemClick', callback: (id: string) => void): void;
    on(event: 'close' | 'show' | 'hide', callback: () => void): void;
    off(name: string, callback: Function): void;
}
interface LaunchOptions {
    redirectInfo: {
        path?: string;
        query?: string;
        extraData?: Record<string, unknown>;
        userAction?: boolean;
        fromAppid?: string;
        appScheme?: string;
        appLink?: string;
    };
    arguments?: Record<string, unknown> | string;
    channel: string;
    launcher: PlusRuntime['launcher'];
}
declare class UniMP implements IUniMP {
    appId: string;
    appName: string;
    /**
     * @internal
     */
    isMain: boolean;
    /**
     * @internal
     */
    host: string;
    /**
     * @internal
     */
    window: window__default.Window | null;
    /**
     * @internal
     */
    context: UIContext | null;
    /**
     * @internal
     */
    router: NavPathStack;
    /**
     * @internal
     */
    manifest: Manifest;
    /**
     * @internal
     */
    showCapsuleButton: boolean;
    /**
     * @internal
     */
    capsuleMenuActionSheetItems: ICapsuleMenuActionSheetItem[];
    /**
     * @internal
     */
    capsuleButtonStyle: ICapsuleStyle;
    /**
     * @internal
     */
    launchOptions: LaunchOptions;
    /**
     * @internal
     */
    runtimeVersion: string;
    /**
     * @internal
     */
    waitForRestart: boolean;
    /**
     * @internal
     */
    animationType: string;
    /**
     * @internal
     */
    animationDuration: number;
    /**
     * @internal
     */
    showSplashScreen: boolean;
    startWindowIcon?: string;
    startWindowBackground: string;
    /**
     * @internal
     */
    private _emitter;
    /**
     * @internal
     */
    private _runtime;
    /**
     * @internal
     * 禁止自动显示窗口
     */
    private _disableAutoShow;
    /**
     * @internal
     * 最小化窗口（隐藏状态）
     */
    private _minimize;
    /**
     * @internal
     */
    private _onBackground;
    /**
     * @internal
     */
    private _onForeground;
    capsuleMenuButtonClick: () => void;
    capsuleCloseButtonClick: () => void;
    userAgent: IUserAgent;
    private _closed;
    constructor(id: string, config?: IOpenUniMPConfig);
    getCurrentPageUrl(): string;
    close(): void;
    isRunning(): boolean;
    hide(): void;
    show(): void;
    on(name: UNIMP_EVENT, callback: Function): void;
    off(name: UNIMP_EVENT, callback: Function): void;
    /**
     * @internal
     */
    emit(name: UNIMP_EVENT, ...args: unknown[]): void;
    sendUniMPEvent(event: string, data: any): void;
    /**
     * @internal
     */
    private _setMinimize;
}
interface ICapsuleStyle {
    backgroundColor?: string;
    textColor?: string;
    highlightColor?: string;
    borderColor?: string;
}
interface ICapsuleMenuActionSheetItem {
    id: string;
    title: string;
}
interface IOpenUniMPConfig {
    /**
     * @internal
     */
    isMain?: boolean;
    /**
     * @internal
     */
    host?: string;
    showCapsuleButton?: boolean;
    capsuleMenuActionSheetItems?: ICapsuleMenuActionSheetItem[];
    capsuleButtonStyle?: ICapsuleStyle;
    redirectPath?: string;
    animationType?: string;
    animationDuration?: number;
    showSplashScreen?: boolean;
    /**
     * @deprecated
     */
    arguments?: Record<string, unknown> | string;
    extraData?: Record<string, unknown>;
    /**
     * @internal
     */
    channel?: string;
    /**
     * @internal
     */
    launcher?: PlusRuntime['launcher'];
}
/**
 * 启动小程序
 */
declare function openUniMP(appId: string, config?: IOpenUniMPConfig): UniMP;
/**
 * 获取小程序
 */
declare function getUniMP(appId: string): UniMP;
/**
 * 关闭小程序
 */
declare function closeUniMP(appId: string): void;
/**
 * 启动 UniApp
 */
declare function openUniApp(appId: string, config?: IOpenUniMPConfig): UniMP;
declare function hmrOpenUniApp(appId: string, config?: IOpenUniMPConfig): Promise<void>;
declare function hmrRestartUniApp(): Promise<void>;

interface ControllerConstructor {
    new (): any;
}
interface DefineNativeEmbedOptions<T extends NativeEmbedBuilderOptions = NativeEmbedBuilderOptions> {
    builder: (options: T) => void;
    controller?: ControllerConstructor;
    nodeRenderType?: NodeRenderType;
}
declare function defineNativeEmbed<T extends NativeEmbedBuilderOptions = NativeEmbedBuilderOptions>(name: string, options: DefineNativeEmbedOptions<T>): void;
interface NativeEmbedEvent {
    detail: object;
}
interface NativeEmbedBuilderOptions {
    controller?: Object;
    width: number;
    height: number;
    x: number;
    y: number;
    visibility: Visibility;
    on?: Map<string, (event?: NativeEmbedEvent) => void>;
    [key: string]: unknown;
}
declare class NativeEmbedNodeController extends NodeController {
    surfaceId: string;
    renderType: NodeRenderType;
    embedId: string;
    /**
     * @internal
     */
    private isDestroy;
    /**
     * @internal
     */
    private isDetached;
    /**
     * @internal
     */
    private rootNode;
    options: NativeEmbedBuilderOptions;
    controller?: any;
    type: string;
    id: string;
    elId: string;
    parent: WebView;
    /**
     * @internal
     */
    private _defineNativeEmbedOptions;
    constructor(parent: WebView, id: string, info: NativeEmbedInfo, surfaceId: string, embedId: string, elId?: string);
    parseOptions(info: NativeEmbedInfo): NativeEmbedBuilderOptions;
    makeNode(uiContext: UIContext): FrameNode | null;
    update(info: NativeEmbedInfo): void;
    invoke(method: string, args: unknown[]): any;
    postTouchEvent(event: TouchEvent | undefined): boolean;
    detach(): void;
    destroy(): void;
}

declare function getCurrentWebview(mp?: UniMP): WebView | undefined;
interface WindowInfo$1 {
    statusBarHeight: number;
    screenTop: number;
    windowHeight: number;
    windowWidth: number;
    screenHeight: number;
    screenWidth: number;
}
declare function createWebNode(mp: UniMP, id: string, options: WebBuilderOptions): BuilderNode<[WebBuilderOptions]>;
interface JavaScriptProxy {
    object: object;
    name: string;
    methodList: Array<string>;
    controller: WebviewController;
}
interface WebBuilderOptions extends WebOptions {
    darkmode: boolean;
    javaScriptProxy: JavaScriptProxy;
    safeAreaEdges: Array<SafeAreaEdge>;
    backgroundColor?: string;
    onFocus: () => void;
    onBlur: () => void;
    onPageBegin: () => void;
    onPageEnd: () => void;
    onPageVisible: () => void;
    onInterceptRequest: (event?: {
        request: WebResourceRequest;
    }) => WebResourceResponse | void;
    onNativeEmbedLifecycleChange: (event: NativeEmbedDataInfo) => void;
    onNativeEmbedGestureEvent: (event: NativeEmbedTouchInfo) => void;
    onAreaChange: (oldValue: Area, newValue: Area) => void;
    onControllerAttached: () => void;
}
interface IWebNodeController extends NodeController {
    update: (options: Partial<WebBuilderOptions>) => void;
}
declare class WebNodeController extends NodeController implements IWebNodeController {
    id: string;
    isDisappear: boolean;
    mp: UniMP;
    constructor(id: string);
    makeNode(uiContext: UIContext): FrameNode | null;
    aboutToDisappear(): void;
    update(options: Partial<WebBuilderOptions>): void;
}
interface UniWebviewWebviewStyles {
    uniPageUrl?: {
        path: string;
        query: string;
    };
    debugRefresh?: {
        isTab: boolean;
        arguments: string;
    };
}
declare class WebView implements PlusWebviewWebviewObject {
    id: string;
    /**
     * harmony Webview 控制器
     */
    controller?: harmonyWebView.WebviewController;
    /**
     * harmony Webview 节点
     */
    node: ReturnType<typeof createWebNode>;
    /**
     * Webview 对应的 harmony 页面（组件）
     * 先使用占位信息
     */
    page: PageState;
    /**
     * 是否开始渲染
     */
    isRendering: boolean;
    /**
     * 页面样式配置
     */
    get style(): PlusWebviewWebviewStyles & UniWebviewWebviewStyles;
    /**
     * 页面状态
     */
    pageState: SubPageState;
    /**
     * 关联的 UniMP 实例
     */
    mp: UniMP;
    onclose: (result: any) => void;
    onerror: (result: any) => void;
    onloaded: (result: any) => void;
    onloading: (result: any) => void;
    private _emitter;
    private _isFocused;
    private _softinputTemporary?;
    private _safeAreaInsetsChangeHandler?;
    private _keyboardHeightChangeHandler?;
    private _children;
    private _childTasks;
    private _manifestSafeArea;
    isCloseCalled: boolean;
    constructor(src?: string, id?: string, style?: PlusWebviewWebviewStyles, extras?: any);
    /**
     * 注册子节点任务，用于处理部分情况下view层任务来了但是子节点的NodeController仍未创建导致任务被丢弃的Bug
     * 典型场景：页面onLoad内setTimeout(() => {设置webview src}, 0)
     */
    private _registerChildTask;
    getCurrentNodeController(elId: string): NativeEmbedNodeController | undefined;
    addEventListener(event: 'controllerAttached' | 'close' | 'hide' | 'show' | 'error' | 'dragBounce' | 'loading' | 'loaded' | 'maskClick' | 'popGesture' | 'titleUpdate' | 'pullToRefresh' | 'resize', listener: (result?: any) => void, capture?: boolean | undefined): void;
    append(webview: PlusWebviewWebviewObject | PlusNativeObjView): void;
    appendJsFile(file: string): void;
    animate(options?: PlusWebviewWebviewContentAnimationOptions | undefined, callback?: (() => void) | undefined): void;
    back(): void;
    beginPullToRefresh(): void;
    canBack(queryCallback: (result: boolean) => void): void;
    canForward(queryCallback: (result: any) => void): void;
    checkRenderedContent(options?: PlusWebviewWebviewRenderedEventOptions | undefined, successCallback?: (() => void) | undefined, errorCallback?: ((result: any) => void) | undefined): void;
    children(): PlusWebviewWebviewObject[];
    clear(): void;
    close(aniClose?: 'none' | 'pop-out' | 'slide-out-right' | 'auto' | 'slide-out-left' | 'slide-out-top' | 'slide-out-bottom' | 'fade-out' | 'zoom-in' | 'zoom-fade-in' | 'flip-x' | 'flip-rx' | 'flip-y' | 'flip-ry' | 'page-backward' | undefined, duration?: number | undefined, extras?: PlusWebviewWebviewExtraOptions | undefined): void;
    drag(options: PlusWebviewWebviewDragOptions, otherView?: PlusWebviewWebviewDragOtherViewOptions | undefined, callback?: ((result: PlusWebviewWebviewDragEvent) => void) | undefined): void;
    draw(bitmap?: PlusNativeObjBitmap | undefined, successCallback?: (() => void) | undefined, errorCallback?: ((result: any) => void) | undefined, options?: PlusWebviewWebviewDrawOptions | undefined): void;
    endPullToRefresh(): void;
    evalJS(js: string): void;
    evalJSAsync(js: string): Promise<string>;
    forward(): void;
    getFavoriteOptions(): PlusWebviewWebviewFavoriteOptions;
    getSafeAreaInsets(): PlusNavigatorSafeAreaInsets & WindowInfo$1;
    getShareOptions(): PlusWebviewWebviewShareOptions;
    getStyle(): PlusWebviewWebviewStyles;
    getSubNViews(): PlusNativeObjView[];
    getTitle(): string;
    getTitleNView(): PlusNativeObjView;
    getTitleNViewSearchInputText(): string;
    getURL(): string;
    hide(aniHide?: 'none' | 'pop-out' | 'slide-out-right' | 'auto' | 'slide-out-left' | 'slide-out-top' | 'slide-out-bottom' | 'fade-out' | 'zoom-in' | 'zoom-fade-in' | 'flip-x' | 'flip-rx' | 'flip-y' | 'flip-ry' | 'page-backward' | undefined, duration?: number | undefined, extras?: PlusWebviewWebviewExtraOptions | undefined): void;
    hideTitleNViewButtonRedDot(options: PlusWebviewHideTitleNViewButtonRedDotOptions): void;
    interceptTouchEvent(intercept?: boolean | undefined): void;
    isHardwareAccelerated(): boolean;
    isPause(): boolean;
    isVisible(): boolean;
    listenResourceLoading(options?: PlusWebviewWebviewListenResourceOptions | undefined, callback?: ((result: any) => void) | undefined): void;
    loadData(data: string, options?: PlusWebviewWebviewLoadDataOptions | undefined): void;
    loadURL(url: string, additionalHttpHeaders?: any): void;
    nativeInstanceObject(): PlusAndroidInstanceObject | PlusIosInstanceObject;
    opened(): PlusWebviewWebviewObject[];
    opener(): PlusWebviewWebviewObject;
    overrideResourceRequest(options?: PlusWebviewWebviewOverrideResourceOptions[] | undefined): void;
    overrideUrlLoading(options?: PlusWebviewWebviewOverrideUrlOptions | undefined, callback?: ((result: any) => void) | undefined): void;
    parent(): PlusWebviewWebviewObject;
    pause(): void;
    reload(force: boolean): void;
    resetBounce(): void;
    restore(): void;
    remove(webview: PlusWebviewWebviewObject | PlusNativeObjView): void;
    removeEventListener(event: PlusWebviewWebviewEvent | 'controllerAttached' | 'close' | 'hide' | 'show' | 'error' | 'dragBounce' | 'loading' | 'loaded' | 'maskClick' | 'popGesture' | 'titleUpdate' | 'pullToRefresh' | 'resize', listener?: (result?: any) => void): void;
    removeFromParent(): void;
    removeTitleNViewButtonBadge(options: PlusWebviewRemoveTitleNViewButtonBadgeOptions): void;
    resume(): void;
    setBounce(style: PlusWebviewWebviewBounceStyle): void;
    setBlockNetworkImage(block: boolean): void;
    setContentVisible(visible: boolean): void;
    setCssFile(file: string): void;
    setCssText(text: string): void;
    setFavoriteOptions(options: PlusWebviewWebviewFavoriteOptions): void;
    setFixBottom(height: number): void;
    setJsFile(file: string): void;
    setPullToRefresh(style: PlusWebviewWebviewPullToRefreshStyles, refreshCB: () => void): void;
    setRenderedEventOptions(options: PlusWebviewWebviewRenderedEventOptions): void;
    setSoftinputTemporary(options: PlusWebviewSetSoftinputTemporaryOptions): void;
    setStyle(styles: PlusWebviewWebviewStyles): void;
    setShareOptions(options: PlusWebviewWebviewShareOptions): void;
    setTitleNViewButtonBadge(options: PlusWebviewSetTitleNViewButtonBadgeOptions): void;
    setTitleNViewButtonStyle(index: number, styles: PlusWebviewWebviewTitleNViewButtonStyles): void;
    setTitleNViewSearchInputFocus(focus: boolean): void;
    setTitleNViewSearchInputText(text: string): void;
    setVisible(visible: boolean): void;
    show(aniShow?: 'none' | 'pop-in' | 'slide-in-right' | 'auto' | 'flip-x' | 'flip-rx' | 'flip-y' | 'flip-ry' | 'slide-in-left' | 'slide-in-bottom' | 'fade-in' | 'zoom-out' | 'zoom-fade-out' | 'page-forward' | undefined, duration?: number | undefined, showedCB?: (() => void) | undefined, extras?: PlusWebviewWebviewExtraOptions | undefined): void;
    showBehind(webview?: PlusWebviewWebviewObject | undefined): void;
    showTitleNViewButtonRedDot(options: PlusWebviewShowTitleNViewButtonRedDotOptions): void;
    stop(): void;
    updateSubNViews(styles: PlusWebviewWebviewSubNViewStyles[]): void;
}

declare class TinyEmitter {
  on(event: string, callback: Function, ctx?: any): this;
  once(event: string, callback: Function, ctx?: any): this;
  emit(event: string, ...args: any[]): this;
  off(event: string, callback?: Function): this;
}

declare const TEMPLATE_PAGE_NAME = "UniPage";
type ServiceMethodHandler = (params: any, resolve: (arg: any) => void) => void;
declare function registerServiceMethod(name: string, fn: ServiceMethodHandler): void;
declare function getServiceMethod(): Record<string, ServiceMethodHandler>;
interface SetOSRuntimeOptions<T extends WebOptions = WebOptions> {
    WebBuilder: (options: T) => void;
    createSubPageState: (options: SubPageState) => SubPageState;
    createTabBarState: (options: TabBarState) => TabBarState;
    createTabBarItem: (options: TabBarItem) => TabBarItem;
    previewImage: (options: {
        urls: string[];
        current?: string;
        showmenu?: boolean;
    }, page: any) => void;
    closePreviewImage: () => void;
    showLoading: (options: {
        title: string;
        mask: boolean;
    }, page: any) => void;
    hideLoading: () => void;
}
declare function setOSRuntime<T extends WebOptions = WebOptions>(options: SetOSRuntimeOptions<T>): void;
declare function getOSRuntime(): SetOSRuntimeOptions<any>;
declare function getAbilityContext(): common.UIAbilityContext | null;
declare function getWindowStage$1(): window__default.WindowStage | null;
declare const onBackPressCallbacks: WeakMap<UniMP, ((res: PlusKeyKeyEvent) => void)[]>;
interface IRefreshState {
    refreshing?: boolean;
    onRefreshing?: () => void;
    onRefreshStateChange?: (state?: RefreshStatus) => void;
}
interface SubPageState {
    id: string;
    style: WebView['style'] & {
        marginTop?: number;
        paddingBottom?: number;
    };
    embedChildren: NodeController[];
    stackChildren: NodeController[];
    refreshState: IRefreshState;
}
type PageComponent = CustomComponent & PageState;
type PageState = {
    name?: string;
    pages: SubPageState[];
    tabBar: TabBarState;
    safeArea: Manifest['plus']['safearea'];
};
interface TabBarItem {
    pagePath?: string;
    text?: string;
    iconPath?: string;
    selectedIconPath?: string;
    visible?: boolean;
    badgeType?: undefined | 'dot' | 'number';
    badgeText?: string;
}
interface TabBarStyle {
    backgroundColor?: string;
    borderColor?: string;
    color?: string;
    selectedColor?: string;
}
interface TabBarMidButtonIconfont {
    text?: string;
    selectedText?: string;
    fontSize?: string;
    color?: string;
    selectedColor?: string;
}
interface TabBarMidButton {
    width?: string;
    height?: string;
    text?: string;
    iconPath?: string;
    iconWidth?: string;
    backgroundImage?: string;
    iconfont?: TabBarMidButtonIconfont;
}
interface TabBarState extends TabBarStyle {
    selectedIndex?: number;
    list?: TabBarItem[];
    midButton?: TabBarMidButton;
    visible?: boolean;
    onClick?: (options?: {
        index: number;
    }) => void;
    onMidButtonClick?: () => void;
}
type PageLifeCycle = 'aboutToAppear' | 'aboutToDisappear' | 'onBackPress' | 'onPageShow' | 'onPageHide';
declare const pageLifeCycle: TinyEmitter;
declare class NativePagesManager {
    pages: PageComponent[];
    ready: boolean;
    private _onReadyCallbacks;
    constructor();
    push(page: PageComponent): void;
    remove(page: PageComponent): void;
    onNativePageReady(callback: (page: PageComponent) => void): void;
}
declare const nativePagesManager: NativePagesManager;
declare function callPageLifeCycle(name: PageLifeCycle, page: PageComponent): boolean;
declare const appLifeCycle$1: TinyEmitter;
interface IInitConfig {
    debug?: boolean;
}
declare const globalConfig: IInitConfig;
/**
 * 尽量早调用，需要提供给uts插件使用
 */
declare function initAbility(ability: UIAbility): void;
/**
 * 初始化 SDK
 * 此方法在onWindowStageCreate生命周期调用，但是uni-push又需要在onCreate生命周期调用获取context。
 * 暂时暴露onWindowStageCreate生命周期给uni-push使用，uni-push暂存onCreate生命周期的参数，等到onWindowStageCreate生命周期再处理暂存的参数。
 */
declare function init(ability: UIAbility, stage: window__default.WindowStage, config?: IInitConfig): void;
declare function createDownloadDelegate(): harmonyWebView.WebDownloadDelegate;
declare const telSchemeHandler: harmonyWebView.WebSchemeHandler;

declare function getEntryMetadata(): bundleManager.Metadata[];

declare function getResourceStr<T extends boolean>(filepath: string, forceStr?: T, appId?: string): T extends true ? string : ResourceStr;
declare function getRealPath(url: string): string;
interface Env {
    USER_DATA_PATH: string;
    TEMP_PATH: string;
    CACHE_PATH: string;
}
declare function getEnv(): Env;

interface HarmonyNavigator extends PlusNavigator {
    setStatusBarStyle(style: 'dark' | 'light', statusBarBackground?: string): void;
}
declare function getSafeAreaInsets(px?: boolean): {
    top: number;
    bottom: number;
    left: number;
    right: number;
    keyboardHeight?: number;
};
declare function onSafeAreaInsetsChange(callback: (info: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
    keyboardHeight?: number;
}) => void, px?: boolean): void;
declare function offSafeAreaInsetsChange(callback: (...args: any[]) => unknown): void;
declare const navigator: Pick<HarmonyNavigator, 'setStatusBarStyle' | 'getSafeAreaInsets' | 'getOrientation' | 'getUIStyle'>;

/**
 * devicePX2px
 * @description 物理像素转换为页面的px像素
 * @param {number} px
 * @return {number}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function devicePX2px(px: number): number;

/**
 * getAppId
 * @internal
 */
declare function getAppId(): string;

/**
 * getAppName
 * @internal
 */
declare function getAppName(): string;

/**
 * getAppVersion
 * @internal
 */
declare function getAppVersion(): {
    name: string;
    code: string;
};

/**
 * getUniCompilerVersion
 * @internal
 */
declare function getUniCompilerVersion(): string | undefined;

/**
 * getUniRuntimeVersion
 * @internal
 */
declare function getUniRuntimeVersion(): string;

/**
 * getWindowStage
 * @internal
 */
declare function getWindowStage(): window.default.WindowStage | null;

/**
 * isUniMp
 * @internal
 */
declare function isUniMp(): boolean;

/**
 * isUniAppX
 * @internal
 */
declare function isUniAppX(): boolean;

/**
 * 用户允许了全部权限请求，会通过 success回调通知调用者，并且此时allRight参数为 true
 * 用户拒绝了全部权限请求，会通过 fail 回调通知调用者，doNotAskAgain 参数标识了用户拒绝时是否选择了不再询问
 * 用户允许了部分请求，拒绝了部分权限请求,此时既会调用success也会调用fail。由其中的 string数组参数 标识具体被拒绝/允许的权限
 */
/**
 * requestSystemPermission
 * @description 请求系统权限
 * @param {OnWindowStageCreate} callback
 * @return {void}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function requestSystemPermission(permissions: string[], success?: (allRight: boolean, grantedList: string[]) => void, fail?: (doNotAskAgain: boolean, grantedList: string[]) => void): void;

/**
 * exit
 * @description 退出应用
 * @return {void}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "x"
 *    }
 *   }
 * }
 */
declare function exit(): void;

/**
 * appLifeCycle
 * @internal
 */
declare const appLifeCycle: TinyEmitter;

declare const appAbilityEmitter: TinyEmitter;
type OnCreate = (want: Want, launchParam: AbilityConstant.LaunchParam) => void;
type OnNewWant = (want: Want, launchParam: AbilityConstant.LaunchParam) => void;
type OnShare = (wantParam: Record<string, any>) => void;
type OnWindowStageCreate = (windowStage: window__default.WindowStage) => void;
/**
 * onAppAbilityCreate
 * @description 监听应用EntryAbility生命周期onCreate
 * @param {OnCreate} callback
 * @return {void}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function onAppAbilityCreate(callback: OnCreate): void;
/**
 * onAppAbilityNewWant
 * @description 监听应用EntryAbility生命周期onNewWant
 * @param {OnNewWant} callback
 * @return {void}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function onAppAbilityNewWant(callback: OnNewWant): void;
/**
 * onAppAbilityShare
 * @description 监听应用EntryAbility生命周期onShare
 * @param {OnShare} callback
 * @return {void}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function onAppAbilityShare(callback: OnShare): void;
/**
 * onAppAbilityWindowStageCreate
 * @description 监听应用EntryAbility生命周期onWindowStageCreate
 * @param {OnWindowStageCreate} callback
 * @return {void}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function onAppAbilityWindowStageCreate(callback: OnWindowStageCreate): void;

/**
 * 如下方法参照android规范
 * https://developer.android.com/reference/android/webkit/MimeTypeMap#getMimeTypeFromExtension
 */
/**
 * getExtensionFromMimeType
 * @internal
 */
declare function getExtensionFromMimeType(mimeType: string): string | null;
/**
 * getMimeTypeFromExtension
 * @param {string} extension A file extension without the leading '.'
 * @internal
 */
declare function getMimeTypeFromExtension(extension: string): string | null;

/**
 * getUIAbilityContext
 * @description 获取应用的UIAbilityContext
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function getUIAbilityContext(): common.UIAbilityContext;

/**
 * getCurrentWindow
 * @description 获取当前原生窗口对象
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.31",
 *      "uniVer": "4.31",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function getCurrentWindow(): window.default.Window;

/**
 * convert2AbsFullPath
 * @description 将文件的项目相对地址转换为 运行期对应的绝对地址
 * @param {string} filePath
 * @return {string}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.61",
 *      "uniVer": "4.61",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function convert2AbsFullPath(filePath: string): string;

/**
 * getResourcePath
 * @description 获取资源文件的原生路径。
 * @param {string} filePath
 * @return {string}
 * @uniPlatform
 * {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "3.0",
 *      "uniUtsPlugin": "4.61",
 *      "uniVer": "4.61",
 *      "unixVer": "4.61",
 *      "unixUtsPlugin": "4.61"
 *    }
 *   }
 * }
 */
declare function getResourcePath(filePath: string): string;

/**
 * getUserAgent
 * @internal
 */
declare function getUserAgent(): string;

type AppTheme = 'dark' | 'light' | 'auto';
type AppThemeWithoutAuto = 'dark' | 'light';
/**
 * 设置应用主题
 *
 * @param {AppTheme} appTheme 应用主题
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function setAppTheme(appTheme: AppTheme): void;
/**
 * 获取应用主题
 *
 * @return {AppTheme} 应用主题
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function getAppTheme(): AppTheme;
interface OnAppThemeChangeCallbackResult {
    /**
     * 主题名称
     */
    appTheme: AppThemeWithoutAuto;
}
type OnAppThemeChangeCallback = (res: OnAppThemeChangeCallbackResult) => void;
/**
 * 监听应用主题变化
 *
 * @param {OnAppThemeChangeCallback} callback 应用主题
 * @returns {number} 监听ID
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function onAppThemeChange(callback: OnAppThemeChangeCallback): number;
/**
 * 取消监听应用主题变化
 *
 * @param {number} id 应用主题
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function offAppThemeChange(id: number): void;

type OsTheme = 'dark' | 'light';

/**
 * 获取系统主题
 *
 * @return {OsTheme} 系统主题
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function getOsTheme(): OsTheme;
interface OnOsThemeChangeCallbackResult {
    /**
     * 主题名称
     */
    osTheme: OsTheme;
}
type OnOsThemeChangeCallback = (res: OnOsThemeChangeCallbackResult) => void;
/**
 * 监听系统主题变化
 *
 * @param {OnOsThemeChangeCallback} callback 系统主题变化回调
 * @returns {number} 监听ID
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function onOsThemeChange(callback: OnOsThemeChangeCallback): number;
/**
 * 取消监听系统主题变化
 *
 * @param {number} id 监听ID
 * @uniPlatform {
 *   "app": {
 *     "android": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *     "ios": {
 *       "osVer": "x",
 *       "uniVer": "x",
 *       "unixVer": "x"
 *     },
 *    "harmony": {
 *      "osVer": "5.0.0 (12)",
 *      "uniUtsPlugin": "4.71",
 *      "uniVer": "x",
 *      "unixVer": "4.71",
 *      "unixUtsPlugin": "4.71"
 *    }
 *   }
 * }
 */
declare function offOsThemeChange(id: number): void;

type HostTHeme = 'dark' | 'light';
interface OnHostThemeChangeCallbackResult {
    /**
     * 主题名称
     */
    hostTheme: HostTHeme;
}
type OnHostThemeChangeCallback = (res: OnHostThemeChangeCallbackResult) => void;
/**
 * 监听主机主题变化
 *
 * @param {OnHostThemeChangeCallback} callback 主机主题变化回调
 * @returns {number} 监听ID
 * @internal
 */
declare function onHostThemeChange(callback: OnHostThemeChangeCallback): number;
/**
 * 取消监听主机主题变化
 *
 * @param {number} id 监听ID
 * @internal
 */
declare function offHostThemeChange(id: number): void;

declare const index_d_appLifeCycle: typeof appLifeCycle;
declare const index_d_convert2AbsFullPath: typeof convert2AbsFullPath;
declare const index_d_devicePX2px: typeof devicePX2px;
declare const index_d_exit: typeof exit;
declare const index_d_getAppId: typeof getAppId;
declare const index_d_getAppName: typeof getAppName;
declare const index_d_getAppTheme: typeof getAppTheme;
declare const index_d_getAppVersion: typeof getAppVersion;
declare const index_d_getCurrentWindow: typeof getCurrentWindow;
declare const index_d_getExtensionFromMimeType: typeof getExtensionFromMimeType;
declare const index_d_getMimeTypeFromExtension: typeof getMimeTypeFromExtension;
declare const index_d_getOsTheme: typeof getOsTheme;
declare const index_d_getResourcePath: typeof getResourcePath;
declare const index_d_getUIAbilityContext: typeof getUIAbilityContext;
declare const index_d_getUniCompilerVersion: typeof getUniCompilerVersion;
declare const index_d_getUniRuntimeVersion: typeof getUniRuntimeVersion;
declare const index_d_getUserAgent: typeof getUserAgent;
declare const index_d_getWindowStage: typeof getWindowStage;
declare const index_d_isUniAppX: typeof isUniAppX;
declare const index_d_isUniMp: typeof isUniMp;
declare const index_d_offAppThemeChange: typeof offAppThemeChange;
declare const index_d_offHostThemeChange: typeof offHostThemeChange;
declare const index_d_offOsThemeChange: typeof offOsThemeChange;
declare const index_d_onAppAbilityCreate: typeof onAppAbilityCreate;
declare const index_d_onAppAbilityNewWant: typeof onAppAbilityNewWant;
declare const index_d_onAppAbilityShare: typeof onAppAbilityShare;
declare const index_d_onAppAbilityWindowStageCreate: typeof onAppAbilityWindowStageCreate;
declare const index_d_onAppThemeChange: typeof onAppThemeChange;
declare const index_d_onHostThemeChange: typeof onHostThemeChange;
declare const index_d_onOsThemeChange: typeof onOsThemeChange;
declare const index_d_requestSystemPermission: typeof requestSystemPermission;
declare const index_d_setAppTheme: typeof setAppTheme;
declare namespace index_d {
  export { index_d_appLifeCycle as appLifeCycle, index_d_convert2AbsFullPath as convert2AbsFullPath, index_d_devicePX2px as devicePX2px, index_d_exit as exit, index_d_getAppId as getAppId, index_d_getAppName as getAppName, index_d_getAppTheme as getAppTheme, index_d_getAppVersion as getAppVersion, index_d_getCurrentWindow as getCurrentWindow, index_d_getExtensionFromMimeType as getExtensionFromMimeType, index_d_getMimeTypeFromExtension as getMimeTypeFromExtension, index_d_getOsTheme as getOsTheme, index_d_getResourcePath as getResourcePath, index_d_getUIAbilityContext as getUIAbilityContext, index_d_getUniCompilerVersion as getUniCompilerVersion, index_d_getUniRuntimeVersion as getUniRuntimeVersion, index_d_getUserAgent as getUserAgent, index_d_getWindowStage as getWindowStage, index_d_isUniAppX as isUniAppX, index_d_isUniMp as isUniMp, index_d_offAppThemeChange as offAppThemeChange, index_d_offHostThemeChange as offHostThemeChange, index_d_offOsThemeChange as offOsThemeChange, index_d_onAppAbilityCreate as onAppAbilityCreate, index_d_onAppAbilityNewWant as onAppAbilityNewWant, index_d_onAppAbilityShare as onAppAbilityShare, index_d_onAppAbilityWindowStageCreate as onAppAbilityWindowStageCreate, index_d_onAppThemeChange as onAppThemeChange, index_d_onHostThemeChange as onHostThemeChange, index_d_onOsThemeChange as onOsThemeChange, index_d_requestSystemPermission as requestSystemPermission, index_d_setAppTheme as setAppTheme };
}

interface SafeArea {
    top: number;
    bottom: number;
    left: number;
    right: number;
    width: number;
    height: number;
}
interface SafeAreaInsets {
    top: number;
    bottom: number;
    left: number;
    right: number;
}
interface WindowInfo {
    safeArea: SafeArea;
    safeAreaInsets: SafeAreaInsets;
    pixelRatio: number;
    screenHeight: number;
    screenTop: number;
    screenWidth: number;
    statusBarHeight: number;
    windowHeight: number;
    windowWidth: number;
    windowTop: number;
    windowBottom: number;
}
declare function getWindowInfo(): WindowInfo;

declare function getDeviceId(): string | number | bigint | true | object;

declare function onNativePageReady(): Promise<PageComponent>;

declare function startPullDownRefresh(): void;
declare function stopPullDownRefresh(): void;

declare function getTabBar(): {
    readonly style: Partial<TabBarState>;
    onMaskClick(): void;
    onClick(callback: ({ index }?: {
        index: number;
    }) => void): void;
    onMidButtonClick(callback: () => void): void;
    showTabBarRedDot({ index }: {
        index: number;
    }): void;
    hideTabBarRedDot({ index }: {
        index: number;
    }): void;
    setTabBarBadge({ index, text }: {
        index: number;
        text: string;
    }): void;
    removeTabBarBadge({ index }: {
        index: number;
    }): void;
    setTabBarItems(tabBarState: TabBarState): void;
    setTabBarItem(item: TabBarItem & {
        index: number;
    }): void;
    setTabBarStyle(style: TabBarStyle): void;
    hideTabBar(): void;
    showTabBar(): void;
    append({ id }: {
        id: string;
    }): void;
    setMask(): never;
    switchSelect({ index }: {
        index: number;
    }): void;
} | undefined;

declare function defineOnApi(name, fn, options) {
    return wrapperOnApi(name, fn, options);
}
declare function defineOffApi(name, fn, options) {
    return wrapperOffApi(name, fn, options);
}
declare function defineTaskApi(name, fn, protocol, options) {
    return promisify(name, wrapperTaskApi(name, fn, (process.env.NODE_ENV !== 'production') ? protocol : undefined, options));
}
declare function defineSyncApi(name, fn, protocol, options) {
    return wrapperSyncApi(name, fn, (process.env.NODE_ENV !== 'production') ? protocol : undefined, options);
}
declare function defineAsyncApi(name, fn, protocol, options) {
    return promisify(name, wrapperAsyncApi(name, fn, (process.env.NODE_ENV !== 'production') ? protocol : undefined, options));
}

declare const freeze: {
    <T extends Function>(f: T): T;
    <T extends {
        [idx: string]: U | null | undefined | object;
    }, U extends string | bigint | number | boolean | symbol>(o: T): Readonly<T>;
    <T>(o: T): Readonly<T>;
};
declare const isPlainObject: (val: object) => boolean;
declare const isRealPlainObject: (val: object) => boolean;
declare const capitalize: (str: string) => string;
declare function getType(val: any): string;
declare function disableEnumerable(obj: object, properties: string[]): void;
declare function hasOwn(obj: object, key: string): boolean;
declare function formatValueRound(px: number): number;
declare function formatValueCeil(px: number): number;

type ReleaseWgtToRunPathCallback = (code: 1 | -1, error?: Error) => void;
declare function releaseWgtToRunPath(appId: string, wgtPath: string, callback: ReleaseWgtToRunPathCallback): void;
declare function isExistsApp(appId: string): boolean;
declare function getUniMPRunPath(appId: string): string;
declare function hmrGetUniAppWWWPath(appId?: string | undefined): string;
declare function hmrGetUniAppWWWPathInResfile(appId?: string | undefined): string;
declare function releaseCurrentWgtToRunPath(wgtPath: string, callback: ReleaseWgtToRunPathCallback): void;

declare function registerModule(name: string, module: Record<string, unknown>): void;

export { type DefineNativeEmbedOptions, TinyEmitter as Emitter, type IAppVersionInfo, type ICapsuleMenuActionSheetItem, type ICapsuleStyle, type IInitConfig, type IOpenUniMPConfig, type IUniMP, type IWebNodeController, type NativeEmbedBuilderOptions, type NativeEmbedEvent, type PageComponent, type ReleaseWgtToRunPathCallback, TEMPLATE_PAGE_NAME, index_d as UTSHarmony, UniMP, WebNodeController, appAbilityEmitter, appLifeCycle$1 as appLifeCycle, callPageLifeCycle, capitalize, closeUniMP, createDownloadDelegate, defineAsyncApi, defineNativeEmbed, defineOffApi, defineOnApi, defineSyncApi, defineTaskApi, disableEnumerable, formatValueCeil, formatValueRound, freeze, getAbilityContext, getAppVersionInfo, getCurrentMP, getCurrentWebview, getCurrentWindow$1 as getCurrentWindow, getDeviceId, getEntryMetadata, getEnv, getOSRuntime, getRealPath, getResourceStr, getSafeAreaInsets, getServiceMethod, getTabBar, getType, getUniMP, getUniMPRunPath, getWindowInfo, getWindowStage$1 as getWindowStage, globalConfig, hasOwn, hmrGetUniAppWWWPath, hmrGetUniAppWWWPathInResfile, hmrOpenUniApp, hmrRestartUniApp, init, initAbility, initUniApi, isExistsApp, isPlainObject, isRealPlainObject, nativePagesManager, navigator, offSafeAreaInsetsChange, onBackPressCallbacks, onNativePageReady, onSafeAreaInsetsChange, openUniApp, openUniMP, pageLifeCycle, registerModule, registerServiceMethod, releaseCurrentWgtToRunPath, releaseWgtToRunPath, setOSRuntime, startPullDownRefresh, stopPullDownRefresh, telSchemeHandler, uni };
