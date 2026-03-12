import EntryAbility from "@normalized:N&&&@dcloudio/uni-mp-sdk/EntryAbility&1.0.0";
import EntryAbilityDev from "@normalized:N&&&@dcloudio/uni-mp-sdk/EntryAbilityDev&1.0.0";
import type { UniMP } from './types/index';
import "@normalized:N&&&@dcloudio/uni-mp-sdk/Page&1.0.0";
import { getCurrentMP as SDKGetCurrentMP } from "@normalized:N&&&@dcloudio/uni-mp-sdk/sdk&1.0.0";
export { uni, isPlainObject, getType, hasOwn, disableEnumerable, defineAsyncApi, defineOffApi, defineOnApi, defineSyncApi, defineTaskApi, getWindowInfo, getDeviceId, getCurrentWebview, navigator, getEnv, getOSRuntime, onNativePageReady, getRealPath, getResourceStr, getAbilityContext, getTabBar, Emitter, startPullDownRefresh, stopPullDownRefresh, WebNodeController, callPageLifeCycle, init, openUniApp, openUniMP, releaseWgtToRunPath, isExistsApp, getUniMPRunPath, getCurrentWindow, defineNativeEmbed, getAppVersionInfo, registerModule, hmrOpenUniApp, hmrRestartUniApp, hmrGetUniAppWWWPath, hmrGetUniAppWWWPathInResfile, UTSHarmony, UniMP } from "@normalized:N&&&@dcloudio/uni-mp-sdk/sdk&1.0.0";
export { EntryAbility as UniEntryAbility, EntryAbilityDev as UniEntryAbilityDev };
export { EventHub } from "@normalized:N&&&@dcloudio/uni-mp-sdk/utils/index&1.0.0";
export function getCurrentMP(): UniMP {
    return SDKGetCurrentMP() as UniMP;
}
