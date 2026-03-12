import { UniEntryAbilityDev } from "@normalized:N&&&@dcloudio/uni-app-runtime/Index&4.87.2025112401";
import { initUniModules } from "@normalized:N&&&entry/src/main/ets/uni_modules/index.generated&";
import BuildProfile from "@normalized:N&&&entry/build/default/generated/profile/default/BuildProfile&";
import * as hmr from "@normalized:N&&&@uni_modules/hmr-for-uni-app/utssdk/app-harmony/index&1.0.0";
import type window from "@ohos:window";
initUniModules();
interface IHmr {
    init: Function;
}
// 此处的字面量在应用到鸿蒙工程目录时会被替换为真正的 APPID
const UNI_APPID = "__UNI__D1B4CC7";
export default class EntryAbility extends UniEntryAbilityDev {
    constructor() {
        super(UNI_APPID, {
            debug: BuildProfile.DEBUG,
        });
    }
    onWindowStageCreate(windowStage: window.WindowStage) {
        super.onWindowStageCreate(windowStage);
        hmr.init(UNI_APPID);
    }
}
