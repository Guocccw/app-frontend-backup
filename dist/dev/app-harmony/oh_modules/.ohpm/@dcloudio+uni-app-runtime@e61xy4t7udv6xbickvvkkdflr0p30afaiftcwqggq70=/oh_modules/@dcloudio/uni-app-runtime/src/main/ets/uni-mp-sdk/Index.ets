import EntryAbility from './EntryAbility'
import EntryAbilityDev from './EntryAbilityDev'
import { UniMP } from './types/index'

import './Page'
import { getCurrentMP as SDKGetCurrentMP } from './sdk'

export {
  uni,
  isPlainObject,
  getType,
  hasOwn,
  disableEnumerable,
  defineAsyncApi,
  defineOffApi,
  defineOnApi,
  defineSyncApi,
  defineTaskApi,
  getWindowInfo,
  getDeviceId,
  getCurrentWebview,
  navigator,
  getEnv,
  getOSRuntime,
  onNativePageReady,
  getRealPath,
  getResourceStr,
  getAbilityContext,
  getTabBar,
  Emitter,
  startPullDownRefresh,
  stopPullDownRefresh,
  WebNodeController,
  callPageLifeCycle,
  init,
  openUniApp,
  openUniMP,
  releaseWgtToRunPath,
  isExistsApp,
  getUniMPRunPath,
  getCurrentWindow,
  defineNativeEmbed,
  getAppVersionInfo,
  registerModule,
  hmrOpenUniApp,
  hmrRestartUniApp,
  hmrGetUniAppWWWPath,
  hmrGetUniAppWWWPathInResfile,
  UTSHarmony,
  UniMP
} from './sdk'

export {
  EntryAbility as UniEntryAbility,
  EntryAbilityDev as UniEntryAbilityDev
}

export { EventHub } from './utils'

export function getCurrentMP(): UniMP {
  return SDKGetCurrentMP() as UniMP
}