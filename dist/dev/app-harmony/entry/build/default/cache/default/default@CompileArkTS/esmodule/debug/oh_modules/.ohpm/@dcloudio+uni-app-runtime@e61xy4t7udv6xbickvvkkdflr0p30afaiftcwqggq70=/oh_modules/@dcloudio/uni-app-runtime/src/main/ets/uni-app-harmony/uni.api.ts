import type Want from "@ohos:app.ability.Want";
import type common from "@ohos:app.ability.common";
import wantConstant from "@ohos:app.ability.wantConstant";
import buffer from "@ohos:buffer";
import dataSharePredicates from "@ohos:data.dataSharePredicates";
import uniformTypeDescriptor from "@ohos:data.uniformTypeDescriptor";
import fs from "@ohos:file.fs";
import photoAccessHelper from "@ohos:file.photoAccessHelper";
import inputMethod from "@ohos:inputMethod";
import image from "@ohos:multimedia.image";
import connection from "@ohos:net.connection";
import webSocket from "@ohos:net.webSocket";
import pasteboard from "@ohos:pasteboard";
import call from "@ohos:telephony.call";
import radio from "@ohos:telephony.radio";
import uri from "@ohos:uri";
import util from "@ohos:util";
import webview from "@ohos:web.webview";
import zlib from "@ohos:zlib";
import type { BusinessError as BusinessError__1 } from "@ohos:base";
import type { BusinessError as BusinessError__10 } from "@ohos:base";
import type { BusinessError as BusinessError__11 } from "@ohos:base";
import type { BusinessError as BusinessError__12 } from "@ohos:base";
import type { BusinessError as BusinessError__13 } from "@ohos:base";
import type { BusinessError as BusinessError__14 } from "@ohos:base";
import type { BusinessError as BusinessError__15 } from "@ohos:base";
import type { BusinessError as BusinessError__16 } from "@ohos:base";
import type { BusinessError as BusinessError__2 } from "@ohos:base";
import type { BusinessError as BusinessError__3 } from "@ohos:base";
import type { BusinessError as BusinessError__4 } from "@ohos:base";
import type { BusinessError as BusinessError__5 } from "@ohos:base";
import type { BusinessError as BusinessError__6 } from "@ohos:base";
import type { BusinessError as BusinessError__7 } from "@ohos:base";
import type { BusinessError as BusinessError__8 } from "@ohos:base";
import type { BusinessError as BusinessError__9 } from "@ohos:base";
import type { BusinessError } from "@ohos:base";
import { CompressorResponseCode, VideoCompressor, CompressQuality } from "@normalized:N&&&@ohos/videocompressor/index&1.0.4";
import type { CompressorResponse } from "@normalized:N&&&@ohos/videocompressor/index&1.0.4";
import { Emitter as Emitter__1, getCurrentMP as getCurrentMP__1 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { Emitter as Emitter__2, getCurrentMP as getCurrentMP__2 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { Emitter as Emitter__5, getCurrentMP as getCurrentMP__6 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { Emitter, getCurrentMP } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { EventHub } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import Hash from "@ohos:file.hash";
import Hash__1 from "@ohos:file.hash";
import I18n from "@ohos:i18n";
import I18n__1 from "@ohos:i18n";
import I18n__2 from "@ohos:i18n";
import type { ListFileOptions } from "@ohos:file.fs";
import type { ReadOptions as ReadOptions__1 } from "@ohos:file.fs";
import { showLoading as showLoadingNative, hideLoading as hideLoadingNative } from "@normalized:N&&&@dcloudio/uni-app-harmony/uni-prompt/utssdk/app-harmony/loading-native&1.0.0";
import type { ShowLoadingOptions as ShowLoadingOptionsNative } from "@normalized:N&&&@dcloudio/uni-app-harmony/uni-prompt/utssdk/app-harmony/loading-native&1.0.0";
import type { ThreadWorkerGlobalScope } from "@ohos:worker";
import worker from "@ohos:worker";
import type { ErrorEvent } from "@ohos:worker";
import { UTSHarmony } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { UTSObject, UniError, UTSJSONObject, defineAsyncApi, defineSyncApi, getUniProviders, getUniProvider, defineTaskApi } from "@normalized:N&&&@dcloudio/uni-app-harmony/shared&1.0.0";
import type { IUniError, string, ApiError, UniProvider, AsyncApiSuccessResult, AsyncApiResult, ApiOptions, ProtocolOptions, ApiExecutor } from "@normalized:N&&&@dcloudio/uni-app-harmony/shared&1.0.0";
import type Want__1 from "@ohos:app.ability.Want";
import abilityAccessCtrl from "@ohos:abilityAccessCtrl";
import access from "@ohos:bluetooth.access";
import audio__1 from "@ohos:multimedia.audio";
import audio from "@ohos:multimedia.audio";
import avSession from "@ohos:multimedia.avsession";
import backgroundTaskManager from "@ohos:resourceschedule.backgroundTaskManager";
import buffer__1 from "@ohos:buffer";
import buffer__2 from "@ohos:buffer";
import buffer__3 from "@ohos:buffer";
import bundleManager from "@ohos:bundle.bundleManager";
import bundleManager__1 from "@ohos:bundle.bundleManager";
import bundleManager__2 from "@ohos:bundle.bundleManager";
import camera__1 from "@ohos:multimedia.camera";
import cameraPicker__1 from "@ohos:multimedia.cameraPicker";
import cameraPicker from "@ohos:multimedia.cameraPicker";
import camera from "@ohos:multimedia.camera";
import type common__1 from "@ohos:app.ability.common";
import type common__2 from "@ohos:app.ability.common";
import type common__3 from "@ohos:app.ability.common";
import type common__4 from "@ohos:app.ability.common";
import contact from "@ohos:contact";
import dataPreferences from "@ohos:data.preferences";
import deviceInfo from "@ohos:deviceInfo";
import deviceInfo__1 from "@ohos:deviceInfo";
import deviceInfo__2 from "@ohos:deviceInfo";
import display from "@ohos:display";
import fileIo__1 from "@ohos:file.fs";
import fileIo__2 from "@ohos:file.fs";
import fileIo__4 from "@ohos:file.fs";
import fileIo__5 from "@ohos:file.fs";
import fs__5 from "@ohos:file.fs";
import fileIo from "@ohos:file.fs";
import fileUri from "@ohos:file.fileuri";
import fileUri__1 from "@ohos:file.fileuri";
import fileUri__2 from "@ohos:file.fileuri";
import fileUri__3 from "@ohos:file.fileuri";
import fs__1 from "@ohos:file.fs";
import fs__10 from "@ohos:file.fs";
import fs__2 from "@ohos:file.fs";
import type { ReadTextOptions } from "@ohos:file.fs";
import fs__3 from "@ohos:file.fs";
import type { ListFileOptions as ListFileOptions__1, WriteOptions as OHWriteOptions, ReadOptions, ReadTextOptions as ReadTextOptions__1 } from "@ohos:file.fs";
import fs__4 from "@ohos:file.fs";
import fs__6 from "@ohos:file.fs";
import fs__7 from "@ohos:file.fs";
import fs__8 from "@ohos:file.fs";
import fs__9 from "@ohos:file.fs";
import geoLocationManager from "@ohos:geoLocationManager";
import { getAbilityContext, getEnv } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getCurrentMP as getCurrentMP__5 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getDeviceId } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__1, getRealPath as getRealPath__1 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__2, getRealPath as getRealPath__2 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__3, getRealPath as runtimeGetRealPath } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__4 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__5, getResourceStr } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__6, Emitter as Emitter__4, getCurrentMP as getCurrentMP__4, getRealPath as getRealPath__8 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__7 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__8 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getEnv as getEnv__9 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getOSRuntime, onNativePageReady as onNativePageReady__1 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getRealPath as getRealPath__3 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getRealPath as getRealPath__4 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getRealPath as getRealPath__5 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getRealPath as getRealPath__6 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getRealPath as getRealPath__7, Emitter as Emitter__3, getCurrentMP as getCurrentMP__3 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getRealPath } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { getWindowInfo as internalGetWindowInfo, getDeviceId as getDeviceId__1 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import harmonyUrl from "@ohos:url";
import harmonyUrl__1 from "@ohos:url";
import type harmonyWindow from "@ohos:window";
import type harmonyWindow__1 from "@ohos:window";
import http from "@ohos:net.http";
import http__1 from "@ohos:net.http";
import http__2 from "@ohos:net.http";
import http__3 from "@ohos:net.http";
import image__1 from "@ohos:multimedia.image";
import image__2 from "@ohos:multimedia.image";
import image__3 from "@ohos:multimedia.image";
import media__1 from "@ohos:multimedia.media";
import media from "@ohos:multimedia.media";
import media__2 from "@ohos:multimedia.media";
import media__3 from "@ohos:multimedia.media";
import notificationManager from "@ohos:notificationManager";
import { onNativePageReady, EventHub as EventHub__1 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import photoAccessHelper__1 from "@ohos:file.photoAccessHelper";
import photoAccessHelper__2 from "@ohos:file.photoAccessHelper";
import photoAccessHelper__3 from "@ohos:file.photoAccessHelper";
import photoAccessHelper__4 from "@ohos:file.photoAccessHelper";
import photoAccessHelper__5 from "@ohos:file.photoAccessHelper";
import picker from "@ohos:file.picker";
import fileIo__3 from "@ohos:file.fs";
import type promptAction__1 from "@ohos:promptAction";
import promptAction from "@ohos:promptAction";
import type promptAction__2 from "@ohos:promptAction";
import scanCore from "@hms:core.scan.scanCore";
import scanBarcode from "@hms:core.scan.scanBarcode";
import { startPullDownRefresh as internalStartPullDownRefresh, stopPullDownRefresh as internalStopPullDownRefresh } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import systemShare from "@hms:collaboration.systemShare";
import { uni as uni__1 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { uni as uni__2 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { uni as uni__3 } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import { uni } from "@normalized:N&&&@dcloudio/uni-mp-sdk/Index&1.0.0";
import uniformTypeDescriptor__2 from "@ohos:data.uniformTypeDescriptor";
import uniformTypeDescriptor__1 from "@ohos:data.uniformTypeDescriptor";
import uri__2 from "@ohos:uri";
import uri__1 from "@ohos:uri";
import userAuth from "@ohos:userIAM.userAuth";
import wantAgent from "@ohos:app.ability.wantAgent";
import wifiManager from "@ohos:wifiManager";
type AddPhoneContact = (options: AddPhoneContactOptions) => void;
class AddPhoneContactSuccess extends UTSObject {
}
type AddPhoneContactSuccessCallback = (result: AddPhoneContactSuccess) => void;
type AddPhoneContactFail = UniError;
type AddPhoneContactFailCallback = (result: AddPhoneContactFail) => void;
type AddPhoneContactComplete = Object;
type AddPhoneContactCompleteCallback = (result: AddPhoneContactComplete) => void;
class AddPhoneContactOptions extends UTSObject {
    photoFilePath: string | null = null;
    nickName: string | null = null;
    lastName: string | null = null;
    middleName: string | null = null;
    firstName: string | null = null;
    remark: string | null = null;
    mobilePhoneNumber: string | null = null;
    weChatNumber: string | null = null;
    addressCountry: string | null = null;
    addressState: string | null = null;
    addressCity: string | null = null;
    addressStreet: string | null = null;
    addressPostalCode: string | null = null;
    organization: string | null = null;
    title: string | null = null;
    workFaxNumber: string | null = null;
    workPhoneNumber: string | null = null;
    hostNumber: string | null = null;
    email: string | null = null;
    url: string | null = null;
    workAddressCountry: string | null = null;
    workAddressState: string | null = null;
    workAddressCity: string | null = null;
    workAddressStreet: string | null = null;
    workAddressPostalCode: string | null = null;
    homeFaxNumber: string | null = null;
    homePhoneNumber: string | null = null;
    homeAddressCountry: string | null = null;
    homeAddressState: string | null = null;
    homeAddressCity: string | null = null;
    homeAddressStreet: string | null = null;
    homeAddressPostalCode: string | null = null;
    success: AddPhoneContactSuccessCallback | null = null;
    fail: AddPhoneContactFailCallback | null = null;
    complete: AddPhoneContactCompleteCallback | null = null;
}
type StartSoterAuthentication = (options: StartSoterAuthenticationOptions) => void;
type SoterAuthMode = 'fingerPrint' | 'facial' | 'speech';
class StartSoterAuthenticationSuccess extends UTSObject {
    errCode!: number;
    authMode!: SoterAuthMode;
    resultJSON: string | null = null;
    resultJSONSignature: string | null = null;
    errMsg!: string;
}
type StartSoterAuthenticationSuccessCallback = (result: StartSoterAuthenticationSuccess) => void;
type StartSoterAuthenticationFail = UniError;
type StartSoterAuthenticationFailCallback = (result: StartSoterAuthenticationFail) => void;
type StartSoterAuthenticationComplete = Object;
type StartSoterAuthenticationCompleteCallback = (result: StartSoterAuthenticationComplete) => void;
class StartSoterAuthenticationOptions extends UTSObject {
    requestAuthModes!: SoterAuthMode[];
    challenge: string | null = null;
    authContent: string | null = null;
    success: StartSoterAuthenticationSuccessCallback | null = null;
    fail: StartSoterAuthenticationFailCallback | null = null;
    complete: StartSoterAuthenticationCompleteCallback | null = null;
}
type CheckIsSupportSoterAuthentication = (options: CheckIsSupportSoterAuthenticationOptions) => void;
class CheckIsSupportSoterAuthenticationSuccess extends UTSObject {
    supportMode!: SoterAuthMode[];
    errMsg!: string;
}
type CheckIsSupportSoterAuthenticationSuccessCallback = (result: CheckIsSupportSoterAuthenticationSuccess) => void;
type CheckIsSupportSoterAuthenticationFail = UniError;
type CheckIsSupportSoterAuthenticationFailCallback = (result: CheckIsSupportSoterAuthenticationFail) => void;
type CheckIsSupportSoterAuthenticationComplete = Object;
type CheckIsSupportSoterAuthenticationCompleteCallback = (result: CheckIsSupportSoterAuthenticationComplete) => void;
class CheckIsSupportSoterAuthenticationOptions extends UTSObject {
    success: CheckIsSupportSoterAuthenticationSuccessCallback | null = null;
    fail: CheckIsSupportSoterAuthenticationFailCallback | null = null;
    complete: CheckIsSupportSoterAuthenticationCompleteCallback | null = null;
}
type CheckIsSoterEnrolledInDevice = (options: CheckIsSoterEnrolledInDeviceOptions) => void;
class CheckIsSoterEnrolledInDeviceSuccess extends UTSObject {
    isEnrolled!: boolean;
    errMsg!: string;
}
type CheckIsSoterEnrolledInDeviceSuccessCallback = (result: CheckIsSoterEnrolledInDeviceSuccess) => void;
type CheckIsSoterEnrolledInDeviceFail = UniError;
type CheckIsSoterEnrolledInDeviceFailCallback = (result: CheckIsSoterEnrolledInDeviceFail) => void;
type CheckIsSoterEnrolledInDeviceComplete = Object;
type CheckIsSoterEnrolledInDeviceCompleteCallback = (result: CheckIsSoterEnrolledInDeviceComplete) => void;
class CheckIsSoterEnrolledInDeviceOptions extends UTSObject {
    checkAuthMode!: SoterAuthMode;
    success: CheckIsSoterEnrolledInDeviceSuccessCallback | null = null;
    fail: CheckIsSoterEnrolledInDeviceFailCallback | null = null;
    complete: CheckIsSoterEnrolledInDeviceCompleteCallback | null = null;
}
type ChooseMediaErrorCode = 1101001 | 1101005 | 1101006 | 1101008;
interface IChooseMediaError extends IUniError {
    errCode: ChooseMediaErrorCode;
}
type ChooseMediaFileType = 'image' | 'video';
class ChooseMediaTempFile extends UTSObject {
    tempFilePath!: string;
    fileType!: ChooseMediaFileType;
    size!: number;
    byteSize: number | null = null;
    duration: number | null = null;
    height: number | null = null;
    width: number | null = null;
    thumbTempFilePath: string | null = null;
}
class ChooseMediaSuccess extends UTSObject {
    tempFiles!: ChooseMediaTempFile[];
    type!: 'image' | 'video' | 'mix';
}
type ChooseMediaFail = IChooseMediaError;
type ChooseMediaSuccessCallback = (callback: ChooseMediaSuccess) => void;
type ChooseMediaFailCallback = (callback: ChooseMediaFail) => void;
type ChooseMediaCompleteCallback = (callback: Object) => void;
type ChooseMediaPageOrientation = "auto" | "portrait" | "landscape";
class ChooseMediaOptions extends UTSObject {
    pageOrientation: ChooseMediaPageOrientation | null = null;
    count: number | null = null;
    mediaType: (string[]) | null = null;
    sourceType: (string[]) | null = null;
    maxDuration: number | null = null;
    camera: 'front' | 'back' | null = null;
    success: (ChooseMediaSuccessCallback) | null = null;
    fail: (ChooseMediaFailCallback) | null = null;
    complete: (ChooseMediaCompleteCallback) | null = null;
}
type ChooseMedia = (options: ChooseMediaOptions) => void;
interface AssetInfo {
    fileType: 'video' | 'image';
    size: number;
    byteSize: number;
    width?: number;
    height?: number;
    duration?: number;
    thumbTempFilePath?: string;
}
interface _MediaFile extends AssetInfo {
    tempFilePath: string;
}
interface __ChooseMediaOptions {
    mimeType: photoAccessHelper.PhotoViewMIMETypes.VIDEO_TYPE | photoAccessHelper.PhotoViewMIMETypes.IMAGE_TYPE | photoAccessHelper.PhotoViewMIMETypes.IMAGE_VIDEO_TYPE;
    count?: number;
    sourceType?: ('album' | 'camera')[];
    isOriginalSupported?: boolean;
}
interface _chooseMediaSuccessCallbackResult {
    tempFiles: _MediaFile[];
}
interface ChooseMediaShowActionSheetOptionsSuccessOptions {
    tapIndex: number;
}
interface ChooseMediaShowActionSheetOptionsFailOptions {
    errMsg: string;
}
interface ChooseMediaShowActionSheetOptions {
    itemList: string[];
    success?: (e: ChooseMediaShowActionSheetOptionsSuccessOptions) => void | null;
    fail?: (e: ChooseMediaShowActionSheetOptionsFailOptions) => void | null;
}
type CameraPosition = 'back' | 'front';
type UNI_MEDIA_TYPE = 'image' | 'video' | 'mix';
type ClipBoardErrorCode = 102;
interface IClipBoardError extends IUniError {
    errCode: ClipBoardErrorCode;
}
export type SetClipboardData = (options: SetClipboardDataOptions) => void;
export class SetClipboardDataSuccess extends UTSObject {
}
type SetClipboardDataSuccessCallback = (result: SetClipboardDataSuccess) => void;
type SetClipboardDataFail = IClipBoardError;
type SetClipboardDataFailCallback = (result: SetClipboardDataFail) => void;
type SetClipboardDataComplete = Object;
type SetClipboardDataCompleteCallback = (result: SetClipboardDataComplete) => void;
export class SetClipboardDataOptions extends UTSObject {
    data!: string;
    showToast: boolean | null = null;
    success: SetClipboardDataSuccessCallback | null = null;
    fail: SetClipboardDataFailCallback | null = null;
    complete: SetClipboardDataCompleteCallback | null = null;
}
export type GetClipboardData = (options: GetClipboardDataOptions) => void;
export class GetClipboardDataSuccess extends UTSObject {
    data!: string;
}
type GetClipboardDataSuccessCallback = (result: GetClipboardDataSuccess) => void;
type GetClipboardDataFail = IClipBoardError;
type GetClipboardDataFailCallback = (result: GetClipboardDataFail) => void;
type GetClipboardDataComplete = Object;
type GetClipboardDataCompleteCallback = (result: GetClipboardDataComplete) => void;
export class GetClipboardDataOptions extends UTSObject {
    success: GetClipboardDataSuccessCallback | null = null;
    fail: GetClipboardDataFailCallback | null = null;
    complete: GetClipboardDataCompleteCallback | null = null;
}
class ClipboardCallbackOptions extends UTSObject {
    data!: string;
    result!: 'success' | 'fail';
}
type ClipboardCallback = (res: ClipboardCallbackOptions) => void;
type CreateInnerAudioContext = () => InnerAudioContext;
interface InnerAudioContext {
    duration: number;
    currentTime: number;
    paused: boolean;
    src: string;
    startTime: number;
    buffered: number;
    autoplay: boolean;
    loop: boolean;
    obeyMuteSwitch: boolean;
    volume: number;
    playbackRate?: number;
    pause(): void;
    stop(): void;
    play(): void;
    seek(position: number): void;
    destroy(): void;
    onCanplay(callback: (result: Object) => void): void;
    onPlay(callback: (result: Object) => void): void;
    onPause(callback: (result: Object) => void): void;
    onStop(callback: (result: Object) => void): void;
    onEnded(callback: (result: Object) => void): void;
    onTimeUpdate(callback: (result: Object) => void): void;
    onError(callback: (result: ICreateInnerAudioContextFail) => void): void;
    onWaiting(callback: (result: Object) => void): void;
    onSeeking(callback: (result: Object) => void): void;
    onSeeked(callback: (result: Object) => void): void;
    offCanplay(callback: (result: Object) => void): void;
    offPlay(callback: (result: Object) => void): void;
    offPause(callback: (result: Object) => void): void;
    offStop(callback: (result: Object) => void): void;
    offEnded(callback: (result: Object) => void): void;
    offTimeUpdate(callback: (result: Object) => void): void;
    offError(callback: (result: ICreateInnerAudioContextFail) => void): void;
    offWaiting(callback: (result: Object) => void): void;
    offSeeking(callback: (result: Object) => void): void;
    offSeeked(callback: (result: Object) => void): void;
}
type CreateInnerAudioContextErrorCode = 1107601 | 1107602 | 1107603 | 1107604 | 1107605 | 1107609;
interface ICreateInnerAudioContextFail extends IUniError {
    errCode: CreateInnerAudioContextErrorCode;
}
export type WorkerOnErrorCallbackResultErrorCode = 5000501 | 5000502 | 5000503 | 5000504 | 5000505 | 5000506 | 5000510 | 5000511;
export interface WorkerOnErrorCallbackResult extends IUniError {
    errCode: WorkerOnErrorCallbackResultErrorCode;
}
export type WorkerOnMessageCallback = (message: Object) => void;
export type WorkerOnErrorCallback = (result: WorkerOnErrorCallbackResult) => void;
export class WorkerPostMessageOptions extends UTSObject {
    harmonySendable: boolean | null = null;
    transfer: (any[]) | null = null;
}
export interface Worker {
    onMessage(callback: WorkerOnMessageCallback): void;
    onError(callback: WorkerOnErrorCallback): void;
    postMessage(message: Object, options?: WorkerPostMessageOptions | null): void;
    terminate(): void;
}
type CreateWorker = (url: string) => Worker;
export class WorkerTaskImpl {
    private threadWorkerAlready: boolean = false;
    private messageQueue: Array<[
        Object,
        WorkerPostMessageOptions | null
    ]> = [];
    workerPort: ThreadWorkerGlobalScope = worker.workerPort;
    constructor() {
        this.workerPort.onmessage = (e) => {
            if (e.data === '__UNI_THREAD_WORKER_ALREADY__' && !this.threadWorkerAlready) {
                this.threadWorkerAlready = true;
                for (const ref of this.messageQueue) {
                    let message = ref[0], options = ref[1];
                    this.postMessage(message, options);
                }
                this.messageQueue = [];
                return;
            }
            this.onMessage(e.data);
        };
    }
    entry(): void { }
    onMessage(message: Object): void { }
    postMessage(message: Object, options: WorkerPostMessageOptions | null = null): void {
        if (message instanceof UTSJSONObject) {
            message = JSON.parse(JSON.stringify(message));
        }
        if (!this.threadWorkerAlready) {
            this.messageQueue.push([
                message,
                options
            ]);
            return;
        }
        if (options?.harmonySendable) {
            if (options?.transfer && options.transfer.length > 0) {
                this.workerPort?.postMessageWithSharedSendable(message, options.transfer as ArrayBuffer[]);
            }
            else {
                this.workerPort?.postMessageWithSharedSendable(message);
            }
            return;
        }
        else if (options?.transfer && options.transfer.length > 0) {
            this.workerPort?.postMessage(message, options.transfer as ArrayBuffer[]);
        }
        else {
            this.workerPort?.postMessage(message);
        }
    }
}
type $OnCallback = Function;
type $On = (eventName: string, callback: $OnCallback) => number;
type $OnceCallback = Function;
type $Once = (eventName: string, callback: $OnceCallback) => number;
type $Off = (eventName: string, callback?: Object | null) => void;
type $Emit = (eventName: string, ...args: Array<Object | null>) => void;
interface IUniEventEmitter {
    on: (eventName: string, callback: Function) => void;
    once: (eventName: string, callback: Function) => void;
    off: (eventName: string, callback?: Function | null) => void;
    emit: (eventName: string, ...args: (Object | undefined | null)[]) => void;
}
class ExitSuccess extends UTSObject {
    errMsg!: string;
}
type ExitErrorCode = 12001 | 12002 | 12003;
interface IExitError extends IUniError {
    errCode: ExitErrorCode;
}
type ExitFail = IExitError;
type ExitSuccessCallback = (res: ExitSuccess) => void;
type ExitFailCallback = (res: ExitFail) => void;
type ExitCompleteCallback = (res: Object) => void;
class ExitOptions extends UTSObject {
    success: ExitSuccessCallback | null = null;
    fail: ExitFailCallback | null = null;
    complete: ExitCompleteCallback | null = null;
}
type Exit = (options?: ExitOptions | null) => void;
export class LegacySaveFileSuccess extends UTSObject {
    savedFilePath!: string;
}
type LegacySaveFileSuccessCallback = (res: LegacySaveFileSuccess) => void;
export class LegacySaveFileFail extends UTSObject {
}
type LegacySaveFileFailCallback = (res: LegacySaveFileFail) => void;
type LegacySaveFileCompleteCallback = (res: Object) => void;
export class LegacySaveFileOptions extends UTSObject {
    tempFilePath!: string;
    success: LegacySaveFileSuccessCallback | null = null;
    fail: LegacySaveFileFailCallback | null = null;
    complete: LegacySaveFileCompleteCallback | null = null;
}
export class LegacyGetFileInfoSuccess extends UTSObject {
    digest!: string;
    size!: number;
}
type LegacyGetFileInfoSuccessCallback = (res: LegacyGetFileInfoSuccess) => void;
export class LegacyGetFileInfoFail extends UTSObject {
}
type LegacyGetFileInfoFailCallback = (res: LegacyGetFileInfoFail) => void;
type LegacyGetFileInfoCompleteCallback = (res: Object) => void;
export class LegacyGetFileInfoOptions extends UTSObject {
    filePath!: string;
    digestAlgorithm: string | null = null;
    success: LegacyGetFileInfoSuccessCallback | null = null;
    fail: LegacyGetFileInfoFailCallback | null = null;
    complete: LegacyGetFileInfoCompleteCallback | null = null;
}
export class LegacyGetSavedFileInfoSuccess extends UTSObject {
    size!: number;
    createTime!: number;
}
type LegacyGetSavedFileInfoSuccessCallback = (res: LegacyGetSavedFileInfoSuccess) => void;
export class LegacyGetSavedFileInfoFail extends UTSObject {
}
type LegacyGetSavedFileInfoFailCallback = (res: LegacyGetSavedFileInfoFail) => void;
type LegacyGetSavedFileInfoCompleteCallback = (res: Object) => void;
export class LegacyGetSavedFileInfoOptions extends UTSObject {
    filePath!: string;
    success: LegacyGetSavedFileInfoSuccessCallback | null = null;
    fail: LegacyGetSavedFileInfoFailCallback | null = null;
    complete: LegacyGetSavedFileInfoCompleteCallback | null = null;
}
export class LegacyRemoveSavedFileSuccess extends UTSObject {
}
type LegacyRemoveSavedFileSuccessCallback = (res: LegacyRemoveSavedFileSuccess) => void;
export class LegacyRemoveSavedFileFail extends UTSObject {
}
type LegacyRemoveSavedFileFailCallback = (res: LegacyRemoveSavedFileFail) => void;
type LegacyRemoveSavedFileCompleteCallback = (res: Object) => void;
export class LegacyRemoveSavedFileOptions extends UTSObject {
    filePath!: string;
    success: LegacyRemoveSavedFileSuccessCallback | null = null;
    fail: LegacyRemoveSavedFileFailCallback | null = null;
    complete: LegacyRemoveSavedFileCompleteCallback | null = null;
}
export class LegacySavedFileListItem extends UTSObject {
    filePath!: string;
    size!: number;
    createTime!: number;
}
export class LegacyGetSavedFileListSuccess extends UTSObject {
    fileList!: LegacySavedFileListItem[];
}
type LegacyGetSavedFileListSuccessCallback = (res: LegacyGetSavedFileListSuccess) => void;
export class LegacyGetSavedFileListFail extends UTSObject {
}
type LegacyGetSavedFileListFailCallback = (res: LegacyGetSavedFileListFail) => void;
type LegacyGetSavedFileListCompleteCallback = (res: Object) => void;
export class LegacyGetSavedFileListOptions extends UTSObject {
    success: LegacyGetSavedFileListSuccessCallback | null = null;
    fail: LegacyGetSavedFileListFailCallback | null = null;
    complete: LegacyGetSavedFileListCompleteCallback | null = null;
}
export type SaveFile = (options?: LegacySaveFileOptions | null) => void;
export type GetFileInfo = (options?: LegacyGetFileInfoOptions | null) => void;
export type GetSavedFileInfo = (options?: LegacyGetSavedFileInfoOptions | null) => void;
export type RemoveSavedFile = (options?: LegacyRemoveSavedFileOptions | null) => void;
export type GetSavedFileList = (options?: LegacyGetSavedFileListOptions | null) => void;
export class ReadFileSuccessResult extends UTSObject {
    data!: string | ArrayBuffer;
}
export class OpenFileSuccessResult extends UTSObject {
    fd!: string;
    errMsg!: string;
}
export class FileManagerSuccessResult extends UTSObject {
    errMsg!: string;
}
type FileManagerSuccessCallback = (res: FileManagerSuccessResult) => void;
type FileManagerFailCallback = (res: FileSystemManagerFail) => void;
type FileManagerCompleteCallback = (res: Object) => void;
type ReadFileSuccessCallback = (res: ReadFileSuccessResult) => void;
export class ReadFileOptions extends UTSObject {
    encoding: "ascii" | "base64" | "utf-8" | null = null;
    filePath!: string.URIString;
    success: ReadFileSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class WriteFileOptions extends UTSObject {
    filePath!: string.URIString;
    encoding: "ascii" | "base64" | "utf-8" | null = null;
    data!: string | ArrayBuffer;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class AppendFileOptions extends UTSObject {
    filePath!: string.URIString;
    encoding: "ascii" | "base64" | "utf-8" | null = null;
    data!: string | ArrayBuffer;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
type OpenFileSuccessCallback = (res: OpenFileSuccessResult) => void;
export class OpenFileOptions extends UTSObject {
    filePath!: string.URIString;
    flag!: "a" | "ax" | "a+" | "ax+" | "r" | "r+" | "w" | "wx" | "w+" | "wx+";
    success: OpenFileSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class OpenFileSyncOptions extends UTSObject {
    filePath!: string.URIString;
    flag!: "a" | "ax" | "a+" | "ax+" | "r" | "r+" | "w" | "wx" | "w+" | "wx+";
}
type UnLinkSuccessCallback = (res: FileManagerSuccessResult) => void;
export class UnLinkOptions extends UTSObject {
    filePath!: string.URIString;
    success: UnLinkSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
type MkDirSuccessCallback = (res: FileManagerSuccessResult) => void;
export class MkDirOptions extends UTSObject {
    dirPath!: string.URIString;
    recursive!: boolean;
    success: MkDirSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class RmDirOptions extends UTSObject {
    dirPath!: string.URIString;
    recursive!: boolean;
    success: MkDirSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class ReadDirSuccessResult extends UTSObject {
    files!: string[];
    errMsg!: string;
}
type ReadDirSuccessCallback = (res: ReadDirSuccessResult) => void;
export class ReadDirOptions extends UTSObject {
    dirPath!: string.URIString;
    success: ReadDirSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class AccessOptions extends UTSObject {
    path!: string.URIString;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class RenameOptions extends UTSObject {
    oldPath!: string.URIString;
    newPath!: string.URIString;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class CopyFileOptions extends UTSObject {
    srcPath!: string.URIString;
    destPath!: string.URIString;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class SaveFileOptions extends UTSObject {
    tempFilePath!: string.URIString;
    filePath: string.URIString | null = null;
    success: SaveFileSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
type SaveFileSuccessCallback = (res: SaveFileSuccessResult) => void;
export class SaveFileSuccessResult extends UTSObject {
    savedFilePath!: string;
}
export class GetFileInfoSuccessResult extends UTSObject {
    digest!: string;
    size!: number;
    errMsg!: string;
}
type GetFileInfoSuccessCallback = (res: GetFileInfoSuccessResult) => void;
export class GetFileInfoOptions extends UTSObject {
    filePath!: string.URIString;
    digestAlgorithm: "md5" | "sha1" | null = null;
    success: GetFileInfoSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export interface Stats {
    mode: number;
    size: number;
    lastAccessedTime: number;
    lastModifiedTime: number;
    mIsFile: boolean;
    isDirectory(): boolean;
    isFile(): boolean;
}
export class FileStats extends UTSObject {
    path!: string;
    stats!: Stats;
}
export class StatSuccessResult extends UTSObject {
    errMsg!: string;
    stats!: FileStats[];
}
type StatSuccessCallback = (res: StatSuccessResult) => void;
export class StatOptions extends UTSObject {
    path!: string.URIString;
    recursive!: boolean;
    success: StatSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class UnzipFileOptions extends UTSObject {
    zipFilePath!: string;
    targetPath!: string;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class GetSavedFileListResult extends UTSObject {
    fileList!: string[];
}
type GetSavedFileListCallback = (res: GetSavedFileListResult) => void;
export class GetSavedFileListOptions extends UTSObject {
    success: GetSavedFileListCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class TruncateFileOptions extends UTSObject {
    filePath!: string.URIString;
    length!: number;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
class ReadCompressedFileResult extends UTSObject {
    data!: string;
}
type ReadCompressedFileCallback = (res: ReadCompressedFileResult) => void;
export class ReadCompressedFileOptions extends UTSObject {
    filePath!: string.URIString;
    compressionAlgorithm!: "br";
    success: ReadCompressedFileCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class RemoveSavedFileOptions extends UTSObject {
    filePath!: string.URIString;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class WriteResult extends UTSObject {
    bytesWritten!: number;
    errMsg!: string;
}
type WriteCallback = (res: WriteResult) => void;
export class WriteOptions extends UTSObject {
    fd!: string;
    data!: string | ArrayBuffer;
    offset: number | null = null;
    length: number | null = null;
    position: number | null = null;
    encoding: "ascii" | "base64" | "utf-8" | null = null;
    success: WriteCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class WriteSyncOptions extends UTSObject {
    fd!: string;
    data!: string | ArrayBuffer;
    encoding: "ascii" | "base64" | "utf-8" | null = null;
    length: number | null = null;
    offset: number | null = null;
    position: number | null = null;
}
export class CloseOptions extends UTSObject {
    fd!: string;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class CloseSyncOptions extends UTSObject {
    fd!: string;
}
export class FStatSuccessResult extends UTSObject {
    stats!: Stats;
}
type FStatSuccessCallback = (res: FStatSuccessResult) => void;
export class FStatOptions extends UTSObject {
    fd!: string;
    success: FStatSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class FStatSyncOptions extends UTSObject {
    fd!: string;
}
export class FTruncateFileOptions extends UTSObject {
    fd!: string;
    length!: number;
    success: FileManagerSuccessCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class FTruncateFileSyncOptions extends UTSObject {
    fd!: string;
    length!: number;
}
class EntryItem extends UTSObject {
    path!: string;
    encoding: "ascii" | "base64" | "utf-8" | null = null;
}
export class EntriesResult extends UTSObject {
    entries!: Map<string, ZipFileItem>;
    result!: Map<string, ZipFileItem>;
    errMsg!: string;
}
export class ZipFileItem extends UTSObject {
    data: string | ArrayBuffer | null = null;
    errMsg!: string;
}
type ReadZipEntryCallback = (res: EntriesResult) => void;
export class ReadZipEntryOptions extends UTSObject {
    filePath!: string.URIString;
    encoding: "ascii" | "base64" | "utf-8" | null = null;
    entries: EntryItem[] | null = null;
    success: ReadZipEntryCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    complete: FileManagerCompleteCallback | null = null;
}
export class ReadSuccessCallbackResult extends UTSObject {
    arrayBuffer!: ArrayBuffer;
    bytesRead!: number;
    errMsg!: string;
}
type ReadSuccessCallback = (result: ReadSuccessCallbackResult) => void;
export class ReadOption extends UTSObject {
    arrayBuffer!: ArrayBuffer;
    fd!: string;
    length: number | null = null;
    offset: number | null = null;
    position: number | null = null;
    complete: FileManagerCompleteCallback | null = null;
    fail: FileManagerFailCallback | null = null;
    success: ReadSuccessCallback | null = null;
}
export class ReadSyncOption extends UTSObject {
    arrayBuffer!: ArrayBuffer;
    fd!: string;
    length: number | null = null;
    offset: number | null = null;
    position: number | null = null;
}
export class ReadResult extends UTSObject {
    arrayBuffer!: ArrayBuffer;
    bytesRead!: number;
}
export interface FileSystemManager {
    access(options: AccessOptions): void;
    accessSync(path: string): void;
    appendFile(options: AppendFileOptions): void;
    appendFileSync(filePath: string, data: string | ArrayBuffer, encoding?: string): void;
    close(options: CloseOptions): void;
    closeSync(options: CloseSyncOptions): void;
    copyFile(options: CopyFileOptions): void;
    copyFileSync(srcPath: string, destPath: string): void;
    fstat(options: FStatOptions): void;
    fstatSync(options: FStatSyncOptions): Stats;
    ftruncate(options: FTruncateFileOptions): void;
    ftruncateSync(options: FTruncateFileSyncOptions): void;
    getFileInfo(options: GetFileInfoOptions): void;
    getSavedFileList(options: GetSavedFileListOptions): void;
    mkdir(options: MkDirOptions): void;
    mkdirSync(dirPath: string, recursive: boolean): void;
    open(options: OpenFileOptions): void;
    openSync(options: OpenFileSyncOptions): string;
    readFile(options: ReadFileOptions): void;
    readFileSync(filePath: string, encoding?: string): string | ArrayBuffer;
    read(option: ReadOption): void;
    readSync(option: ReadSyncOption): ReadResult;
    readdir(options: ReadDirOptions): void;
    readdirSync(dirPath: string): string[] | null;
    readZipEntry(options: ReadZipEntryOptions): void;
    rmdir(options: RmDirOptions): void;
    rmdirSync(dirPath: string, recursive: boolean): void;
    rename(options: RenameOptions): void;
    renameSync(oldPath: string, newPath: string): void;
    removeSavedFile(options: RemoveSavedFileOptions): void;
    readCompressedFile(options: ReadCompressedFileOptions): void;
    readCompressedFileSync(filePath: string, compressionAlgorithm: string): string;
    saveFile(options: SaveFileOptions): void;
    saveFileSync(tempFilePath: string, filePath: string | null): string;
    stat(options: StatOptions): void;
    statSync(path: string, recursive: boolean): FileStats[];
    truncate(options: TruncateFileOptions): void;
    truncateSync(filePath: string, length?: number): void;
    unlink(options: UnLinkOptions): void;
    unlinkSync(filePath: string): void;
    unzip(options: UnzipFileOptions): void;
    writeFile(options: WriteFileOptions): void;
    writeFileSync(filePath: string, data: string | ArrayBuffer, encoding?: string): void;
    write(options: WriteOptions): void;
    writeSync(options: WriteSyncOptions): WriteResult;
}
type GetFileSystemManager = () => FileSystemManager;
type FileSystemManagerErrorCode = 1200002 | 1300002 | 1300013 | 1300021 | 1300022 | 1300066 | 1301003 | 1301005 | 1300201 | 1300202 | 1301111 | 1302003 | 1300009 | 1300010 | 1300011 | 1300012 | 1300015 | 1300014 | 1300016 | 1300017 | 1300018 | 1300019 | 1300020 | 1300033;
export type FileSystemManagerFail = IFileSystemManagerFail;
export interface IFileSystemManagerFail extends IUniError {
    errCode: FileSystemManagerErrorCode;
}
interface CallBack {
    success?: Function | null;
    fail?: Function | null;
    complete?: Function | null;
}
type ModeReflect = Record<string, string>;
type BaseType = number | string | boolean | null | undefined;
type DataType = BaseType | Object | Function | ArrayBuffer | Array<BaseType>;
interface CustomValidReturn {
    isValid: false;
    err: IFileSystemManagerFail;
}
interface CustomValidReturnValid {
    isValid: true;
}
interface ObtainUpperPathReturn {
    index: number;
    upperPath: string;
}
interface CheckFd {
    isValid: true;
    fd: number;
}
interface CheckFdErr {
    isValid: false;
    fd: number;
    err: IFileSystemManagerFail;
}
interface CheckEncodingReturn {
    isValid: boolean;
    errMsg: string;
}
interface FileSystemManagerApiError extends ApiError {
    errMsg: string;
}
type _FLAG = "a" | "ax" | "a+" | "ax+" | "r" | "r+" | "w" | "wx" | "w+" | "wx+";
type GetAppAuthorizeSetting = () => GetAppAuthorizeSettingResult;
class GetAppAuthorizeSettingResult extends UTSObject {
    albumAuthorized!: 'authorized' | 'denied' | 'not determined' | 'config error';
    bluetoothAuthorized!: 'authorized' | 'denied' | 'not determined' | 'config error';
    cameraAuthorized!: 'authorized' | 'denied' | 'not determined' | 'config error';
    locationAuthorized!: 'authorized' | 'denied' | 'not determined' | 'config error';
    locationAccuracy: 'reduced' | 'full' | 'unsupported' | null = null;
    locationReducedAccuracy: boolean | null = null;
    microphoneAuthorized!: 'authorized' | 'denied' | 'not determined' | 'config error';
    notificationAuthorized!: 'authorized' | 'denied' | 'not determined' | 'config error';
    notificationAlertAuthorized: 'authorized' | 'denied' | 'not determined' | 'config error' | null = null;
    notificationBadgeAuthorized: 'authorized' | 'denied' | 'not determined' | 'config error' | null = null;
    notificationSoundAuthorized: 'authorized' | 'denied' | 'not determined' | 'config error' | null = null;
    phoneCalendarAuthorized: 'authorized' | 'denied' | 'not determined' | 'config error' | null = null;
    readPhoneCalendarAuthorized: 'authorized' | 'denied' | 'not determined' | 'config error' | null = null;
    writePhoneCalendarAuthorized: 'authorized' | 'denied' | 'not determined' | null = null;
    pasteboardAuthorized: 'authorized' | 'denied' | 'not determined' | null = null;
}
type LocationAccuracy = 'reduced' | 'full' | 'unsupported';
class GetAppBaseInfoOptions extends UTSObject {
    filter!: Array<string>;
}
export class GetAppBaseInfoResult extends UTSObject {
    appId: string | null = null;
    appName: string | null = null;
    appVersion: string | null = null;
    appVersionCode: string | null = null;
    appLanguage: string | null = null;
    language: string | null = null;
    version: string | null = null;
    appWgtVersion: string | null = null;
    hostLanguage: string | null = null;
    hostVersion: string | null = null;
    hostName: string | null = null;
    hostPackageName: string | null = null;
    hostSDKVersion: string | null = null;
    hostTheme: string | null = null;
    isUniAppX: boolean | null = null;
    uniCompileVersion: string | null = null;
    uniCompilerVersion: string | null = null;
    uniPlatform: 'app' | 'web' | 'mp-weixin' | 'mp-alipay' | 'mp-baidu' | 'mp-toutiao' | 'mp-lark' | 'mp-qq' | 'mp-kuaishou' | 'mp-jd' | 'mp-360' | 'quickapp-webview' | 'quickapp-webview-union' | 'quickapp-webview-huawei' | null = null;
    uniRuntimeVersion: string | null = null;
    uniCompileVersionCode: number | null = null;
    uniCompilerVersionCode: number | null = null;
    uniRuntimeVersionCode: number | null = null;
    packageName: string | null = null;
    bundleName: string | null = null;
    bundleId: string | null = null;
    signature: string | null = null;
    appTheme: 'light' | 'dark' | 'auto' | null = null;
    channel: string | null = null;
}
export type GetAppBaseInfo = (options?: GetAppBaseInfoOptions | null) => GetAppBaseInfoResult;
interface IAppBaseInfoAppVersion {
    name: string;
    code: string;
}
type GetBackgroundAudioManager = () => BackgroundAudioManager;
interface BackgroundAudioManager {
    duration: number;
    currentTime: number;
    paused: boolean;
    src: string;
    startTime: number;
    buffered: number;
    title: string;
    epname: string;
    singer: string;
    coverImgUrl: string;
    webUrl: string;
    protocol: string;
    playbackRate?: number;
    play(): void;
    pause(): void;
    seek(position: number): void;
    stop(): void;
    onCanplay(callback: (result: Object) => void): void;
    onPlay(callback: (result: Object) => void): void;
    onPause(callback: (result: Object) => void): void;
    onStop(callback: (result: Object) => void): void;
    onEnded(callback: (result: Object) => void): void;
    onSeeking(callback: (result: Object) => void): void;
    onSeeked(callback: (result: Object) => void): void;
    onTimeUpdate(callback: (result: Object) => void): void;
    onPrev(callback: (result: Object) => void): void;
    onNext(callback: (result: Object) => void): void;
    onError(callback: (result: ICreateBackgroundAudioFail) => void): void;
    onWaiting(callback: (result: Object) => void): void;
}
type CreateBackgroundAudioErrorCode = 1107601 | 1107602 | 1107603 | 1107604 | 1107605 | 1107609;
interface ICreateBackgroundAudioFail extends IUniError {
    errCode: CreateBackgroundAudioErrorCode;
}
interface TempAbilityInfo {
    bundleName: string;
    name: string;
}
class GetDeviceInfoOptions extends UTSObject {
    filter!: Array<string>;
}
export class GetDeviceInfoResult extends UTSObject {
    brand: string | null = null;
    deviceBrand: string | null = null;
    deviceId: string | null = null;
    model: string | null = null;
    deviceModel: string | null = null;
    deviceType: 'phone' | 'pad' | 'tv' | 'watch' | 'pc' | 'undefined' | 'car' | 'vr' | 'appliance' | null = null;
    deviceOrientation: string | null = null;
    devicePixelRatio: number | null = null;
    system: string | null = null;
    platform: 'ios' | 'android' | 'harmonyos' | 'mac' | 'windows' | 'linux' | null = null;
    isRoot: boolean | null = null;
    isSimulator: boolean | null = null;
    isUSBDebugging: boolean | null = null;
    osName: 'ios' | 'android' | 'harmonyos' | 'macos' | 'windows' | 'linux' | null = null;
    osVersion: string | null = null;
    osLanguage: string | null = null;
    osTheme: 'light' | 'dark' | null = null;
    osAndroidAPILevel: number | null = null;
    osHarmonySDKAPIVersion: number | null = null;
    osHarmonyDisplayVersion: string | null = null;
    romName: string | null = null;
    romVersion: string | null = null;
}
export type GetDeviceInfo = (options?: GetDeviceInfoOptions | null) => GetDeviceInfoResult;
type GetNetworkType = (options: GetNetworkTypeOptions) => void;
class GetNetworkTypeSuccess extends UTSObject {
    networkType!: string;
}
type GetNetworkTypeSuccessCallback = (result: GetNetworkTypeSuccess) => void;
type GetNetworkTypeFail = UniError;
type GetNetworkTypeFailCallback = (result: GetNetworkTypeFail) => void;
type GetNetworkTypeComplete = Object;
type GetNetworkTypeCompleteCallback = (result: GetNetworkTypeComplete) => void;
class GetNetworkTypeOptions extends UTSObject {
    success: GetNetworkTypeSuccessCallback | null = null;
    fail: GetNetworkTypeFailCallback | null = null;
    complete: GetNetworkTypeCompleteCallback | null = null;
}
class OnNetworkStatusChangeCallbackResult extends UTSObject {
    isConnected!: boolean;
    networkType!: string;
}
type OnNetworkStatusChangeCallback = (result: OnNetworkStatusChangeCallbackResult) => void;
type OnNetworkStatusChange = (listener: OnNetworkStatusChangeCallback) => number;
type OffNetworkStatusChange = (listener?: number | OnNetworkStatusChangeCallback | null) => void;
export class GetProviderSuccess extends UTSObject {
    service!: 'payment' | 'oauth' | 'share';
    provider!: string[];
    providers!: UniProvider[];
}
export class GetProviderSyncSuccess extends UTSObject {
    service!: 'payment' | 'location' | 'oauth';
    providerIds!: string[];
    providerObjects!: UniProvider[];
}
export type GetProviderSync = (options: GetProviderSyncOptions) => GetProviderSyncSuccess;
export class GetProviderSyncOptions extends UTSObject {
    service!: 'payment' | 'location' | 'oauth';
}
type GetProviderSuccessCallback = (result: GetProviderSuccess) => void;
type GetProviderFail = IGetProviderFail;
type GetProviderFailCallback = (result: GetProviderFail) => void;
type GetProviderComplete = Object;
type GetProviderCompleteCallback = (result: GetProviderComplete) => void;
export class GetProviderOptions extends UTSObject {
    service!: 'payment' | 'oauth';
    success: GetProviderSuccessCallback | null = null;
    fail: GetProviderFailCallback | null = null;
    complete: GetProviderCompleteCallback | null = null;
}
export type GetProvider = (options: GetProviderOptions) => void;
type ProviderErrorCode = 110600;
interface IGetProviderFail extends IUniError {
    errCode: ProviderErrorCode;
}
export type GetSystemInfo = (options: GetSystemInfoOptions) => void;
export type GetSystemInfoSync = () => GetSystemInfoResult;
export type GetWindowInfo = () => GetWindowInfoResult;
export class SafeArea extends UTSObject {
    left!: number;
    right!: number;
    top!: number;
    bottom!: number;
    width!: number;
    height!: number;
}
export class SafeAreaInsets extends UTSObject {
    left!: number;
    right!: number;
    top!: number;
    bottom!: number;
}
export class GetSystemInfoResult extends UTSObject {
    SDKVersion!: string;
    appId!: string;
    appLanguage!: string;
    appName!: string;
    appVersion!: string;
    appVersionCode!: string;
    appWgtVersion: string | null = null;
    brand!: string;
    browserName!: string;
    browserVersion!: string;
    deviceId!: string;
    deviceBrand!: string;
    deviceModel!: string;
    deviceType!: 'phone' | 'pad' | 'tv' | 'watch' | 'pc' | 'undefined' | 'car' | 'vr' | 'appliance';
    devicePixelRatio!: number;
    deviceOrientation!: 'portrait' | 'landscape';
    language!: string;
    model: string | null = null;
    osName!: 'ios' | 'android' | 'harmonyos' | 'macos' | 'windows' | 'linux';
    osVersion!: string;
    osLanguage!: string;
    osTheme: 'light' | 'dark' | null = null;
    pixelRatio!: number;
    platform!: 'ios' | 'android' | 'harmonyos' | 'mac' | 'windows' | 'linux';
    screenWidth!: number;
    screenHeight!: number;
    statusBarHeight!: number;
    system!: string;
    safeArea!: SafeArea;
    safeAreaInsets!: SafeAreaInsets;
    ua!: string;
    uniCompileVersion!: string;
    uniCompilerVersion!: string;
    uniPlatform!: 'app' | 'web' | 'mp-weixin' | 'mp-alipay' | 'mp-baidu' | 'mp-toutiao' | 'mp-lark' | 'mp-qq' | 'mp-kuaishou' | 'mp-jd' | 'mp-360' | 'quickapp-webview' | 'quickapp-webview-union' | 'quickapp-webview-huawei';
    uniRuntimeVersion!: string;
    uniCompileVersionCode!: number;
    uniCompilerVersionCode!: number;
    uniRuntimeVersionCode!: number;
    version!: string;
    romName!: string;
    romVersion!: string;
    windowWidth!: number;
    windowHeight!: number;
    windowTop!: number;
    windowBottom!: number;
    osAndroidAPILevel: number | null = null;
    osHarmonySDKAPIVersion: number | null = null;
    osHarmonyDisplayVersion: string | null = null;
    appTheme: 'light' | 'dark' | 'auto' | null = null;
    hostTheme: 'light' | 'dark' | null = null;
    hostVersion: string | null = null;
    hostLanguage: string | null = null;
    hostName: string | null = null;
    hostSDKVersion: string | null = null;
    hostFontSizeSetting: number | null = null;
}
type GetSystemInfoSuccessCallback = (result: GetSystemInfoResult) => void;
type GetSystemInfoFail = UniError;
type GetSystemInfoFailCallback = (result: GetSystemInfoFail) => void;
type GetSystemInfoComplete = Object;
type GetSystemInfoCompleteCallback = (result: GetSystemInfoComplete) => void;
export class GetSystemInfoOptions extends UTSObject {
    success: GetSystemInfoSuccessCallback | null = null;
    fail: GetSystemInfoFailCallback | null = null;
    complete: GetSystemInfoCompleteCallback | null = null;
}
export class GetWindowInfoResult extends UTSObject {
    pixelRatio!: number;
    screenWidth!: number;
    screenHeight!: number;
    windowWidth!: number;
    windowHeight!: number;
    statusBarHeight!: number;
    windowTop!: number;
    windowBottom!: number;
    safeArea!: SafeArea;
    safeAreaInsets!: SafeAreaInsets;
    screenTop!: number;
}
interface ISystemInfoAppVersion {
    name: string;
    code: string;
}
class GetSystemSettingResult extends UTSObject {
    bluetoothEnabled: boolean | null = null;
    bluetoothError: string | null = null;
    locationEnabled!: boolean;
    wifiEnabled: boolean | null = null;
    wifiError: string | null = null;
    deviceOrientation!: 'portrait' | 'landscape';
}
type GetSystemSetting = () => GetSystemSettingResult;
export class HideKeyboardSuccess extends UTSObject {
}
export class HideKeyboardFail extends UTSObject {
}
type HideKeyboardSuccessCallback = (res: HideKeyboardSuccess) => void;
type HideKeyboardFailCallback = (res: HideKeyboardFail) => void;
type HideKeyboardCompleteCallback = (res: Object) => void;
export class HideKeyboardOptions extends UTSObject {
    success: HideKeyboardSuccessCallback | null = null;
    fail: HideKeyboardFailCallback | null = null;
    complete: HideKeyboardCompleteCallback | null = null;
}
type HideKeyboard = (options?: HideKeyboardOptions | null) => void;
export type LocationErrorCode = 1505005 | 1505021 | 1505022 | 1505023 | 1505024 | 1505025 | 1505026 | 1505003 | 1505004 | 1505600 | 1505601 | 1505602 | 1505603 | 1505604 | 1505700 | 1505701 | 1505800 | 1505605 | 1505607 | 1505608 | 1505702;
export interface IGetLocationFail extends IUniError {
    errCode: LocationErrorCode;
}
export type GetLocationFail = IGetLocationFail;
export type GetLocation = (options: GetLocationOptions) => void;
export class GetLocationSuccess extends UTSObject {
    latitude!: number;
    longitude!: number;
    speed!: number;
    accuracy!: number;
    altitude!: number;
    verticalAccuracy!: number;
    horizontalAccuracy!: number;
    address: string | null = null;
}
type GetLocationSuccessCallback = (result: GetLocationSuccess) => void;
type GetLocationFailCallback = (result: GetLocationFail) => void;
type GetLocationComplete = Object;
type GetLocationCompleteCallback = (result: GetLocationComplete) => void;
export class GetLocationOptions extends UTSObject {
    provider: string | null = null;
    type: "wgs84" | "gcj02" | null = null;
    altitude: boolean | null = null;
    geocode: boolean | null = null;
    highAccuracyExpireTime: number | null = null;
    isHighAccuracy: boolean | null = null;
    success: GetLocationSuccessCallback | null = null;
    fail: GetLocationFailCallback | null = null;
    complete: GetLocationCompleteCallback | null = null;
}
export class StartLocationUpdateSuccess extends UTSObject {
}
type StartLocationUpdateSuccessCallback = (result: StartLocationUpdateSuccess) => void;
type StartLocationUpdateFailCallback = (result: IGetLocationFail) => void;
type StartLocationUpdateComplete = Object;
type StartLocationUpdateCompleteCallback = (result: StartLocationUpdateComplete) => void;
export type StartLocationUpdateOptionsType = "wgs84" | "gcj02";
export class StartLocationUpdateOptions extends UTSObject {
    provider: string | null = null;
    type: StartLocationUpdateOptionsType | null = null;
    success: StartLocationUpdateSuccessCallback | null = null;
    fail: StartLocationUpdateFailCallback | null = null;
    complete: StartLocationUpdateCompleteCallback | null = null;
}
export type StartLocationUpdate = (options: StartLocationUpdateOptions) => void;
export class StopLocationUpdateSuccess extends UTSObject {
}
type StopLocationUpdateSuccessCallback = (result: StopLocationUpdateSuccess) => void;
type StopLocationUpdateFailCallback = (result: IGetLocationFail) => void;
type StopLocationUpdateComplete = Object;
type StopLocationUpdateCompleteCallback = (result: StopLocationUpdateComplete) => void;
export class StopLocationUpdateOptions extends UTSObject {
    success: StopLocationUpdateSuccessCallback | null = null;
    fail: StopLocationUpdateFailCallback | null = null;
    complete: StopLocationUpdateCompleteCallback | null = null;
}
export type StopLocationUpdate = (options: StopLocationUpdateOptions) => void;
export type OnLocationChangeResult = GetLocationSuccess;
export type OnLocationChangeCallback = (res: OnLocationChangeResult) => void;
type OnLocationChange = (listener: OnLocationChangeCallback) => number;
type OffLocationChange = (listener?: number | OnLocationChangeCallback | null) => void;
export type OnLocationChangeErrorCallback = (listener: IGetLocationFail) => void;
type OnLocationChangeError = (listener: OnLocationChangeErrorCallback) => number;
type OffLocationChangeError = (listener?: number | OnLocationChangeErrorCallback | null) => void;
export type StartLocationUpdateBackgroundSuccess = StartLocationUpdateSuccess;
type StartLocationUpdateBackgroundSuccessCallback = (result: StartLocationUpdateBackgroundSuccess) => void;
type StartLocationUpdateBackgroundFailCallback = (result: IGetLocationFail) => void;
type StartLocationUpdateBackgroundComplete = Object;
type StartLocationUpdateBackgroundCompleteCallback = (result: StartLocationUpdateBackgroundComplete) => void;
type StartLocationUpdateBackgroundOptionsType = "wgs84" | "gcj02";
export class StartLocationUpdateBackgroundOptions extends UTSObject {
    provider: string | null = null;
    type: StartLocationUpdateBackgroundOptionsType | null = null;
    success: StartLocationUpdateBackgroundSuccessCallback | null = null;
    fail: StartLocationUpdateBackgroundFailCallback | null = null;
    complete: StartLocationUpdateBackgroundCompleteCallback | null = null;
}
export type StartLocationUpdateBackground = (options: StartLocationUpdateBackgroundOptions) => void;
export interface UniLocationProvider extends UniProvider {
    getLocation(options: GetLocationOptions): void;
    startLocationUpdate(options: StartLocationUpdateOptions): void;
    stopLocationUpdate(options: StopLocationUpdateOptions): void;
    onLocationChange(listener: OnLocationChangeCallback): number;
    startLocationUpdateBackground(options: StartLocationUpdateBackgroundOptions): void;
    onLocationChangeError(listener: OnLocationChangeErrorCallback): number;
}
interface ILocationEventEmitter<T = Object> {
    on: (eventName: string, callback: Function) => void;
    once: (eventName: string, callback: Function) => void;
    off: (eventName: string, callback?: Function | null) => void;
    emit: (eventName: string, ...args: (T | undefined | null)[]) => void;
}
export type MakePhoneCall = (options: MakePhoneCallOptions) => void;
export class MakePhoneCallSuccess extends UTSObject {
}
type MakePhoneCallSuccessCallback = (result: MakePhoneCallSuccess) => void;
export type MakePhoneCallErrorCode = 1500601 | 1500602 | 1500603;
interface IMakePhoneCallError extends IUniError {
    errCode: MakePhoneCallErrorCode;
}
type MakePhoneCallFail = IMakePhoneCallError;
type MakePhoneCallFailCallback = (result: MakePhoneCallFail) => void;
type MakePhoneCallComplete = Object;
type MakePhoneCallCompleteCallback = (result: MakePhoneCallComplete) => void;
export class MakePhoneCallOptions extends UTSObject {
    phoneNumber!: string;
    success: MakePhoneCallSuccessCallback | null = null;
    fail: MakePhoneCallFailCallback | null = null;
    complete: MakePhoneCallCompleteCallback | null = null;
}
type MediaOrientation = 'up' | 'down' | 'left' | 'right' | 'up-mirrored' | 'down-mirrored' | 'left-mirrored' | 'right-mirrored';
type MediaErrorCode = 1101001 | 1101002 | 1101003 | 1101004 | 1101005 | 1101006 | 1101007 | 1101008 | 1101009 | 1101010;
interface IMediaError extends IUniError {
    errCode: MediaErrorCode;
}
export class ChooseImageTempFile extends UTSObject {
    path!: string;
    size!: number;
    name: string | null = null;
    type: string | null = null;
}
export class ChooseImageSuccess extends UTSObject {
    errSubject!: string;
    errMsg!: string;
    tempFilePaths!: Array<string>;
    tempFiles!: ChooseImageTempFile[];
}
export type ChooseImageFail = IMediaError;
export type ChooseImageSuccessCallback = (callback: ChooseImageSuccess) => void;
export type ChooseImageFailCallback = (callback: ChooseImageFail) => void;
export type ChooseImageCompleteCallback = (callback: Object) => void;
export class ChooseImageCropOptions extends UTSObject {
    width!: number;
    height!: number;
    quality: (number) | null = null;
    resize: (boolean) | null = null;
}
export type ChooseImagePageOrientation = "auto" | "portrait" | "landscape";
export type ChooseImageAlbumMode = "custom" | "system";
export class ChooseImageOptions extends UTSObject {
    pageOrientation: ChooseImagePageOrientation | null = null;
    albumMode: ChooseImageAlbumMode | null = null;
    count: (number) | null = null;
    sizeType: (string[]) | null = null;
    sourceType: (string[]) | null = null;
    extension: (string[]) | null = null;
    crop: (ChooseImageCropOptions) | null = null;
    success: (ChooseImageSuccessCallback) | null = null;
    fail: (ChooseImageFailCallback) | null = null;
    complete: (ChooseImageCompleteCallback) | null = null;
}
export type ChooseImage = (options: ChooseImageOptions) => void;
export class PreviewImageSuccess extends UTSObject {
    errSubject!: string;
    errMsg!: string;
}
class LongPressActionsSuccessResult extends UTSObject {
    tapIndex!: number;
    index!: number;
}
type LongPressActionsFailResult = IMediaError;
class LongPressActionsOptions extends UTSObject {
    itemList!: string[];
    itemColor: string | null = null;
    success: ((result: LongPressActionsSuccessResult) => void) | null = null;
    fail: ((result: LongPressActionsFailResult) => void) | null = null;
    complete: ((result: Object) => void) | null = null;
}
export type PreviewImageFail = IMediaError;
export type PreviewImageSuccessCallback = (callback: PreviewImageSuccess) => void;
export type PreviewImageFailCallback = (callback: PreviewImageFail) => void;
export type PreviewImageCompleteCallback = ChooseImageCompleteCallback;
export class PreviewImageOptions extends UTSObject {
    current: any | null = null;
    urls!: Array<string.ImageURIString>;
    showmenu: boolean | null = null;
    indicator: 'default' | 'number' | 'none' | null = null;
    loop: boolean | null = null;
    longPressActions: LongPressActionsOptions | null = null;
    success: (PreviewImageSuccessCallback) | null = null;
    fail: (PreviewImageFailCallback) | null = null;
    complete: (PreviewImageCompleteCallback) | null = null;
}
export type PreviewImage = (options: PreviewImageOptions) => void;
export type ClosePreviewImage = (options: ClosePreviewImageOptions) => void;
export class ClosePreviewImageSuccess extends UTSObject {
    errMsg!: string;
}
export type ClosePreviewImageFail = IMediaError;
export type ClosePreviewImageSuccessCallback = (callback: ClosePreviewImageSuccess) => void;
export type ClosePreviewImageFailCallback = (callback: ClosePreviewImageFail) => void;
export type ClosePreviewImageCompleteCallback = ChooseImageCompleteCallback;
export class ClosePreviewImageOptions extends UTSObject {
    success: (ClosePreviewImageSuccessCallback) | null = null;
    fail: (ClosePreviewImageFailCallback) | null = null;
    complete: (ClosePreviewImageCompleteCallback) | null = null;
}
export type GetImageInfo = (options: GetImageInfoOptions) => void;
export class GetImageInfoSuccess extends UTSObject {
    width!: number;
    height!: number;
    path!: string;
    orientation: MediaOrientation | null = null;
    type: string | null = null;
}
export type GetImageInfoFail = IMediaError;
export type GetImageInfoSuccessCallback = (callback: GetImageInfoSuccess) => void;
export type GetImageInfoFailCallback = (callback: GetImageInfoFail) => void;
export type GetImageInfoCompleteCallback = ChooseImageCompleteCallback;
export class GetImageInfoOptions extends UTSObject {
    src!: string.ImageURIString;
    success: (GetImageInfoSuccessCallback) | null = null;
    fail: (GetImageInfoFailCallback) | null = null;
    complete: (GetImageInfoCompleteCallback) | null = null;
}
export type SaveImageToPhotosAlbum = (options: SaveImageToPhotosAlbumOptions) => void;
export class SaveImageToPhotosAlbumSuccess extends UTSObject {
    path!: string;
}
export type SaveImageToPhotosAlbumFail = IMediaError;
export type SaveImageToPhotosAlbumSuccessCallback = (callback: SaveImageToPhotosAlbumSuccess) => void;
export type SaveImageToPhotosAlbumFailCallback = (callback: SaveImageToPhotosAlbumFail) => void;
export type SaveImageToPhotosAlbumCompleteCallback = ChooseImageCompleteCallback;
export class SaveImageToPhotosAlbumOptions extends UTSObject {
    filePath!: string.ImageURIString;
    success: (SaveImageToPhotosAlbumSuccessCallback) | null = null;
    fail: (SaveImageToPhotosAlbumFailCallback) | null = null;
    complete: (SaveImageToPhotosAlbumCompleteCallback) | null = null;
}
export type CompressImage = (options: CompressImageOptions) => void;
export class CompressImageSuccess extends UTSObject {
    tempFilePath!: string;
}
export type CompressImageFail = IMediaError;
export type CompressImageSuccessCallback = (callback: CompressImageSuccess) => void;
export type CompressImageFailCallback = (callback: CompressImageFail) => void;
export type CompressImageCompleteCallback = ChooseImageCompleteCallback;
export class CompressImageOptions extends UTSObject {
    src!: string.ImageURIString;
    quality: number | null = null;
    rotate: number | null = null;
    width: string | null = null;
    height: string | null = null;
    compressedHeight: number | null = null;
    compressedWidth: number | null = null;
    success: (CompressImageSuccessCallback) | null = null;
    fail: (CompressImageFailCallback) | null = null;
    complete: (CompressImageCompleteCallback) | null = null;
}
export class ChooseVideoSuccess extends UTSObject {
    tempFilePath!: string;
    duration!: number;
    size!: number;
    height!: number;
    width!: number;
}
export type ChooseVideoFail = IMediaError;
export type ChooseVideoSuccessCallback = (callback: ChooseVideoSuccess) => void;
export type ChooseVideoFailCallback = (callback: ChooseVideoFail) => void;
export type ChooseVideoCompleteCallback = ChooseImageCompleteCallback;
export type ChooseVideoPageOrientation = ChooseImagePageOrientation;
export type ChooseVideoAlbumMode = ChooseImageAlbumMode;
export class ChooseVideoOptions extends UTSObject {
    pageOrientation: ChooseVideoPageOrientation | null = null;
    albumMode: ChooseVideoAlbumMode | null = null;
    sourceType: (string[]) | null = null;
    compressed: boolean | null = true;
    maxDuration: number | null = null;
    camera: 'front' | 'back' | null = null;
    extension: (string[]) | null = null;
    success: (ChooseVideoSuccessCallback) | null = null;
    fail: (ChooseVideoFailCallback) | null = null;
    complete: (ChooseVideoCompleteCallback) | null = null;
}
export type ChooseVideo = (options: ChooseVideoOptions) => void;
export class GetVideoInfoSuccess extends UTSObject {
    orientation: MediaOrientation | null = null;
    type: string | null = null;
    duration!: number;
    size!: number;
    height!: number;
    width!: number;
    fps: number | null = null;
    bitrate: number | null = null;
    thumbTempFilePath: string | null = null;
    byteSize: number | null = null;
}
export type GetVideoInfoFail = IMediaError;
export type GetVideoInfoSuccessCallback = (callback: GetVideoInfoSuccess) => void;
export type GetVideoInfoFailCallback = (callback: GetVideoInfoFail) => void;
export type GetVideoInfoCompleteCallback = ChooseImageCompleteCallback;
export class GetVideoInfoOptions extends UTSObject {
    src!: string.VideoURIString;
    success: (GetVideoInfoSuccessCallback) | null = null;
    fail: (GetVideoInfoFailCallback) | null = null;
    complete: (GetVideoInfoCompleteCallback) | null = null;
}
export type GetVideoInfo = (options: GetVideoInfoOptions) => void;
export class SaveVideoToPhotosAlbumSuccess extends UTSObject {
}
export type SaveVideoToPhotosAlbumFail = IMediaError;
export type SaveVideoToPhotosAlbumSuccessCallback = (callback: SaveVideoToPhotosAlbumSuccess) => void;
export type SaveVideoToPhotosAlbumFailCallback = (callback: SaveVideoToPhotosAlbumFail) => void;
export type SaveVideoToPhotosAlbumCompleteCallback = ChooseImageCompleteCallback;
export class SaveVideoToPhotosAlbumOptions extends UTSObject {
    filePath!: string.VideoURIString;
    success: (SaveVideoToPhotosAlbumSuccessCallback) | null = null;
    fail: (SaveVideoToPhotosAlbumFailCallback) | null = null;
    complete: (SaveVideoToPhotosAlbumCompleteCallback) | null = null;
}
export type SaveVideoToPhotosAlbum = (options: SaveVideoToPhotosAlbumOptions) => void;
export class CompressVideoSuccess extends UTSObject {
    tempFilePath!: string;
    size!: number;
    byteSize: number | null = null;
}
export type CompressVideoFail = IMediaError;
export type CompressVideoSuccessCallback = (callback: CompressVideoSuccess) => void;
export type CompressVideoFailCallback = (callback: CompressVideoFail) => void;
export type CompressVideoCompleteCallback = ChooseImageCompleteCallback;
export class CompressVideoOptions extends UTSObject {
    src!: string.VideoURIString;
    quality: string | null = null;
    bitrate: number | null = null;
    fps: number | null = null;
    resolution: number | null = null;
    success: (CompressVideoSuccessCallback) | null = null;
    fail: (CompressVideoFailCallback) | null = null;
    complete: (CompressVideoCompleteCallback) | null = null;
}
export type CompressVideo = (options: CompressVideoOptions) => void;
export type ChooseFile = (options: ChooseFileOptions) => void;
export class ChooseFileSuccess extends UTSObject {
    tempFilePaths!: string[];
    tempFiles!: ChooseFileTempFile[];
}
export class ChooseFileTempFile extends UTSObject {
    name!: string;
    path!: string;
    size!: number;
    type!: 'video' | 'image' | 'audio' | 'file';
}
export type ChooseFileSuccessCallback = (result: ChooseFileSuccess) => void;
export type ChooseFileFail = IMediaError;
export type ChooseFileFailCallback = (result: ChooseFileFail) => void;
export type ChooseFileComplete = Object;
export type ChooseFileCompleteCallback = (result: ChooseFileComplete) => void;
export class ChooseFileOptions extends UTSObject {
    count: number | null = null;
    type: 'image' | 'video' | 'audio' | 'all' | null = null;
    extension: (string[]) | null = null;
    sizeType: any | null = null;
    sourceType: (string[]) | null = null;
    success: ChooseFileSuccessCallback | null = null;
    fail: ChooseFileFailCallback | null = null;
    complete: ChooseFileCompleteCallback | null = null;
}
interface _CompressImageSuccess {
    size: number;
    tempFilePath: string;
}
interface MediaFile {
    fileType: 'video' | 'image';
    tempFilePath: string;
    size: number;
    width?: number;
    height?: number;
    duration?: number;
    thumbTempFilePath?: string;
}
interface _ChooseMediaOptions {
    original?: boolean;
    mimeType: photoAccessHelper__2.PhotoViewMIMETypes.VIDEO_TYPE | photoAccessHelper__2.PhotoViewMIMETypes.IMAGE_TYPE | photoAccessHelper__2.PhotoViewMIMETypes.IMAGE_VIDEO_TYPE;
    count?: number;
    sourceType?: ('album' | 'camera')[];
    isOriginalSupported?: boolean;
}
interface chooseMediaSuccessCallbackResult {
    tempFiles: MediaFile[];
}
type CameraPosition__1 = 'back' | 'front';
interface TempFiles {
    tempFilePath: string;
    size: number;
}
interface TakePhotoRes {
    tempFiles: TempFiles[];
}
interface TakeVideoOptions {
    cameraType?: CameraPosition__1;
    videoDuration?: number;
}
interface TakeVideoRes {
    path: string;
    duration: number;
    size: number;
    height: number;
    width: number;
    orientation: MediaOrientation;
    type: string;
}
interface ChooseImageShowActionSheetOptionsSuccessOptions {
    tapIndex: number;
}
interface ChooseImageShowActionSheetOptionsFailOptions {
    errMsg: string;
}
interface ChooseImageShowActionSheetOptions {
    itemList: string[];
    success?: (e: ChooseImageShowActionSheetOptionsSuccessOptions) => void | null;
    fail?: (e: ChooseImageShowActionSheetOptionsFailOptions) => void | null;
}
interface ChooseVideoShowActionSheetOptionsSuccessOptions {
    tapIndex: number;
}
interface ChooseVideoShowActionSheetOptionsFailOptions {
    errMsg: string;
}
interface ChooseVideoShowActionSheetOptions {
    itemList: string[];
    success?: (e: ChooseVideoShowActionSheetOptionsSuccessOptions) => void | null;
    fail?: (e: ChooseVideoShowActionSheetOptionsFailOptions) => void | null;
}
interface IGetImageInfoDownloadOptions {
    url: string;
    success: (res: IGetImageInfoDownloadSuccess) => void;
    fail: (err: IGetImageInfoDownloadFail) => void;
}
interface IGetImageInfoDownloadSuccess {
    tempFilePath: string;
}
interface IGetImageInfoDownloadFail {
    errMsg: string;
}
interface IPreviewImageOptions {
    urls: string[];
    current: string;
    showmenu: boolean;
}
interface ISaveMediaError {
    code: number;
    message: string;
}
export type Request<T = Object> = (param: RequestOptions<T>) => RequestTask;
export class RequestOptions<T = Object> extends UTSObject {
    url!: string;
    data: any | null = null;
    header: UTSJSONObject | null = null;
    method: RequestMethod | null = null;
    timeout: number | null = null;
    dataType: string | null = null;
    responseType: string | null = null;
    sslVerify: boolean | null = null;
    withCredentials: boolean | null = null;
    firstIpv4: boolean | null = null;
    enableChunked: boolean | null = null;
    success: RequestSuccessCallback<T> | null = null;
    fail: RequestFailCallback | null = null;
    complete: RequestCompleteCallback | null = null;
}
export class RequestSuccess<T = Object> extends UTSObject {
    data: T | null = null;
    statusCode!: number;
    header!: Object;
    cookies!: Array<string>;
}
export type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";
export type RequestErrorCode = 5 | 1000 | 100001 | 100002 | 100003 | 600003 | 600008 | 600009 | 602001;
export interface RequestFail extends IUniError {
    errCode: RequestErrorCode;
}
export type RequestSuccessCallback<T> = (option: RequestSuccess<T>) => void;
export type RequestFailCallback = (option: RequestFail) => void;
export type RequestCompleteCallback = (option: Object) => void;
export class RequestTaskOnChunkReceivedListenerResult extends UTSObject {
    data!: ArrayBuffer;
}
export type RequestTaskOnChunkReceivedCallback = (result: RequestTaskOnChunkReceivedListenerResult) => void;
export class RequestTaskOnHeadersReceivedListenerResult extends UTSObject {
    cookies!: string[];
    header!: UTSJSONObject;
    statusCode!: number;
}
export type RequestTaskOnHeadersReceivedCallback = (result: RequestTaskOnHeadersReceivedListenerResult) => void;
export interface RequestTask {
    abort(): void;
    onChunkReceived(listener: RequestTaskOnChunkReceivedCallback): number;
    offChunkReceived(listener?: number | RequestTaskOnChunkReceivedCallback | null): void;
    onHeadersReceived(listener: RequestTaskOnHeadersReceivedCallback): number;
    offHeadersReceived(listener?: number | RequestTaskOnHeadersReceivedCallback | null): void;
}
export type UploadFile = (options: UploadFileOptions) => UploadTask;
export class UploadFileOptionFiles extends UTSObject {
    name: string | null = null;
    uri!: string;
    file: Object | null = null;
}
export class UploadFileSuccess extends UTSObject {
    data!: string;
    statusCode!: number;
}
export type UploadFileSuccessCallback = (result: UploadFileSuccess) => void;
export interface UploadFileFail extends IUniError {
    errCode: RequestErrorCode;
}
export type UploadFileFailCallback = (result: UploadFileFail) => void;
export type UploadFileCompleteCallback = (result: Object) => void;
export class UploadFileOptions extends UTSObject {
    url!: string;
    filePath: string | null = null;
    name: string | null = null;
    files: (UploadFileOptionFiles[]) | null = null;
    header: UTSJSONObject | null = null;
    formData: UTSJSONObject | null = null;
    timeout: number | null = null;
    success: UploadFileSuccessCallback | null = null;
    fail: UploadFileFailCallback | null = null;
    complete: UploadFileCompleteCallback | null = null;
}
export class OnProgressUpdateResult extends UTSObject {
    progress!: number;
    totalBytesSent!: number;
    totalBytesExpectedToSend!: number;
}
export type UploadFileProgressUpdateCallback = (result: OnProgressUpdateResult) => void;
export interface UploadTask {
    abort(): void;
    onProgressUpdate(callback: UploadFileProgressUpdateCallback): void;
}
export type DownloadFile = (options: DownloadFileOptions) => DownloadTask;
export class DownloadFileSuccess extends UTSObject {
    tempFilePath!: string;
    statusCode!: number;
}
export type DownloadFileSuccessCallback = (result: DownloadFileSuccess) => void;
export interface DownloadFileFail extends IUniError {
    errCode: RequestErrorCode;
}
export type DownloadFileFailCallback = (result: DownloadFileFail) => void;
export type DownloadFileComplete = Object;
export type DownloadFileCompleteCallback = (result: DownloadFileComplete) => void;
export class DownloadFileOptions extends UTSObject {
    url!: string;
    header: UTSJSONObject | null = null;
    filePath: string | null = null;
    timeout: number | null = null;
    success: DownloadFileSuccessCallback | null = null;
    fail: DownloadFileFailCallback | null = null;
    complete: DownloadFileCompleteCallback | null = null;
}
export class OnProgressDownloadResult extends UTSObject {
    progress!: number;
    totalBytesWritten!: number;
    totalBytesExpectedToWrite!: number;
}
export type DownloadFileProgressUpdateCallback = (result: OnProgressDownloadResult) => void;
export interface DownloadTask {
    abort(): void;
    onProgressUpdate(callback: DownloadFileProgressUpdateCallback): void;
}
export type ConfigMTLS = (options: ConfigMTLSOptions) => void;
export class Certificate extends UTSObject {
    host!: string;
    client: string | null = null;
    clientPassword: string | null = null;
    keyPath: string | null = null;
    server: (string[]) | null = null;
}
export class ConfigMTLSSuccess extends UTSObject {
    code!: number;
}
export type ConfigMTLSSuccessCallback = (result: ConfigMTLSSuccess) => void;
export class ConfigMTLSFail extends UTSObject {
    code!: number;
}
export type ConfigMTLSFailCallback = (result: ConfigMTLSFail) => void;
export type ConfigMTLSComplete = Object;
export type ConfigMTLSCompleteCallback = (result: ConfigMTLSComplete) => void;
export class ConfigMTLSOptions extends UTSObject {
    certificates!: Certificate[];
    success: ConfigMTLSSuccessCallback | null = null;
    fail: ConfigMTLSFailCallback | null = null;
    complete: ConfigMTLSCompleteCallback | null = null;
}
interface IUniRequestEmitter {
    on: (eventName: string, callback: Function) => void;
    once: (eventName: string, callback: Function) => void;
    off: (eventName: string, callback?: Function | null) => void;
    emit: (eventName: string, ...args: (Object | undefined | null)[]) => void;
}
interface IRequestTask {
    abort: Function;
    onChunkReceived: (listener: RequestTaskOnChunkReceivedCallback) => void;
    offChunkReceived: (listener?: RequestTaskOnChunkReceivedCallback | null) => void;
    onHeadersReceived: (listener: RequestTaskOnHeadersReceivedCallback) => void;
    offHeadersReceived: (listener?: RequestTaskOnHeadersReceivedCallback | null) => void;
}
interface IUniUploadFileEmitter {
    on: (eventName: string, callback: Function) => void;
    once: (eventName: string, callback: Function) => void;
    off: (eventName: string, callback?: Function | null) => void;
    emit: (eventName: string, ...args: (Object | undefined | null)[]) => void;
}
interface IUploadTask {
    abort: Function;
    onHeadersReceived: Function;
    offHeadersReceived: Function;
    onProgressUpdate: Function;
    offProgressUpdate: Function;
}
interface IUniDownloadFileEmitter {
    on: (eventName: string, callback: Function) => void;
    once: (eventName: string, callback: Function) => void;
    off: (eventName: string, callback?: Function | null) => void;
    emit: (eventName: string, ...args: (Object | undefined | null)[]) => void;
}
interface IDownloadTask {
    abort: Function;
    onHeadersReceived: Function;
    offHeadersReceived: Function;
    onProgressUpdate: Function;
    offProgressUpdate: Function;
}
interface GetDownloadFilePathOptions {
    dirName: string;
    fileName: string;
    contentType: string;
    contentDisposition: string;
    url: string;
    downloadPath: string;
}
export interface UniOAuthProvider extends UniProvider {
    login(options: LoginOptions): void;
    getUserInfo(options: GetUserInfoOptions): void;
}
export type Login = (options: LoginOptions) => void;
class AppleLoginAppleInfo extends UTSObject {
    authorizationCode: string | null = null;
    fullName: Object | null = null;
    identityToken: string | null = null;
    realUserStatus: number | null = null;
    user: string | null = null;
}
export class LoginSuccess extends UTSObject {
    errMsg!: string;
    authResult!: Object;
    code!: string;
    anonymousCode: string | null = null;
    authCode: string | null = null;
    authErrorScope: Object | null = null;
    authSucessScope: (string[]) | null = null;
    appleInfo: AppleLoginAppleInfo | null = null;
}
type LoginSuccessCallback = (result: LoginSuccess) => void;
export type LoginFail = IOauthFail;
type LoginFailCallback = (result: LoginFail) => void;
type LoginComplete = Object;
type LoginCompleteCallback = (result: LoginComplete) => void;
export class LoginOptions extends UTSObject {
    provider: 'weixin' | 'qq' | 'sinaweibo' | 'xiaomi' | 'apple' | 'huawei' | null = null;
    scopes: any | null = null;
    timeout: number | null = null;
    onlyAuthorize: boolean | null = null;
    success: LoginSuccessCallback | null = null;
    fail: LoginFailCallback | null = null;
    complete: LoginCompleteCallback | null = null;
}
export type GetUserInfo = (options: GetUserInfoOptions) => void;
export class UserInfo extends UTSObject {
    nickName!: string;
    openId: string | null = null;
    avatarUrl!: string;
    gender: '0' | '1' | '2' | null = null;
}
export class GetUserInfoSuccess extends UTSObject {
    userInfo!: UserInfo;
    rawData: string | null = null;
    signature: string | null = null;
    encryptedData: string | null = null;
    iv: string | null = null;
    errMsg!: string;
}
type GetUserInfoSuccessCallback = (result: GetUserInfoSuccess) => void;
export type GetUserInfoFail = IUniError;
type GetUserInfoFailCallback = (result: GetUserInfoFail) => void;
type GetUserInfoComplete = Object;
type GetUserInfoCompleteCallback = (result: GetUserInfoComplete) => void;
export class GetUserInfoOptions extends UTSObject {
    provider: 'weixin' | 'qq' | 'sinaweibo' | 'xiaomi' | 'apple' | 'huawei' | null = null;
    withCredentials: boolean | null = null;
    lang: string | null = null;
    timeout: number | null = null;
    success: GetUserInfoSuccessCallback | null = null;
    fail: GetUserInfoFailCallback | null = null;
    complete: GetUserInfoCompleteCallback | null = null;
}
export interface IOauthFail extends IUniError {
    errCode: OauthErrorCode;
}
export type OauthErrorCode = 1310500 | 1310501 | 1310502 | 1310503 | 1310504 | 1310505 | 1310506 | 1310507 | 1310508 | 1310509 | 1310510 | 1310511 | 1001502040;
export type OpenAppAuthorizeSetting = (options: OpenAppAuthorizeSettingOptions) => void;
export class OpenAppAuthorizeSettingSuccess extends UTSObject {
    errMsg!: string;
}
type OpenAppAuthorizeSettingSuccessCallback = (result: OpenAppAuthorizeSettingSuccess) => void;
class OpenAppAuthorizeSettingFail extends UTSObject {
    errMsg!: string;
}
type OpenAppAuthorizeSettingFailCallback = (result: OpenAppAuthorizeSettingFail) => void;
class OpenAppAuthorizeSettingComplete extends UTSObject {
    errMsg!: string;
}
type OpenAppAuthorizeSettingCompleteCallback = (result: OpenAppAuthorizeSettingComplete) => void;
export class OpenAppAuthorizeSettingOptions extends UTSObject {
    success: OpenAppAuthorizeSettingSuccessCallback | null = null;
    fail: OpenAppAuthorizeSettingFailCallback | null = null;
    complete: OpenAppAuthorizeSettingCompleteCallback | null = null;
}
export class OpenDocumentSuccess extends UTSObject {
}
export type OpenDocumentFail = IOpenDocumentError;
type OpenDocumentErrorCode = 1300601 | 1300602 | 1300603 | 1300604;
interface IOpenDocumentError extends IUniError {
    errCode: OpenDocumentErrorCode;
}
type OpenDocumentSuccessCallback = (res: OpenDocumentSuccess) => void;
type OpenDocumentFailCallback = (res: OpenDocumentFail) => void;
type OpenDocumentCompleteCallback = (res: Object) => void;
type OpenDocumentSupportedTypes = string;
export class OpenDocumentOptions extends UTSObject {
    filePath!: string;
    fileType: OpenDocumentSupportedTypes | null = null;
    success: OpenDocumentSuccessCallback | null = null;
    fail: OpenDocumentFailCallback | null = null;
    complete: OpenDocumentCompleteCallback | null = null;
}
type OpenDocument = (options?: OpenDocumentOptions | null) => void;
export interface UniPaymentProvider extends UniProvider {
    requestPayment(options: RequestPaymentOptions): void;
}
export type RequestPaymentErrorCode = 700600 | 701100 | 701110 | 700601 | 700602 | 700603 | 700000 | 700604 | 700605 | 700607 | 700608 | 700800 | 700801;
export type RequestPayment = (options: RequestPaymentOptions) => void;
export class RequestPaymentSuccess extends UTSObject {
    data: object | null = null;
}
export type RequestPaymentSuccessCallback = (result: RequestPaymentSuccess) => void;
export type RequestPaymentFail = IRequestPaymentFail;
export type RequestPaymentFailCallback = (result: RequestPaymentFail) => void;
export type RequestPaymentComplete = Object;
interface IRequestPaymentFail extends IUniError {
    errCode: RequestPaymentErrorCode;
}
export type RequestPaymentCompleteCallback = (result: RequestPaymentComplete) => void;
export class RequestPaymentOptions extends UTSObject {
    provider!: string;
    orderInfo!: string;
    success: RequestPaymentSuccessCallback | null = null;
    fail: RequestPaymentFailCallback | null = null;
    complete: RequestPaymentCompleteCallback | null = null;
}
type PromptErrorCode = 1 | 1001;
interface IPromptError extends IUniError {
    errCode: PromptErrorCode;
}
export class ShowToastSuccess extends UTSObject {
}
export type ShowToastFail = IPromptError;
type ShowToastSuccessCallback = (res: ShowToastSuccess) => void;
type ShowToastFailCallback = (res: ShowToastFail) => void;
type ShowToastCompleteCallback = (res: Object) => void;
type Icon = "success" | "error" | "fail" | "exception" | "loading" | "none";
type ShowToastPosition = "top" | "center" | "bottom";
export class ShowToastOptions extends UTSObject {
    title!: string;
    icon: Icon | null = null;
    image: string.ImageURIString | null = null;
    mask: boolean | null = null;
    duration: number | null = null;
    position: ShowToastPosition | null = null;
    success: ShowToastSuccessCallback | null = null;
    fail: ShowToastFailCallback | null = null;
    complete: ShowToastCompleteCallback | null = null;
}
export type ShowToast = (options: ShowToastOptions) => void;
export type HideToast = () => void;
export class ShowLoadingSuccess extends UTSObject {
}
export type ShowLoadingFail = IPromptError;
type ShowLoadingSuccessCallback = (res: ShowLoadingSuccess) => void;
type ShowLoadingFailCallback = (res: ShowLoadingFail) => void;
type ShowLoadingCompleteCallback = (res: Object) => void;
export class ShowLoadingOptions extends UTSObject {
    title!: string;
    mask: boolean | null = null;
    success: ShowLoadingSuccessCallback | null = null;
    fail: ShowLoadingFailCallback | null = null;
    complete: ShowLoadingCompleteCallback | null = null;
}
export type ShowLoading = (options: ShowLoadingOptions) => void;
export type HideLoading = () => void;
export class ShowModalSuccess extends UTSObject {
    confirm!: boolean;
    cancel!: boolean;
    content: string | null = null;
}
export type ShowModalFail = IPromptError;
type ShowModalSuccessCallback = (res: ShowModalSuccess) => void;
type ShowModalFailCallback = (res: ShowModalFail) => void;
type ShowModalCompleteCallback = (res: Object) => void;
export class ShowModalOptions extends UTSObject {
    title: string | null = null;
    content: string | null = null;
    showCancel: boolean | null = true;
    cancelText: string | null = null;
    cancelColor: string.ColorString | null = null;
    confirmText: string | null = null;
    confirmColor: string.ColorString | null = null;
    editable: boolean | null = false;
    placeholderText: string | null = null;
    success: ShowModalSuccessCallback | null = null;
    fail: ShowModalFailCallback | null = null;
    complete: ShowModalCompleteCallback | null = null;
}
export type ShowModal = (options: ShowModalOptions) => void;
export class ShowActionSheetSuccess extends UTSObject {
    tapIndex!: number;
}
class Popover extends UTSObject {
    top!: number;
    left!: number;
    width!: number;
    height!: number;
}
export type ShowActionSheetFail = IPromptError;
type ShowActionSheetSuccessCallback = (res: ShowActionSheetSuccess) => void;
type ShowActionSheetFailCallback = (res: ShowActionSheetFail) => void;
type ShowActionSheetCompleteCallback = (res: Object) => void;
export class ShowActionSheetOptions extends UTSObject {
    title: string | null = null;
    alertText: string | null = null;
    itemList!: string[];
    itemColor: string.ColorString | null = null;
    popover: Popover | null = null;
    success: ShowActionSheetSuccessCallback | null = null;
    fail: ShowActionSheetFailCallback | null = null;
    complete: ShowActionSheetCompleteCallback | null = null;
}
export type ShowActionSheet = (options: ShowActionSheetOptions) => void;
interface IHideLoadingOptions {
}
interface IHideLoadingSuccess {
}
type PullDownRefreshErrorCode = 4;
interface StartPullDownRefreshFail extends IUniError {
    errCode: PullDownRefreshErrorCode;
}
export class StartPullDownRefreshOptions extends UTSObject {
    success: StartPullDownRefreshSuccessCallback | null = null;
    fail: StartPullDownRefreshFailCallback | null = null;
    complete: StartPullDownRefreshCompleteCallback | null = null;
}
export type StartPullDownRefreshSuccess = AsyncApiSuccessResult;
type StartPullDownRefreshSuccessCallback = (result: StartPullDownRefreshSuccess) => void;
type StartPullDownRefreshFailCallback = (result: StartPullDownRefreshFail) => void;
type StartPullDownRefreshComplete = AsyncApiResult;
type StartPullDownRefreshCompleteCallback = (result: StartPullDownRefreshComplete) => void;
type StartPullDownRefresh = (options: StartPullDownRefreshOptions) => void;
type StopPullDownRefresh = () => void;
type GetRecorderManager = () => RecorderManager;
class RecorderManagerStartOptions extends UTSObject {
    duration: number | null = null;
    sampleRate: number | null = null;
    numberOfChannels: number | null = null;
    encodeBitRate: number | null = null;
    format: 'aac' | 'mp3' | 'pcm' | 'wav' | 'm4a' | null = null;
    frameSize: number | null = null;
}
interface RecorderManagerOnStopResult {
    tempFilePath: string;
}
interface RecorderManager {
    start(options: RecorderManagerStartOptions): void;
    pause(): void;
    resume(): void;
    stop(): void;
    onStart(options: (result: Object) => void): void;
    onPause(options: (result: Object) => void): void;
    onStop(options: (result: RecorderManagerOnStopResult) => void): void;
    onFrameRecorded(options: (result: Object) => void): void;
    onError(options: (result: IRecorderManagerFail) => void): void;
    onResume(options: (result: Object) => void): void;
    onInterruptionBegin(options: (result: Object) => void): void;
    onInterruptionEnd(options: (result: Object) => void): void;
}
type RecorderManagerErrorCode = 1107601 | 1107602 | 1107603 | 1107604 | 1107605 | 1107606 | 1107607 | 1107608;
interface IRecorderManagerFail extends IUniError {
    errCode: RecorderManagerErrorCode;
}
type RecorderState = 'pause' | 'resume' | 'start' | 'stop' | 'error' | 'frameRecorded' | 'interruptionBegin' | 'interruptionEnd';
type ErrorCb = (result: IRecorderManagerFail) => void;
interface Callbacks {
    pause?: Function;
    resume?: Function;
    start?: Function;
    stop?: Function;
    error?: ErrorCb;
    frameRecorded?: Function;
    interruptionBegin?: Function;
    interruptionEnd?: Function;
}
interface StateChangeRes extends RecorderManagerOnStopResult {
    errMsg?: string;
    frameBuffer?: ArrayBuffer;
    isLastFrame?: boolean;
    doNotAskAgain?: boolean;
}
type SupportFormat = 'aac' | 'mp3' | 'm4a' | 'wav';
export type Rpx2px = (number: number) => number;
export class ScanCodeSuccess extends UTSObject {
    result!: string;
    scanType!: string;
}
export class ScanCodeFail extends UTSObject {
}
type ScanCodeSuccessCallback = (res: ScanCodeSuccess) => void;
type ScanCodeFailCallback = (res: ScanCodeFail) => void;
type ScanCodeCompleteCallback = (res: Object) => void;
type ScanCodeSupportedTypes = 'barCode' | 'qrCode' | 'datamatrix' | 'pdf417';
export class ScanCodeOptions extends UTSObject {
    onlyFromCamera: boolean | null = null;
    scanType: ScanCodeSupportedTypes[] | null = null;
    success: ScanCodeSuccessCallback | null = null;
    fail: ScanCodeFailCallback | null = null;
    complete: ScanCodeCompleteCallback | null = null;
}
type ScanCode = (options?: ScanCodeOptions | null) => void;
type UniScanOptionsTypes = 'barCode' | 'qrCode' | 'datamatrix' | 'pdf417';
type UniScanResultTypes = "QR_CODE" | "AZTEC" | "CODABAR" | "CODE_39" | "CODE_93" | "CODE_128" | "DATA_MATRIX" | "EAN_8" | "EAN_13" | "ITF" | "MAXICODE" | "PDF_417" | "RSS_14" | "RSS_EXPANDED" | "UPC_A" | "UPC_E" | "UPC_EAN_EXTENSION" | "WX_CODE" | "CODE_25";
type HarmonyScanResultTypes = scanCore.ScanType.AZTEC_CODE | scanCore.ScanType.CODABAR_CODE | scanCore.ScanType.CODE128_CODE | scanCore.ScanType.CODE39_CODE | scanCore.ScanType.CODE93_CODE | scanCore.ScanType.DATAMATRIX_CODE | scanCore.ScanType.EAN13_CODE | scanCore.ScanType.EAN8_CODE | scanCore.ScanType.ITF14_CODE | scanCore.ScanType.MULTIFUNCTIONAL_CODE | scanCore.ScanType.PDF417_CODE | scanCore.ScanType.QR_CODE | scanCore.ScanType.UPC_A_CODE | scanCore.ScanType.UPC_E_CODE;
type SetScreenBrightness = (options: SetScreenBrightnessOptions) => void;
class SetScreenBrightnessSuccess extends UTSObject {
}
type SetScreenBrightnessSuccessCallback = (result: SetScreenBrightnessSuccess) => void;
type SetScreenBrightnessFail = UniError;
type SetScreenBrightnessFailCallback = (result: SetScreenBrightnessFail) => void;
type SetScreenBrightnessComplete = Object;
type SetScreenBrightnessCompleteCallback = (result: SetScreenBrightnessComplete) => void;
class SetScreenBrightnessOptions extends UTSObject {
    value!: number;
    success: SetScreenBrightnessSuccessCallback | null = null;
    fail: SetScreenBrightnessFailCallback | null = null;
    complete: SetScreenBrightnessCompleteCallback | null = null;
}
type GetScreenBrightness = (options: GetScreenBrightnessOptions) => void;
class GetScreenBrightnessSuccess extends UTSObject {
    value!: number;
}
type GetScreenBrightnessSuccessCallback = (result: GetScreenBrightnessSuccess) => void;
type GetScreenBrightnessFail = UniError;
type GetScreenBrightnessFailCallback = (result: GetScreenBrightnessFail) => void;
type GetScreenBrightnessComplete = Object;
type GetScreenBrightnessCompleteCallback = (result: GetScreenBrightnessComplete) => void;
class GetScreenBrightnessOptions extends UTSObject {
    success: GetScreenBrightnessSuccessCallback | null = null;
    fail: GetScreenBrightnessFailCallback | null = null;
    complete: GetScreenBrightnessCompleteCallback | null = null;
}
type SetKeepScreenOn = (options: SetKeepScreenOnOptions) => void;
class SetKeepScreenOnSuccess extends UTSObject {
    errMsg!: string;
}
class SetKeepScreenOnOptions extends UTSObject {
    keepScreenOn!: Boolean;
    success: SetScreenBrightnessSuccessCallback | null = null;
    fail: SetScreenBrightnessFailCallback | null = null;
    complete: SetScreenBrightnessCompleteCallback | null = null;
}
export interface IShareFail extends IUniError {
    errCode: ShareErrorCode;
}
export type ShareErrorCode = 4000500 | 4000501 | 4000502 | 4000503 | 4000504 | 4000505 | 4000506 | 4000507 | 4000508 | 4000509;
export type Share = (options: ShareOptions) => void;
export type ShareMiniProgramShareType = 0 | 1 | 2;
class ShareMiniProgramShareOptions extends UTSObject {
    id: string | null = null;
    path: string | null = null;
    type: ShareMiniProgramShareType | null = null;
    webUrl: string | null = null;
}
export class ShareSuccess extends UTSObject {
}
type ShareSuccessCallback = (result: ShareSuccess) => void;
export type ShareFail = IShareFail;
type ShareFailCallback = (result: ShareFail) => void;
export type ShareComplete = Object;
type ShareCompleteCallback = (result: ShareComplete) => void;
export type ShareProvider = 'weixin';
type ShareType = 0 | 1 | 2 | 3 | 4 | 5;
export type ShareScene = 'WXSceneSession' | 'WXSceneTimeline' | 'WXSceneFavorite';
export class ShareOptions extends UTSObject {
    provider: ShareProvider | null = null;
    type: ShareType | null = null;
    title: string | null = null;
    scene: ShareScene | null = null;
    summary: string | null = null;
    href: string | null = null;
    imageUrl: string | null = null;
    mediaUrl: string | null = null;
    miniProgram: ShareMiniProgramShareOptions | null = null;
    openCustomerServiceChat: boolean | null = null;
    corpid: string | null = null;
    customerUrl: string | null = null;
    success: ShareSuccessCallback | null = null;
    fail: ShareFailCallback | null = null;
    complete: ShareCompleteCallback | null = null;
}
export interface UniShareProvider extends UniProvider {
    share(options: ShareOptions): void;
}
export class ShareWithSystemSuccess extends UTSObject {
}
export type ShareWithSystemFail = IShareWithSystemFail;
interface IShareWithSystemFail extends IUniError {
    errCode: ShareWithSystemErrorCode;
}
type ShareWithSystemErrorCode = 1310600 | 1310601 | 1310602 | 1310603 | 1310604 | 1310605 | 1310606 | 1310607;
type ShareWithSystemSuccessCallback = (res: ShareWithSystemSuccess) => void;
type ShareWithSystemFailCallback = (res: ShareWithSystemFail) => void;
type ShareWithSystemCallback = (res: Object) => void;
export class ShareWithSystemOptions extends UTSObject {
    type: 'text' | 'image' | 'video' | 'audio' | 'file' | null = null;
    summary: string | null = null;
    href: string | null = null;
    imageUrl: string | null = null;
    imagePaths: Array<string> | null = null;
    videoPaths: Array<string> | null = null;
    audioPaths: Array<string> | null = null;
    filePaths: Array<string> | null = null;
    success: ShareWithSystemSuccessCallback | null = null;
    fail: ShareWithSystemFailCallback | null = null;
    complete: ShareWithSystemCallback | null = null;
}
export type ShareWithSystem = (options: ShareWithSystemOptions) => void;
export class SetStorageSuccess extends UTSObject {
}
type SetStorageSuccessCallback = (res: SetStorageSuccess) => void;
type SetStorageFailCallback = (res: UniError) => void;
type SetStorageCompleteCallback = (res: Object) => void;
export class SetStorageOptions extends UTSObject {
    key!: string;
    data!: any;
    success: SetStorageSuccessCallback | null = null;
    fail: SetStorageFailCallback | null = null;
    complete: SetStorageCompleteCallback | null = null;
}
export type SetStorage = (options: SetStorageOptions) => void;
export type SetStorageSync = (key: string, data: Object) => void;
export class GetStorageSuccess extends UTSObject {
    data: Object | null = null;
}
type GetStorageSuccessCallback = (res: GetStorageSuccess) => void;
type GetStorageFailCallback = (res: UniError) => void;
type GetStorageCompleteCallback = (res: Object) => void;
export class GetStorageOptions extends UTSObject {
    key!: string;
    success: GetStorageSuccessCallback | null = null;
    fail: GetStorageFailCallback | null = null;
    complete: GetStorageCompleteCallback | null = null;
}
export type GetStorage = (options: GetStorageOptions) => void;
export type GetStorageSync = (key: string) => Object | null;
export class GetStorageInfoSuccess extends UTSObject {
    keys!: Array<string>;
    currentSize!: number;
    limitSize!: number;
}
type GetStorageInfoSuccessCallback = (res: GetStorageInfoSuccess) => void;
type GetStorageInfoFailCallback = (res: UniError) => void;
type GetStorageInfoCompleteCallback = (res: Object) => void;
export class GetStorageInfoOptions extends UTSObject {
    success: GetStorageInfoSuccessCallback | null = null;
    fail: GetStorageInfoFailCallback | null = null;
    complete: GetStorageInfoCompleteCallback | null = null;
}
export type GetStorageInfo = (options: GetStorageInfoOptions) => void;
export type GetStorageInfoSync = () => GetStorageInfoSuccess;
export class RemoveStorageSuccess extends UTSObject {
}
type RemoveStorageSuccessCallback = (res: RemoveStorageSuccess) => void;
type RemoveStorageFailCallback = (res: UniError) => void;
type RemoveStorageCompleteCallback = (res: Object) => void;
export class RemoveStorageOptions extends UTSObject {
    key!: string;
    success: RemoveStorageSuccessCallback | null = null;
    fail: RemoveStorageFailCallback | null = null;
    complete: RemoveStorageCompleteCallback | null = null;
}
export type RemoveStorage = (options: RemoveStorageOptions) => void;
export type RemoveStorageSync = (key: string) => void;
export class ClearStorageSuccess extends UTSObject {
}
type ClearStorageSuccessCallback = (res: ClearStorageSuccess) => void;
type ClearStorageFailCallback = (res: UniError) => void;
type ClearStorageCompleteCallback = (res: Object) => void;
export class ClearStorageOptions extends UTSObject {
    success: ClearStorageSuccessCallback | null = null;
    fail: ClearStorageFailCallback | null = null;
    complete: ClearStorageCompleteCallback | null = null;
}
export type ClearStorage = (option?: ClearStorageOptions | null) => void;
export type ClearStorageSync = () => void;
export class OsThemeChangeResult extends UTSObject {
    osTheme!: 'light' | 'dark';
}
export class AppThemeChangeResult extends UTSObject {
    appTheme!: 'light' | 'dark';
}
export type OnOsThemeChangeCallback = (res: OsThemeChangeResult) => void;
type OnOsThemeChange = (callback: OnOsThemeChangeCallback) => number;
type OffOsThemeChange = (id: number) => void;
type OnHostThemeChange = (callback: OnHostThemeChangeCallback) => number;
type OffHostThemeChange = (id: number) => void;
type SetAppTheme = (options: SetAppThemeOptions) => void;
export type OnAppThemeChangeCallback = (res: AppThemeChangeResult) => void;
type OnAppThemeChange = (callback: OnAppThemeChangeCallback) => number;
type OffAppThemeChange = (id: number) => void;
export class SetAppThemeSuccessResult extends UTSObject {
    theme!: string;
}
type SetAppThemeSuccessCallback = (result: SetAppThemeSuccessResult) => void;
type SetAppThemeFailCallback = (result: AppThemeFail) => void;
type SetAppThemeCompleteCallback = (result: Object) => void;
export class SetAppThemeOptions extends UTSObject {
    theme!: 'light' | 'dark' | 'auto';
    success: SetAppThemeSuccessCallback | null = null;
    fail: SetAppThemeFailCallback | null = null;
    complete: SetAppThemeCompleteCallback | null = null;
}
type AppThemeErrorCode = 702001 | 2002000;
export type AppThemeFail = IAppThemeFail;
interface IAppThemeFail extends IUniError {
    errCode: AppThemeErrorCode;
}
export class OnHostThemeChangeCallbackResult extends UTSObject {
    hostTheme!: 'light' | 'dark';
}
export type OnHostThemeChangeCallback = (result: OnHostThemeChangeCallbackResult) => void;
export type ConnectSocket = (options: ConnectSocketOptions) => SocketTask;
export class ConnectSocketSuccess extends UTSObject {
    errMsg!: string;
}
type ConnectSocketSuccessCallback = (result: ConnectSocketSuccess) => void;
type ConnectSocketErrorCode = 600009;
interface ConnectSocketFail extends IUniError {
    errCode: ConnectSocketErrorCode;
}
type ConnectSocketFailCallback = (result: ConnectSocketFail) => void;
type ConnectSocketComplete = Object;
type ConnectSocketCompleteCallback = (result: ConnectSocketComplete) => void;
export class ConnectSocketOptions extends UTSObject {
    url!: string;
    header: UTSJSONObject | null = null;
    protocols: (string[]) | null = null;
    success: ConnectSocketSuccessCallback | null = null;
    fail: ConnectSocketFailCallback | null = null;
    complete: ConnectSocketCompleteCallback | null = null;
}
class GeneralCallbackResult extends UTSObject {
    errMsg!: string;
}
export type SendSocketMessageErrorCode = 10001 | 10002 | 602001;
export interface SendSocketMessageFail extends IUniError {
    errCode: SendSocketMessageErrorCode;
}
export class SendSocketMessageOptions extends UTSObject {
    data!: any;
    success: ((result: GeneralCallbackResult) => void) | null = null;
    fail: ((result: SendSocketMessageFail) => void) | null = null;
    complete: ((result: any) => void) | null = null;
}
export class CloseSocketOptions extends UTSObject {
    code: number | null = null;
    reason: string | null = null;
    success: ((result: GeneralCallbackResult) => void) | null = null;
    fail: ((result: GeneralCallbackResult) => void) | null = null;
    complete: ((result: GeneralCallbackResult) => void) | null = null;
}
export class OnSocketOpenCallbackResult extends UTSObject {
    header!: Object;
}
export class OnSocketMessageCallbackResult extends UTSObject {
    data!: Object;
}
export interface SocketTask {
    send(options: SendSocketMessageOptions): void;
    close(options: CloseSocketOptions): void;
    onOpen(callback: (result: OnSocketOpenCallbackResult) => void): void;
    onClose(callback: (result: Object) => void): void;
    onError(callback: (result: GeneralCallbackResult) => void): void;
    onMessage(callback: (result: OnSocketMessageCallbackResult) => void): void;
}
export type OnSocketOpenCallback = (result: OnSocketOpenCallbackResult) => void;
type OnSocketOpen = (options: OnSocketOpenCallback) => void;
export class OnSocketErrorCallbackResult extends UTSObject {
    errMsg!: string;
}
export type OnSocketErrorCallback = (result: OnSocketErrorCallbackResult) => void;
type OnSocketError = (callback: OnSocketErrorCallback) => void;
type SendSocketMessage = (options: SendSocketMessageOptions) => void;
export type OnSocketMessageCallback = (result: OnSocketMessageCallbackResult) => void;
type OnSocketMessage = (callback: OnSocketMessageCallback) => void;
type CloseSocket = (options: CloseSocketOptions) => void;
export class OnSocketCloseCallbackResult extends UTSObject {
    code!: number;
    reason!: string;
}
export type OnSocketCloseCallback = (result: OnSocketCloseCallbackResult) => void;
type OnSocketClose = (callback: OnSocketCloseCallback) => void;
interface IUniWebsocketEmitter {
    on: (eventName: string, callback: Function) => void;
    once: (eventName: string, callback: Function) => void;
    off: (eventName: string, callback?: Function | null) => void;
    emit: (eventName: string, ...args: (Object | undefined | null)[]) => void;
}
export interface UniExtApi {
    addPhoneContact: AddPhoneContact;
    startSoterAuthentication: StartSoterAuthentication;
    checkIsSupportSoterAuthentication: CheckIsSupportSoterAuthentication;
    checkIsSoterEnrolledInDevice: CheckIsSoterEnrolledInDevice;
    chooseMedia: ChooseMedia;
    getClipboardData: GetClipboardData;
    setClipboardData: SetClipboardData;
    createInnerAudioContext: CreateInnerAudioContext;
    createWorker: CreateWorker;
    $on: $On;
    $once: $Once;
    $off: $Off;
    $emit: $Emit;
    exit: Exit;
    saveFile: SaveFile;
    getSavedFileList: GetSavedFileList;
    getSavedFileInfo: GetSavedFileInfo;
    removeSavedFile: RemoveSavedFile;
    getFileInfo: GetFileInfo;
    getFileSystemManager: GetFileSystemManager;
    getAppAuthorizeSetting: GetAppAuthorizeSetting;
    getAppBaseInfo: GetAppBaseInfo;
    getBackgroundAudioManager: GetBackgroundAudioManager;
    getDeviceInfo: GetDeviceInfo;
    getNetworkType: GetNetworkType;
    onNetworkStatusChange: OnNetworkStatusChange;
    offNetworkStatusChange: OffNetworkStatusChange;
    getProvider: GetProvider;
    getProviderSync: GetProviderSync;
    getSystemInfo: GetSystemInfo;
    getSystemInfoSync: GetSystemInfoSync;
    getWindowInfo: GetWindowInfo;
    getSystemSetting: GetSystemSetting;
    hideKeyboard: HideKeyboard;
    getLocation: GetLocation;
    startLocationUpdate: StartLocationUpdate;
    stopLocationUpdate: StopLocationUpdate;
    onLocationChange: OnLocationChange;
    offLocationChange: OffLocationChange;
    startLocationUpdateBackground: StartLocationUpdateBackground;
    onLocationChangeError: OnLocationChangeError;
    offLocationChangeError: OffLocationChangeError;
    makePhoneCall: MakePhoneCall;
    chooseImage: ChooseImage;
    previewImage: PreviewImage;
    closePreviewImage: ClosePreviewImage;
    getImageInfo: GetImageInfo;
    saveImageToPhotosAlbum: SaveImageToPhotosAlbum;
    compressImage: CompressImage;
    chooseVideo: ChooseVideo;
    saveVideoToPhotosAlbum: SaveVideoToPhotosAlbum;
    getVideoInfo: GetVideoInfo;
    compressVideo: CompressVideo;
    chooseFile: ChooseFile;
    request: Request<Object>;
    uploadFile: UploadFile;
    downloadFile: DownloadFile;
    configMTLS: ConfigMTLS;
    login: Login;
    getUserInfo: GetUserInfo;
    openAppAuthorizeSetting: OpenAppAuthorizeSetting;
    openDocument: OpenDocument;
    requestPayment: RequestPayment;
    showToast: ShowToast;
    hideToast: HideToast;
    showLoading: ShowLoading;
    hideLoading: HideLoading;
    showModal: ShowModal;
    showActionSheet: ShowActionSheet;
    startPullDownRefresh: StartPullDownRefresh;
    stopPullDownRefresh: StopPullDownRefresh;
    getRecorderManager: GetRecorderManager;
    rpx2px: Rpx2px;
    scanCode: ScanCode;
    setScreenBrightness: SetScreenBrightness;
    getScreenBrightness: GetScreenBrightness;
    setKeepScreenOn: SetKeepScreenOn;
    share: Share;
    shareWithSystem: ShareWithSystem;
    setStorage: SetStorage;
    setStorageSync: SetStorageSync;
    getStorage: GetStorage;
    getStorageSync: GetStorageSync;
    getStorageInfo: GetStorageInfo;
    getStorageInfoSync: GetStorageInfoSync;
    removeStorage: RemoveStorage;
    removeStorageSync: RemoveStorageSync;
    clearStorage: ClearStorage;
    clearStorageSync: ClearStorageSync;
    onOsThemeChange: OnOsThemeChange;
    offOsThemeChange: OffOsThemeChange;
    setAppTheme: SetAppTheme;
    onAppThemeChange: OnAppThemeChange;
    offAppThemeChange: OffAppThemeChange;
    onHostThemeChange: OnHostThemeChange;
    offHostThemeChange: OffHostThemeChange;
    connectSocket: ConnectSocket;
    sendSocketMessage: SendSocketMessage;
    closeSocket: CloseSocket;
    onSocketOpen: OnSocketOpen;
    onSocketMessage: OnSocketMessage;
    onSocketClose: OnSocketClose;
    onSocketError: OnSocketError;
}
export function initUniExtApi() {
    const API_ADD_PHONE_CONTACT = 'addPhoneContact';
    const AddPhoneContactApiOptions: ApiOptions<AddPhoneContactOptions> = {
        formatArgs: new Map<string, ((firstName: string) => string | undefined)>([
            [
                'firstName',
                (firstName: string) => {
                    if (!firstName) {
                        return 'addPhoneContact:fail parameter error: parameter.firstName should not be empty;';
                    }
                    return undefined;
                }
            ]
        ])
    };
    const AddPhoneContactApiProtocol = new Map<string, ProtocolOptions>([
        [
            'firstName',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'photoFilePath',
            {
                type: 'string'
            }
        ],
        [
            'nickName',
            {
                type: 'string'
            }
        ],
        [
            'lastName',
            {
                type: 'string'
            }
        ],
        [
            'middleName',
            {
                type: 'string'
            }
        ],
        [
            'remark',
            {
                type: 'string'
            }
        ],
        [
            'mobilePhoneNumber',
            {
                type: 'string'
            }
        ],
        [
            'weChatNumber',
            {
                type: 'string'
            }
        ],
        [
            'addressCountry',
            {
                type: 'string'
            }
        ],
        [
            'addressState',
            {
                type: 'string'
            }
        ],
        [
            'addressCity',
            {
                type: 'string'
            }
        ],
        [
            'addressStreet',
            {
                type: 'string'
            }
        ],
        [
            'addressPostalCode',
            {
                type: 'string'
            }
        ],
        [
            'organization',
            {
                type: 'string'
            }
        ],
        [
            'title',
            {
                type: 'string'
            }
        ],
        [
            'workFaxNumber',
            {
                type: 'string'
            }
        ],
        [
            'workPhoneNumber',
            {
                type: 'string'
            }
        ],
        [
            'hostNumber',
            {
                type: 'string'
            }
        ],
        [
            'email',
            {
                type: 'string'
            }
        ],
        [
            'url',
            {
                type: 'string'
            }
        ],
        [
            'workAddressCountry',
            {
                type: 'string'
            }
        ],
        [
            'workAddressState',
            {
                type: 'string'
            }
        ],
        [
            'workAddressCity',
            {
                type: 'string'
            }
        ],
        [
            'workAddressStreet',
            {
                type: 'string'
            }
        ],
        [
            'workAddressPostalCode',
            {
                type: 'string'
            }
        ],
        [
            'homeFaxNumber',
            {
                type: 'string'
            }
        ],
        [
            'homePhoneNumber',
            {
                type: 'string'
            }
        ],
        [
            'homeAddressCountry',
            {
                type: 'string'
            }
        ],
        [
            'homeAddressState',
            {
                type: 'string'
            }
        ],
        [
            'homeAddressCity',
            {
                type: 'string'
            }
        ],
        [
            'homeAddressStreet',
            {
                type: 'string'
            }
        ],
        [
            'homeAddressPostalCode',
            {
                type: 'string'
            }
        ]
    ]);
    const addPhoneContact: AddPhoneContact = defineAsyncApi<AddPhoneContactOptions, AddPhoneContactSuccess>(API_ADD_PHONE_CONTACT, (args: AddPhoneContactOptions, executor: ApiExecutor<AddPhoneContactSuccess>) => {
        UTSHarmony.requestSystemPermission([
            'ohos.permission.WRITE_CONTACTS'
        ], (allRight: boolean) => {
            if (allRight) {
                const photoFilePath = args.photoFilePath, _args_nickName = args.nickName, nickName = _args_nickName == null ? '' : _args_nickName, _args_lastName = args.lastName, lastName = _args_lastName == null ? '' : _args_lastName, _args_middleName = args.middleName, middleName = _args_middleName == null ? '' : _args_middleName, _args_firstName = args.firstName, firstName = _args_firstName == null ? '' : _args_firstName, _args_remark = args.remark, remark = _args_remark == null ? '' : _args_remark, _args_mobilePhoneNumber = args.mobilePhoneNumber, mobilePhoneNumber = _args_mobilePhoneNumber == null ? '' : _args_mobilePhoneNumber, _args_addressCountry = args.addressCountry, addressCountry = _args_addressCountry == null ? '' : _args_addressCountry, _args_addressState = args.addressState, addressState = _args_addressState == null ? '' : _args_addressState, _args_addressCity = args.addressCity, addressCity = _args_addressCity == null ? '' : _args_addressCity, _args_addressStreet = args.addressStreet, addressStreet = _args_addressStreet == null ? '' : _args_addressStreet, _args_addressPostalCode = args.addressPostalCode, addressPostalCode = _args_addressPostalCode == null ? '' : _args_addressPostalCode, _args_organization = args.organization, organization = _args_organization == null ? '' : _args_organization, _args_url = args.url, url = _args_url == null ? '' : _args_url, _args_workPhoneNumber = args.workPhoneNumber, workPhoneNumber = _args_workPhoneNumber == null ? '' : _args_workPhoneNumber, _args_workFaxNumber = args.workFaxNumber, workFaxNumber = _args_workFaxNumber == null ? '' : _args_workFaxNumber, _args_hostNumber = args.hostNumber, hostNumber = _args_hostNumber == null ? '' : _args_hostNumber, _args_email = args.email, email = _args_email == null ? '' : _args_email, _args_title = args.title, title = _args_title == null ? '' : _args_title, _args_workAddressCountry = args.workAddressCountry, workAddressCountry = _args_workAddressCountry == null ? '' : _args_workAddressCountry, _args_workAddressState = args.workAddressState, workAddressState = _args_workAddressState == null ? '' : _args_workAddressState, _args_workAddressCity = args.workAddressCity, workAddressCity = _args_workAddressCity == null ? '' : _args_workAddressCity, _args_workAddressStreet = args.workAddressStreet, workAddressStreet = _args_workAddressStreet == null ? '' : _args_workAddressStreet, workAddressPostalCode = args.workAddressPostalCode, _args_homeFaxNumber = args.homeFaxNumber, homeFaxNumber = _args_homeFaxNumber == null ? '' : _args_homeFaxNumber, _args_homePhoneNumber = args.homePhoneNumber, homePhoneNumber = _args_homePhoneNumber == null ? '' : _args_homePhoneNumber, _args_homeAddressCountry = args.homeAddressCountry, homeAddressCountry = _args_homeAddressCountry == null ? '' : _args_homeAddressCountry, _args_homeAddressState = args.homeAddressState, homeAddressState = _args_homeAddressState == null ? '' : _args_homeAddressState, _args_homeAddressCity = args.homeAddressCity, homeAddressCity = _args_homeAddressCity == null ? '' : _args_homeAddressCity, _args_homeAddressStreet = args.homeAddressStreet, homeAddressStreet = _args_homeAddressStreet == null ? '' : _args_homeAddressStreet, _args_homeAddressPostalCode = args.homeAddressPostalCode, homeAddressPostalCode = _args_homeAddressPostalCode == null ? '' : _args_homeAddressPostalCode;
                const contactInfo: contact.Contact = {
                    name: {
                        givenName: firstName!,
                        fullName: lastName! + middleName! + firstName!
                    }
                };
                if (nickName) {
                    contactInfo.nickName = {
                        nickName: nickName!
                    } as contact.NickName;
                }
                if (lastName) {
                    contactInfo.name!.familyName = lastName;
                }
                if (middleName) {
                    contactInfo.name!.middleName = middleName;
                }
                if (email) {
                    contactInfo.emails = [
                        {
                            email: email!,
                            displayName: '邮箱'
                        } as contact.Email
                    ];
                }
                if (photoFilePath) {
                    contactInfo.portrait = {
                        uri: photoFilePath
                    } as contact.Portrait;
                }
                if (url) {
                    contactInfo.websites = [
                        {
                            website: url
                        } as contact.Website
                    ];
                }
                if (remark) {
                    contactInfo.note = {
                        noteContent: remark
                    } as contact.Note;
                }
                if (organization) {
                    contactInfo.organization = {
                        name: organization,
                        title: title!
                    } as contact.Organization;
                }
                const phoneNumbers: contact.PhoneNumber[] = [];
                if (homePhoneNumber) {
                    phoneNumbers.push({
                        phoneNumber: homePhoneNumber!,
                        labelId: contact.PhoneNumber.NUM_HOME
                    } as contact.PhoneNumber);
                }
                if (mobilePhoneNumber) {
                    phoneNumbers.push({
                        phoneNumber: mobilePhoneNumber!,
                        labelId: contact.PhoneNumber.NUM_MOBILE
                    } as contact.PhoneNumber);
                }
                if (homeFaxNumber) {
                    phoneNumbers.push({
                        phoneNumber: homeFaxNumber!,
                        labelId: contact.PhoneNumber.NUM_FAX_HOME
                    } as contact.PhoneNumber);
                }
                if (workFaxNumber) {
                    phoneNumbers.push({
                        phoneNumber: workFaxNumber!,
                        labelId: contact.PhoneNumber.NUM_FAX_WORK
                    } as contact.PhoneNumber);
                }
                if (workPhoneNumber) {
                    phoneNumbers.push({
                        phoneNumber: workPhoneNumber!,
                        labelId: contact.PhoneNumber.NUM_WORK
                    } as contact.PhoneNumber);
                }
                if (hostNumber) {
                    phoneNumbers.push({
                        phoneNumber: hostNumber!,
                        labelId: contact.PhoneNumber.NUM_COMPANY_MAIN
                    } as contact.PhoneNumber);
                }
                if (phoneNumbers.length)
                    contactInfo.phoneNumbers = phoneNumbers;
                const postalAddresses: contact.PostalAddress[] = [];
                if (homeAddressCity || homeAddressCountry || homeAddressPostalCode || homeAddressStreet) {
                    postalAddresses.push({
                        city: homeAddressCity!,
                        country: homeAddressCountry!,
                        postcode: homeAddressPostalCode!,
                        street: homeAddressStreet!,
                        postalAddress: `${homeAddressCountry!}${homeAddressState!}${homeAddressCity!}${homeAddressStreet!}`,
                        labelId: contact.PostalAddress.ADDR_HOME
                    } as contact.PostalAddress);
                }
                if (workAddressCity || workAddressCountry || workAddressPostalCode || workAddressStreet) {
                    postalAddresses.push({
                        city: workAddressCity!,
                        country: workAddressCountry!,
                        postcode: workAddressPostalCode!,
                        street: workAddressStreet!,
                        postalAddress: `${workAddressCountry!}${workAddressState!}${workAddressCity!}${workAddressStreet!}`,
                        labelId: contact.PostalAddress.ADDR_WORK
                    } as contact.PostalAddress);
                }
                if (addressCity || addressCountry || addressPostalCode || addressStreet) {
                    postalAddresses.push({
                        city: addressCity!,
                        country: addressCountry!,
                        postcode: addressPostalCode!,
                        street: addressStreet!,
                        postalAddress: `${addressCountry!}${addressState!}${addressCity!}${addressStreet!}`,
                        labelId: contact.PostalAddress.CUSTOM_LABEL
                    } as contact.PostalAddress);
                }
                if (postalAddresses.length)
                    contactInfo.postalAddresses = postalAddresses;
                contact.addContact(UTSHarmony.getUIAbilityContext()!, contactInfo).then((contactId) => {
                    executor.resolve(contactId);
                }).catch((err: BusinessError) => {
                    executor.reject(err.message);
                });
            }
            else {
                executor.reject('Permission denied');
            }
        }, () => executor.reject('Permission denied'));
    }, AddPhoneContactApiProtocol, AddPhoneContactApiOptions) as AddPhoneContact;
    const API_START_SOTER_AUTHENTICATION = 'startSoterAuthentication';
    const StartSoterAuthenticationApiOptions: ApiOptions<StartSoterAuthenticationOptions> = {
        formatArgs: new Map<string, ((value: string) => string | undefined)>([
            [
                'requestAuthModes',
                (value: string) => {
                    if (!value.includes('fingerPrint') && !value.includes('facial')) {
                        return 'requestAuthModes 填写错误';
                    }
                    return undefined;
                }
            ]
        ])
    };
    const StartSoterAuthenticationApiProtocols = new Map<string, ProtocolOptions>([
        [
            'requestAuthModes',
            {
                type: 'array',
                required: true
            }
        ],
        [
            'challenge',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'authContent',
            {
                type: 'string'
            }
        ]
    ]);
    const API_CHECK_IS_SOTER_ENROLLED_IN_DEVICE = 'checkIsSoterEnrolledInDevice';
    const checkAuthModes: SoterAuthMode[] = [
        'fingerPrint',
        'facial',
        'speech'
    ];
    const CheckIsSoterEnrolledInDeviceApiOptions: ApiOptions<CheckIsSoterEnrolledInDeviceOptions> = {
        formatArgs: new Map<string, ((value: string) => string | undefined)>([
            [
                'checkAuthMode',
                (value: string) => {
                    if (!checkAuthModes.includes(value as SoterAuthMode)) {
                        return 'checkAuthMode 填写错误';
                    }
                    return undefined;
                }
            ]
        ])
    };
    const CheckIsSoterEnrolledInDeviceProtocols = new Map<string, ProtocolOptions>([
        [
            'checkAuthMode',
            {
                type: 'string'
            }
        ]
    ]);
    const API_CHECK_IS_SUPPORT_SOTER_AUTHENTICATION = 'checkIsSupportSoterAuthentication';
    const getErrorMessage = (code: number): string => {
        switch (code) {
            case 201:
                return "权限认证失败";
            case 401:
                return "参数不正确。可能的一个原因: 强制参数未指定";
            case userAuth.UserAuthResultCode.FAIL:
                return "认证失败";
            case userAuth.UserAuthResultCode.GENERAL_ERROR:
                return "操作通用错误";
            case userAuth.UserAuthResultCode.CANCELED:
                return "操作取消";
            case userAuth.UserAuthResultCode.TIMEOUT:
                return "操作超时";
            case userAuth.UserAuthResultCode.TYPE_NOT_SUPPORT:
                return "不支持的认证类型";
            case userAuth.UserAuthResultCode.TRUST_LEVEL_NOT_SUPPORT:
                return "不支持的认证等级";
            case userAuth.UserAuthResultCode.BUSY:
                return "忙碌状态";
            case userAuth.UserAuthResultCode.LOCKED:
                return "认证器已锁定";
            case userAuth.UserAuthResultCode.NOT_ENROLLED:
                return "用户未录入认证信息";
            case userAuth.UserAuthResultCode.CANCELED_FROM_WIDGET:
                return "切换到自定义身份验证过程";
            case 12500013:
                return "系统锁屏密码过期";
            default:
                return '';
        }
    };
    const getUniErrMsg = (code: number): number => {
        switch (code) {
            case 201:
                return 90002;
            case 401:
                return 90004;
            case userAuth.UserAuthResultCode.FAIL:
                return 90009;
            case userAuth.UserAuthResultCode.GENERAL_ERROR:
                return 90007;
            case userAuth.UserAuthResultCode.CANCELED:
                return 90008;
            case userAuth.UserAuthResultCode.TIMEOUT:
                return 90007;
            case userAuth.UserAuthResultCode.TYPE_NOT_SUPPORT:
                return 90003;
            case userAuth.UserAuthResultCode.TRUST_LEVEL_NOT_SUPPORT:
                return 90003;
            case userAuth.UserAuthResultCode.BUSY:
                return 90010;
            case userAuth.UserAuthResultCode.LOCKED:
                return 90010;
            case userAuth.UserAuthResultCode.NOT_ENROLLED:
                return 90011;
            case userAuth.UserAuthResultCode.CANCELED_FROM_WIDGET:
                return userAuth.UserAuthResultCode.CANCELED_FROM_WIDGET;
            case 12500013:
                return 12500013;
            default:
                return -1;
        }
    };
    const toUint8Arr = (str: string) => {
        const buffer: number[] = [];
        for (let i of str) {
            const _code: number = i.charCodeAt(0);
            if (_code < 0x80) {
                buffer.push(_code);
            }
            else if (_code < 0x800) {
                buffer.push(0xc0 + (_code >> 6));
                buffer.push(0x80 + (_code & 0x3f));
            }
            else if (_code < 0x10000) {
                buffer.push(0xe0 + (_code >> 12));
                buffer.push(0x80 + (_code >> 6 & 0x3f));
                buffer.push(0x80 + (_code & 0x3f));
            }
        }
        return Uint8Array.from(buffer);
    };
    const startSoterAuthentication: StartSoterAuthentication = defineAsyncApi<StartSoterAuthenticationOptions, StartSoterAuthenticationSuccess>(API_START_SOTER_AUTHENTICATION, (args: StartSoterAuthenticationOptions, executor: ApiExecutor<StartSoterAuthenticationSuccess>) => {
        const authType: userAuth.UserAuthType[] = [];
        args.requestAuthModes.forEach((item) => {
            if (item === 'fingerPrint') {
                authType.push(userAuth.UserAuthType.FINGERPRINT);
            }
            else if (item === 'facial') {
                authType.push(userAuth.UserAuthType.FACE);
            }
        });
        const challengeArr = toUint8Arr(args.challenge ?? '');
        const authContent = args.authContent ?? '';
        try {
            const auth = userAuth.getUserAuthInstance({
                challenge: challengeArr,
                authType,
                authTrustLevel: userAuth.AuthTrustLevel.ATL1
            } as userAuth.AuthParam, {
                title: authContent
            } as userAuth.WidgetParam);
            auth.on("result", {
                onResult: (result: userAuth.UserAuthResult) => {
                    if (result.result === userAuth.UserAuthResultCode.SUCCESS) {
                        executor.resolve({
                            errCode: 0,
                            authMode: result.authType === userAuth.UserAuthType.FINGERPRINT ? 'fingerPrint' : 'facial'
                        } as StartSoterAuthenticationSuccess);
                    }
                    else {
                        const errMsg = getErrorMessage(result.result);
                        const errCode = getUniErrMsg(result.result);
                        executor.reject(errMsg, {
                            errCode
                        } as ApiError);
                    }
                }
            } as userAuth.IAuthCallback);
            if (authContent) {
                promptAction.showToast({
                    message: authContent
                } as promptAction.ShowToastOptions);
            }
            auth.start();
        }
        catch (error) {
            const code = (error as BusinessError__1).code;
            executor.reject(getErrorMessage(code), {
                errCode: getUniErrMsg(code)
            } as ApiError);
        }
    }, StartSoterAuthenticationApiProtocols, StartSoterAuthenticationApiOptions) as StartSoterAuthentication;
    const fingerPrintAvailable = () => {
        try {
            userAuth.getAvailableStatus(userAuth.UserAuthType.FINGERPRINT, userAuth.AuthTrustLevel.ATL1);
            return true;
        }
        catch (error) {
            if ([
                userAuth.UserAuthResultCode.NOT_ENROLLED,
                userAuth.UserAuthResultCode.PIN_EXPIRED
            ].includes((error as BusinessError__1).code)) {
                return true;
            }
            return false;
        }
    };
    const faceAvailable = () => {
        try {
            userAuth.getAvailableStatus(userAuth.UserAuthType.FACE, userAuth.AuthTrustLevel.ATL1);
            return true;
        }
        catch (error) {
            if ([
                userAuth.UserAuthResultCode.NOT_ENROLLED,
                userAuth.UserAuthResultCode.PIN_EXPIRED
            ].includes((error as BusinessError__1).code)) {
                return true;
            }
            return false;
        }
    };
    const PERMISSIONS = [
        'ohos.permission.ACCESS_BIOMETRIC'
    ];
    const checkIsSupportSoterAuthentication: CheckIsSupportSoterAuthentication = defineAsyncApi<CheckIsSupportSoterAuthenticationOptions, CheckIsSupportSoterAuthenticationSuccess>(API_CHECK_IS_SUPPORT_SOTER_AUTHENTICATION, (args: CheckIsSupportSoterAuthenticationOptions, executor: ApiExecutor<CheckIsSupportSoterAuthenticationSuccess>) => {
        UTSHarmony.requestSystemPermission(PERMISSIONS, (allRight: boolean) => {
            if (allRight) {
                try {
                    const supportMode: SoterAuthMode[] = [];
                    if (fingerPrintAvailable())
                        supportMode.push('fingerPrint');
                    if (faceAvailable())
                        supportMode.push('facial');
                    return executor.resolve({
                        supportMode,
                        errMsg: ''
                    } as CheckIsSupportSoterAuthenticationSuccess);
                }
                catch (error) {
                    const code = (error as BusinessError__1).code;
                    executor.reject(getErrorMessage(code), {
                        errCode: getUniErrMsg(code)
                    } as ApiError);
                }
            }
            else {
                executor.reject(getErrorMessage(201));
            }
        }, () => {
            executor.reject(getErrorMessage(201));
        });
    }) as CheckIsSupportSoterAuthentication;
    const getFingerPrintEnrolledState = () => {
        userAuth.getEnrolledState(userAuth.UserAuthType.FINGERPRINT);
        return true;
    };
    const getFaceEnrolledState = () => {
        userAuth.getEnrolledState(userAuth.UserAuthType.FACE);
        return true;
    };
    const harmonyCheckIsSoterEnrolledInDevice = (checkAuthMode: SoterAuthMode): boolean => {
        if (checkAuthMode === 'fingerPrint') {
            return getFingerPrintEnrolledState();
        }
        else if (checkAuthMode === 'facial') {
            return getFaceEnrolledState();
        }
        return false;
    };
    const checkIsSoterEnrolledInDevice: CheckIsSoterEnrolledInDevice = defineAsyncApi<CheckIsSoterEnrolledInDeviceOptions, CheckIsSoterEnrolledInDeviceSuccess>(API_CHECK_IS_SOTER_ENROLLED_IN_DEVICE, (args: CheckIsSoterEnrolledInDeviceOptions, executor: ApiExecutor<CheckIsSoterEnrolledInDeviceSuccess>) => {
        UTSHarmony.requestSystemPermission(PERMISSIONS, (allRight: boolean) => {
            if (allRight) {
                try {
                    const isEnrolled = harmonyCheckIsSoterEnrolledInDevice(args.checkAuthMode);
                    executor.resolve({
                        isEnrolled,
                        errMsg: ''
                    } as CheckIsSoterEnrolledInDeviceSuccess);
                }
                catch (error) {
                    const code = (error as BusinessError__1).code;
                    executor.reject(getErrorMessage(code), {
                        errCode: getUniErrMsg(code)
                    } as ApiError);
                }
            }
            else {
                executor.reject(getErrorMessage(201));
            }
        }, () => {
            executor.reject(getErrorMessage(201));
        });
    }, CheckIsSoterEnrolledInDeviceProtocols, CheckIsSoterEnrolledInDeviceApiOptions) as CheckIsSoterEnrolledInDevice;
    const API_CHOOSE_MEDIA = 'chooseMedia';
    const ChooseMediaApiProtocol = new Map<string, ProtocolOptions>([
        [
            'count',
            {
                type: 'number',
                required: false
            }
        ],
        [
            'mediaType',
            {
                type: 'array',
                required: false
            }
        ],
        [
            'sourceType',
            {
                type: 'array',
                required: false
            }
        ],
        [
            'maxDuration',
            {
                type: 'number',
                required: false
            }
        ],
        [
            'camera',
            {
                type: 'string',
                required: false
            }
        ]
    ]);
    const ChooseMediaApiOptions: ApiOptions<ChooseMediaOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'count',
                (count: number, params: ChooseMediaOptions) => {
                    if (count == null) {
                        params.count = 9;
                    }
                    if (params.count != null && params.count > 9) {
                        params.count = 9;
                    }
                }
            ],
            [
                'mediaType',
                (mediaType: string[], params: ChooseMediaOptions) => {
                    if (mediaType == null) {
                        params.mediaType = [
                            'image',
                            'video'
                        ];
                    }
                }
            ],
            [
                'sourceType',
                (sourceType: string[], params: ChooseMediaOptions) => {
                    if (sourceType == null) {
                        params.sourceType = [
                            'album',
                            'camera'
                        ];
                    }
                }
            ],
            [
                'maxDuration',
                (maxDuration: number, params: ChooseMediaOptions) => {
                    if (maxDuration == null) {
                        params.maxDuration = 10;
                    }
                }
            ],
            [
                'camera',
                (camera: string, params: ChooseMediaOptions) => {
                    if (camera == null) {
                        params.camera = 'back';
                    }
                }
            ]
        ])
    };
    let id: number = 0;
    const getVideoThumbnail = async (videoUri: string, pixelMap: image.PixelMap) => {
        const imagePacker: image.ImagePacker = image.createImagePacker();
        const uriInstance = new uri.URI(videoUri);
        const tempFileName = `${uriInstance.getLastSegment().split('.').shift()}_thumbnail_${id++}.jpg`;
        const tempDirPath = `${getEnv().CACHE_PATH}/uni-media`;
        if (!fs.accessSync(tempDirPath)) {
            fs.mkdirSync(tempDirPath, true);
        }
        const tempFilePath: string = `${tempDirPath}/${tempFileName}`;
        const file = fs.openSync(tempFilePath, fs.OpenMode.CREATE | fs.OpenMode.READ_WRITE);
        if (!fs.accessSync(tempDirPath)) {
            fs.mkdirSync(tempDirPath, true);
        }
        await imagePacker.packToFile(pixelMap, file.fd, {
            format: 'image/jpeg',
            quality: 80
        } as image.PackingOption);
        await fs.close(file);
        await pixelMap.release();
        return tempFilePath;
    };
    const getMediaAssetInfo = async (uri: string): Promise<AssetInfo> => {
        const accessHelper = await photoAccessHelper.getPhotoAccessHelper(getAbilityContext()!);
        const predicates = new dataSharePredicates.DataSharePredicates();
        predicates.equalTo('uri', uri);
        const fetchResult: photoAccessHelper.FetchResult<photoAccessHelper.PhotoAsset> = await accessHelper.getAssets({
            fetchColumns: [
                photoAccessHelper.PhotoKeys.URI,
                photoAccessHelper.PhotoKeys.PHOTO_TYPE,
                photoAccessHelper.PhotoKeys.WIDTH,
                photoAccessHelper.PhotoKeys.HEIGHT,
                photoAccessHelper.PhotoKeys.SIZE,
                photoAccessHelper.PhotoKeys.DURATION,
                photoAccessHelper.PhotoKeys.ORIENTATION
            ],
            predicates
        } as photoAccessHelper.FetchOptions);
        const asset: photoAccessHelper.PhotoAsset = await fetchResult.getFirstObject();
        const photoType = asset.photoType;
        const byteSize = asset.get(photoAccessHelper.PhotoKeys.SIZE) as number;
        const width = asset.get(photoAccessHelper.PhotoKeys.WIDTH) as number;
        const height = asset.get(photoAccessHelper.PhotoKeys.HEIGHT) as number;
        const duration = asset.get(photoAccessHelper.PhotoKeys.DURATION) as number;
        let thumbTempFilePath = '';
        if (photoType === photoAccessHelper.PhotoType.VIDEO) {
            const thumbnailPixelMap = await asset.getThumbnail({
                width,
                height
            } as image.Size);
            try {
                thumbTempFilePath = await getVideoThumbnail(uri, thumbnailPixelMap);
            }
            catch (error) { }
        }
        fetchResult.close();
        await accessHelper.release();
        return {
            fileType: photoType === photoAccessHelper.PhotoType.VIDEO ? 'video' : 'image',
            size: byteSize / 1024,
            byteSize,
            width,
            height,
            duration,
            thumbTempFilePath
        } as AssetInfo;
    };
    const _chooseMedia = async (options: __ChooseMediaOptions): Promise<_chooseMediaSuccessCallbackResult> => {
        const photoSelectOptions = new photoAccessHelper.PhotoSelectOptions();
        const mimeType = options.mimeType;
        photoSelectOptions.MIMEType = mimeType;
        if (mimeType === photoAccessHelper.PhotoViewMIMETypes.VIDEO_TYPE) {
            photoSelectOptions.maxSelectNumber = 1;
        }
        else {
            photoSelectOptions.maxSelectNumber = options.count || 9;
        }
        photoSelectOptions.isOriginalSupported = options.isOriginalSupported;
        photoSelectOptions.isPhotoTakingSupported = !(options.sourceType && !options.sourceType.includes('camera'));
        const photoPicker = new photoAccessHelper.PhotoViewPicker();
        const photoSelectResult = await photoPicker.select(photoSelectOptions);
        const uris = photoSelectResult.photoUris;
        const tempFiles: _MediaFile[] = [];
        const createMediaFile: Promise<void>[] = [];
        uris.forEach((uri) => {
            createMediaFile.push(new Promise(async (resolve) => {
                const assetInfo = await getMediaAssetInfo(uri);
                if (assetInfo.fileType === 'video') {
                    tempFiles.push({
                        fileType: assetInfo.fileType,
                        tempFilePath: uri,
                        size: assetInfo.size,
                        byteSize: assetInfo.byteSize,
                        duration: assetInfo.duration,
                        width: assetInfo.width,
                        height: assetInfo.height,
                        thumbTempFilePath: assetInfo.thumbTempFilePath
                    } as _MediaFile);
                }
                else if (assetInfo.fileType === 'image') {
                    tempFiles.push({
                        fileType: assetInfo.fileType,
                        tempFilePath: uri,
                        size: assetInfo.byteSize
                    } as _MediaFile);
                }
                resolve();
            }));
        });
        await Promise.all(createMediaFile);
        return {
            tempFiles
        } as _chooseMediaSuccessCallbackResult;
    };
    const ChooseMediaUniErrors: Map<number, string> = new Map([
        [
            1101001,
            'user cancel'
        ],
        [
            1101005,
            "No Permission"
        ],
        [
            1101006,
            "save error"
        ],
        [
            1101008,
            'camera error'
        ]
    ]);
    class ChooseMediaErrorImpl extends UniError implements IChooseMediaError {
        errCode: ChooseMediaErrorCode;
        constructor(errCode: ChooseMediaErrorCode, uniErrorSubject: string = 'uni-chooseMedia') {
            super();
            this.errSubject = uniErrorSubject;
            this.errCode = errCode;
            this.errMsg = ChooseMediaUniErrors.get(errCode) ?? "";
        }
    }
    const getHMCameraPosition = (cameraType: CameraPosition) => {
        switch (cameraType) {
            case 'back':
                return camera.CameraPosition.CAMERA_POSITION_BACK;
            case 'front':
                return camera.CameraPosition.CAMERA_POSITION_FRONT;
            default:
                return camera.CameraPosition.CAMERA_POSITION_BACK;
        }
    };
    const getCameraPickerMediaTypes = (UniMediaTypes: UNI_MEDIA_TYPE[]): cameraPicker.PickerMediaType[] => {
        let mediaTypes: Array<cameraPicker.PickerMediaType> = [];
        if (UniMediaTypes.includes('mix')) {
            mediaTypes.push(cameraPicker.PickerMediaType.PHOTO, cameraPicker.PickerMediaType.VIDEO);
        }
        else {
            if (UniMediaTypes.includes('image')) {
                mediaTypes.push(cameraPicker.PickerMediaType.PHOTO);
            }
            if (UniMediaTypes.includes('video')) {
                mediaTypes.push(cameraPicker.PickerMediaType.VIDEO);
            }
        }
        return mediaTypes;
    };
    const _takeCamera = async (args: ChooseMediaOptions, executor: ApiExecutor<ChooseMediaSuccess>) => {
        try {
            let pickerProfile: cameraPicker.PickerProfile = {
                cameraPosition: getHMCameraPosition(args?.camera ?? 'back'),
                videoDuration: args?.maxDuration ?? 10
            };
            const mediaTypes = getCameraPickerMediaTypes((args.mediaType ?? []) as UNI_MEDIA_TYPE[]);
            const res = await cameraPicker.pick(UTSHarmony.getUIAbilityContext()!, mediaTypes, pickerProfile);
            if (res.resultCode === -1) {
                const err = new ChooseMediaErrorImpl(1101001);
                executor.reject(err.message, err as ApiError);
            }
            else {
                const assetInfo = await getMediaAssetInfo(res.resultUri);
                const isVideo = assetInfo.fileType === 'video';
                let tempFile: ChooseMediaTempFile = {
                    fileType: assetInfo.fileType,
                    tempFilePath: res.resultUri,
                    size: !isVideo ? assetInfo.byteSize : assetInfo.size,
                    byteSize: null,
                    thumbTempFilePath: null,
                    duration: null,
                    height: null,
                    width: null
                };
                if (isVideo) {
                    tempFile.thumbTempFilePath = assetInfo.thumbTempFilePath!;
                    tempFile.byteSize = assetInfo.byteSize!;
                    tempFile.duration = assetInfo.duration!;
                    tempFile.height = assetInfo.height!;
                    tempFile.width = assetInfo.width!;
                }
                executor.resolve({
                    type: 'mix',
                    tempFiles: [
                        tempFile
                    ]
                } as ChooseMediaSuccess);
            }
        }
        catch (error) {
            const err = new ChooseMediaErrorImpl(1101008);
            executor.reject(err.message, err as ApiError);
        }
    };
    const __chooseMedia = async (args: ChooseMediaOptions, mimeType: photoAccessHelper__1.PhotoViewMIMETypes, executor: ApiExecutor<ChooseMediaSuccess>) => {
        if (args.sourceType?.length === 1 && args.sourceType[0] === 'camera') {
            _takeCamera(args, executor);
        }
        else {
            _chooseMedia({
                mimeType,
                sourceType: [
                    "album"
                ],
                count: args.count!
            } as __ChooseMediaOptions).then((res) => {
                executor.resolve({
                    type: mimeType === photoAccessHelper__1.PhotoViewMIMETypes.IMAGE_TYPE ? 'image' : mimeType === photoAccessHelper__1.PhotoViewMIMETypes.VIDEO_TYPE ? 'video' : 'mix',
                    tempFiles: res.tempFiles.map((tempFile): ChooseMediaTempFile => {
                        if (tempFile.fileType === 'image') {
                            return {
                                fileType: tempFile.fileType,
                                tempFilePath: tempFile.tempFilePath,
                                size: tempFile.size
                            } as ChooseMediaTempFile;
                        }
                        return {
                            thumbTempFilePath: tempFile.thumbTempFilePath,
                            tempFilePath: tempFile.tempFilePath,
                            duration: tempFile.duration,
                            size: tempFile.size,
                            height: tempFile.height,
                            width: tempFile.width,
                            fileType: tempFile.fileType
                        } as ChooseMediaTempFile;
                    })
                } as ChooseMediaSuccess);
            }).catch((err: Error) => {
                executor.reject(err.message);
            });
        }
    };
    const chooseMedia: ChooseMedia = defineAsyncApi<ChooseMediaOptions, ChooseMediaSuccess>(API_CHOOSE_MEDIA, async (args: ChooseMediaOptions, executor: ApiExecutor<ChooseMediaSuccess>) => {
        if (args.mediaType?.length === 1 && args.mediaType[0] === 'image') {
            __chooseMedia(args, photoAccessHelper__1.PhotoViewMIMETypes.IMAGE_TYPE, executor);
            return;
        }
        if (args.mediaType?.length === 1 && args.mediaType[0] === 'video') {
            __chooseMedia(args, photoAccessHelper__1.PhotoViewMIMETypes.VIDEO_TYPE, executor);
            return;
        }
        if (args.sourceType?.length === 1 && args.sourceType[0] === 'camera') {
            _takeCamera(args, executor);
        }
        else {
            uni.showActionSheet({
                itemList: [
                    '拍摄',
                    '从相册选择'
                ],
                success: (e) => {
                    if (e.tapIndex === 0) {
                        _takeCamera(args, executor);
                    }
                    else if (e.tapIndex === 1) {
                        __chooseMedia(args, photoAccessHelper__1.PhotoViewMIMETypes.IMAGE_VIDEO_TYPE, executor);
                    }
                },
                fail: (e) => {
                    if (e.errMsg.includes('cancel')) {
                        executor.reject('cancel');
                    }
                    else {
                        executor.reject(e.errMsg);
                    }
                }
            } as ChooseMediaShowActionSheetOptions);
        }
    }, ChooseMediaApiProtocol, ChooseMediaApiOptions) as ChooseMedia;
    const API_GET_CLIPBOARD_DATA = 'getClipboardData';
    const API_SET_CLIPBOARD_DATA = 'setClipboardData';
    const SetClipboardDataApiOptions: ApiOptions<SetClipboardDataOptions> = {
        formatArgs: new Map<string, boolean>([
            [
                'showToast',
                true
            ]
        ])
    };
    const SetClipboardDataProtocol = new Map<string, ProtocolOptions>([
        [
            'data',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'showToast',
            {
                type: 'boolean'
            }
        ]
    ]);
    const getString = (callback: ClipboardCallback) => {
        const systemPasteboard: pasteboard.SystemPasteboard = pasteboard.getSystemPasteboard();
        UTSHarmony.requestSystemPermission([
            'ohos.permission.READ_PASTEBOARD'
        ], (allRight: boolean) => {
            if (allRight) {
                const pasteData = systemPasteboard.getDataSync();
                try {
                    const text: string = pasteData.getPrimaryText();
                    callback({
                        data: text,
                        result: 'success'
                    } as ClipboardCallbackOptions);
                }
                catch (err) {
                    callback({
                        data: (err as BusinessError__2<void>).message,
                        result: 'fail'
                    } as ClipboardCallbackOptions);
                }
            }
            else {
                callback({
                    data: 'Permission denied',
                    result: 'fail'
                } as ClipboardCallbackOptions);
            }
        }, () => {
            callback({
                data: 'Permission denied',
                result: 'fail'
            } as ClipboardCallbackOptions);
        });
    };
    const setString = (data: string) => {
        const pasteData: pasteboard.PasteData = pasteboard.createData(pasteboard.MIMETYPE_TEXT_PLAIN, data);
        const systemPasteboard: pasteboard.SystemPasteboard = pasteboard.getSystemPasteboard();
        try {
            systemPasteboard.setDataSync(pasteData);
            return {
                data,
                result: 'success'
            } as ClipboardCallbackOptions;
        }
        catch (err) {
            return {
                data: (err as BusinessError__2<void>).message,
                result: 'fail'
            } as ClipboardCallbackOptions;
        }
    };
    const getClipboardData: GetClipboardData = defineAsyncApi<GetClipboardDataOptions, GetClipboardDataSuccess>(API_GET_CLIPBOARD_DATA, (_: GetClipboardDataOptions, res: ApiExecutor<GetClipboardDataSuccess>) => {
        getString((ret: ClipboardCallbackOptions) => {
            if (ret.result === 'success') {
                res.resolve({
                    data: ret.data
                } as GetClipboardDataSuccess);
            }
            else {
                res.reject('getClipboardData:fail ' + ret.data);
            }
        });
    }) as GetClipboardData;
    const setClipboardData: SetClipboardData = defineAsyncApi<SetClipboardDataOptions, SetClipboardDataSuccess>(API_SET_CLIPBOARD_DATA, (options: SetClipboardDataOptions, res: ApiExecutor<SetClipboardDataSuccess>) => {
        const ret = setString(options.data);
        if (ret.result === 'success') {
            res.resolve();
        }
        else {
            res.reject('setClipboardData:fail ' + ret.data);
        }
    }, SetClipboardDataProtocol, SetClipboardDataApiOptions) as SetClipboardData;
    const API_CREATE_INNER_AUDIO_CONTEXT = 'createInnerAudioContext';
    const isFileUri = (path: string) => {
        return path && typeof path === 'string' && (path.startsWith('file://') || path.startsWith('datashare://'));
    };
    const isSandboxPath = (path: string) => {
        return path && typeof path === 'string' && path.startsWith('/data/storage/');
    };
    const getFdFromUriOrSandBoxPath = (uri: string) => {
        try {
            const file = fileIo.openSync(uri, fileIo.OpenMode.READ_ONLY);
            return file.fd;
        }
        catch (error) {
            console.info(`[AdvancedAPI] Can not get file from uri: ${uri} `);
        }
        throw new Error('file is not exist');
    };
    const callCallbacks = (callbacks: Function[], ...args: Object[]) => {
        callbacks.forEach((cb) => {
            typeof cb === 'function' && cb(...args);
        });
    };
    const remoteCallback = (callbacks: Function[], callback: Function) => {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
        }
    };
    class AudioPlayerError {
        errMsg: string;
        errCode: number;
        constructor(errMsg: string, errCode: number) {
            this.errMsg = errMsg;
            this.errCode = errCode;
        }
    }
    class AudioPlayerCallback {
        onCanplayCallbacks: Function[] = [];
        onPlayCallbacks: Function[] = [];
        onPauseCallbacks: Function[] = [];
        onStopCallbacks: Function[] = [];
        onEndedCallbacks: Function[] = [];
        onTimeUpdateCallbacks: Function[] = [];
        onErrorCallbacks: Function[] = [];
        onWaitingCallbacks: Function[] = [];
        onSeekingCallbacks: Function[] = [];
        onSeekedCallbacks: Function[] = [];
        constructor() { }
        canPlay() {
            callCallbacks(this.onCanplayCallbacks);
        }
        onCanplay(callback: Function) {
            this.onCanplayCallbacks.push(callback);
        }
        offCanplay(callback: Function) {
            remoteCallback(this.onCanplayCallbacks, callback);
        }
        play() {
            callCallbacks(this.onPlayCallbacks);
        }
        onPlay(callback: Function) {
            this.onPlayCallbacks.push(callback);
        }
        offPlay(callback: Function) {
            remoteCallback(this.onPlayCallbacks, callback);
        }
        pause() {
            callCallbacks(this.onPauseCallbacks);
        }
        onPause(callback: Function) {
            this.onPauseCallbacks.push(callback);
        }
        offPause(callback: Function) {
            remoteCallback(this.onPauseCallbacks, callback);
        }
        stop() {
            callCallbacks(this.onStopCallbacks);
        }
        onStop(callback: Function) {
            this.onStopCallbacks.push(callback);
        }
        offStop(callback: Function) {
            remoteCallback(this.onStopCallbacks, callback);
        }
        ended() {
            callCallbacks(this.onEndedCallbacks);
        }
        onEnded(callback: Function) {
            this.onEndedCallbacks.push(callback);
        }
        offEnded(callback: Function) {
            remoteCallback(this.onEndedCallbacks, callback);
        }
        timeUpdate(time: number) {
            callCallbacks(this.onTimeUpdateCallbacks, time);
        }
        onTimeUpdate(callback: Function) {
            this.onTimeUpdateCallbacks.push(callback);
        }
        offTimeUpdate(callback: Function) {
            remoteCallback(this.onTimeUpdateCallbacks, callback);
        }
        error(res: AudioPlayerError) {
            callCallbacks(this.onErrorCallbacks, res);
        }
        onError(callback: Function) {
            this.onErrorCallbacks.push(callback);
        }
        offError(callback: Function) {
            remoteCallback(this.onErrorCallbacks, callback);
        }
        onPrev(callback: Function) {
            console.info('ios only');
        }
        onNext(callback: Function) {
            console.info('ios only');
        }
        waiting() {
            callCallbacks(this.onWaitingCallbacks);
        }
        onWaiting(callback: Function) {
            this.onWaitingCallbacks.push(callback);
        }
        offWaiting(callback: Function) {
            remoteCallback(this.onWaitingCallbacks, callback);
        }
        seeking() {
            callCallbacks(this.onSeekingCallbacks);
        }
        onSeeking(callback: Function) {
            this.onSeekingCallbacks.push(callback);
        }
        offSeeking(callback: Function) {
            remoteCallback(this.onSeekingCallbacks, callback);
        }
        seeked() {
            callCallbacks(this.onSeekedCallbacks);
        }
        onSeeked(callback: Function) {
            this.onSeekedCallbacks.push(callback);
        }
        offSeeked(callback: Function) {
            remoteCallback(this.onSeekedCallbacks, callback);
        }
    }
    const AUDIOS: Record<string, InnerAudioContext | undefined> = {};
    const AUDIO_PLAYERS: Record<string, media.AudioPlayer | undefined> = {};
    const LOG = (msg: string) => console.log(`[createInnerAudioContext]: ${msg}`);
    class STATE_TYPE {
        static IDLE: string = 'idle';
        static PLAYING: string = 'playing';
        static PAUSED: string = 'paused';
        static STOPPED: string = 'stopped';
        static ERROR: string = 'error';
    }
    class AudioPlayer implements InnerAudioContext {
        __v_skip: boolean = true;
        private audioPlayerCallback: AudioPlayerCallback = new AudioPlayerCallback();
        private _volume: number = 1;
        private _src: string = '';
        private _autoplay: boolean = false;
        private _startTime: number = 0;
        private _buffered: number = 0;
        private _title: string = '';
        private audioId: string = '';
        private _playbackRate: number = 1;
        readonly obeyMuteSwitch: boolean = false;
        constructor(audioId: string) {
            this.audioId = audioId;
            this.init();
        }
        init() {
            AUDIO_PLAYERS[this.audioId]?.on('dataLoad', () => {
                this.audioPlayerCallback.canPlay();
            });
            AUDIO_PLAYERS[this.audioId]?.on('play', () => {
                this.audioPlayerCallback.play();
            });
            AUDIO_PLAYERS[this.audioId]?.on('pause', () => {
                this.audioPlayerCallback.pause();
            });
            AUDIO_PLAYERS[this.audioId]?.on('finish', () => {
                this.audioPlayerCallback.ended();
            });
            AUDIO_PLAYERS[this.audioId]?.on('timeUpdate', (res) => {
                this.audioPlayerCallback.timeUpdate(res / 1000);
            });
            AUDIO_PLAYERS[this.audioId]?.on('error', (err) => {
                this.audioPlayerCallback.error(new AudioPlayerError(err.message, err.code));
            });
            AUDIO_PLAYERS[this.audioId]?.on('bufferingUpdate', (infoType, value) => {
                console.info(`[AdvancedAPI] audioPlayer bufferingUpdate ${infoType} ${value}`);
                if (infoType === media.BufferingInfoType.BUFFERING_PERCENT && value !== 0 && AUDIO_PLAYERS[this.audioId]) {
                    this._buffered = value;
                    if ((AUDIO_PLAYERS[this.audioId]!.currentTime / 1000) >= (AUDIO_PLAYERS[this.audioId]!.duration * value / 100000)) {
                        this.audioPlayerCallback.waiting();
                    }
                }
            });
            AUDIO_PLAYERS[this.audioId]?.on('audioInterrupt', (InterruptEvent) => {
                console.info('[AdvancedAPI]  audioInterrupt:' + JSON.stringify(InterruptEvent));
                if (AUDIO_PLAYERS[this.audioId] && InterruptEvent.hintType === audio.InterruptHint.INTERRUPT_HINT_PAUSE) {
                    AUDIO_PLAYERS[this.audioId]!.pause();
                }
            });
        }
        get duration() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return 0;
            }
            return audioPlayer.duration / 1000;
        }
        get currentTime() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return 0;
            }
            return audioPlayer.currentTime / 1000;
        }
        get paused() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return false;
            }
            return audioPlayer.state === STATE_TYPE.PAUSED;
        }
        get loop() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return false;
            }
            return audioPlayer.loop;
        }
        set loop(value) {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (audioPlayer) {
                audioPlayer.loop = value;
            }
        }
        get volume() {
            return this._volume;
        }
        set volume(value) {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (audioPlayer) {
                this._volume = value;
                audioPlayer.setVolume(value);
            }
        }
        get src() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return '';
            }
            return audioPlayer.src;
        }
        set src(value) {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (typeof value !== 'string') {
                this.audioPlayerCallback.error(new AudioPlayerError(`set src: ${value} is not string`, 10004));
                return;
            }
            if (!audioPlayer) {
                this.audioPlayerCallback.error(new AudioPlayerError(`player is not exist`, 10001));
                return;
            }
            value = getRealPath(value);
            if (value.startsWith('/')) {
                value = `file://${value}`;
            }
            if (!value || !(value.startsWith('http:') || value.startsWith('https:') || isFileUri(value) || isSandboxPath(value))) {
                LOG(`set src: ${value} is invalid`);
                return;
            }
            let path: string = '';
            if (value.startsWith('http:') || value.startsWith('https:')) {
                path = value;
            }
            else if (isFileUri(value) || isSandboxPath(value)) {
                try {
                    const fd = getFdFromUriOrSandBoxPath(value);
                    path = `fd://${fd}`;
                }
                catch (error) {
                    console.error(`${JSON.stringify(error)}`);
                }
            }
            if (audioPlayer.src && path !== audioPlayer.src) {
                audioPlayer.reset();
            }
            AUDIO_PLAYERS[this.audioId]!.src = path;
            this._src = value;
            if (this._autoplay) {
                audioPlayer.play();
                if (this._startTime) {
                    audioPlayer.seek(this._startTime);
                }
            }
        }
        get startTime() {
            return this._startTime / 1000;
        }
        set startTime(time: number) {
            this._startTime = time * 1000;
        }
        get autoplay() {
            return this._autoplay;
        }
        set autoplay(flag) {
            this._autoplay = flag;
        }
        get buffered() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer)
                return 0;
            return audioPlayer.duration * this._buffered / 100000;
        }
        set playbackRate(rate: number) {
            this.audioPlayerCallback.error(new AudioPlayerError('HarmonyOS Next Audio setting playbackRate is not supported.', -1));
        }
        get playbackRate() {
            return this._playbackRate;
        }
        play() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return;
            }
            const state = audioPlayer.state ?? '';
            if (![
                STATE_TYPE.PAUSED,
                STATE_TYPE.STOPPED,
                STATE_TYPE.IDLE
            ].includes(state)) {
                return;
            }
            if (this._src && audioPlayer.src === '') {
                this.src = this._src;
            }
            audioPlayer.play();
        }
        pause() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return;
            }
            const state = audioPlayer.state;
            if (STATE_TYPE.PLAYING !== state) {
                return;
            }
            audioPlayer.pause();
        }
        stop() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return;
            }
            if (![
                STATE_TYPE.PAUSED,
                STATE_TYPE.PLAYING
            ].includes(audioPlayer.state)) {
                return;
            }
            audioPlayer.stop();
            audioPlayer.reset();
            audioPlayer.src = this.src;
            this.audioPlayerCallback.stop();
        }
        seek(position: number) {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return;
            }
            const state = audioPlayer.state;
            if (![
                STATE_TYPE.PAUSED,
                STATE_TYPE.PLAYING,
                STATE_TYPE.IDLE
            ].includes(state)) {
                return;
            }
            this.audioPlayerCallback.seeking();
            audioPlayer.seek(position * 1000);
            this.audioPlayerCallback.seeked();
        }
        destroy() {
            const audioPlayer = AUDIO_PLAYERS[this.audioId];
            if (!audioPlayer) {
                return;
            }
            audioPlayer.release();
            AUDIO_PLAYERS[this.audioId] = undefined;
            AUDIOS[this.audioId] = undefined;
        }
        onCanplay(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onCanplay(callback);
        }
        onPlay(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onPlay(callback);
        }
        onPause(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onPause(callback);
        }
        onStop(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onStop(callback);
        }
        onEnded(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onEnded(callback);
        }
        onTimeUpdate(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onTimeUpdate(callback);
        }
        onError(callback: (result: ICreateInnerAudioContextFail) => void): void {
            this.audioPlayerCallback.onError(callback);
        }
        onWaiting(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onWaiting(callback);
        }
        onSeeking(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onSeeking(callback);
        }
        onSeeked(callback: (result: Object) => void): void {
            this.audioPlayerCallback.onSeeked(callback);
        }
        offCanplay(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offCanplay(callback);
        }
        offPlay(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offPlay(callback);
        }
        offPause(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offPause(callback);
        }
        offStop(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offStop(callback);
        }
        offEnded(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offEnded(callback);
        }
        offTimeUpdate(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offTimeUpdate(callback);
        }
        offError(callback: (result: ICreateInnerAudioContextFail) => void): void {
            this.audioPlayerCallback.offError(callback);
        }
        offWaiting(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offWaiting(callback);
        }
        offSeeking(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offSeeking(callback);
        }
        offSeeked(callback: (result: Object) => void): void {
            this.audioPlayerCallback.offSeeked(callback);
        }
    }
    const createAudioInstance = () => {
        const audioId = `${Date.now()}${Math.random()}`;
        AUDIO_PLAYERS[audioId] = media.createAudioPlayer();
        AUDIOS[audioId] = new AudioPlayer(audioId);
        return audioId;
    };
    const createInnerAudioContext: CreateInnerAudioContext = defineSyncApi<InnerAudioContext>(API_CREATE_INNER_AUDIO_CONTEXT, () => {
        const audioId = createAudioInstance();
        return AUDIOS[audioId];
    }) as CreateInnerAudioContext;
    const CREATE_WORKER = 'createWorker';
    const CreateWorkerApiProtocol = new Map<string, ProtocolOptions>([
        [
            'url',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const CreateWorkerUniErrorSubject = 'uni-createWorker';
    const WORKER_RUN_FAILED = 5000501;
    const WORKER_SERIALIZATION_FAILED = 5000502;
    const CreateWorkerUniErrorMap: Map<WorkerOnErrorCallbackResultErrorCode, string> = new Map([
        [
            5000501,
            'worker run failed.'
        ],
        [
            5000502,
            'worker serialization failed.'
        ],
        [
            5000503,
            'The Worker instance is not running.'
        ],
        [
            5000504,
            'The called API is not supported in the worker thread.'
        ],
        [
            5000505,
            'Worker initialization failed.'
        ],
        [
            5000506,
            'The worker file path is invalid.'
        ],
        [
            5000510,
            'An error occurred when a non-main thread called the worker api.'
        ],
        [
            5000511,
            'The worker thread is invalid.'
        ]
    ]);
    class WorkerOnErrorCallbackResultImpl extends UniError implements WorkerOnErrorCallbackResult {
        errCode: WorkerOnErrorCallbackResultErrorCode;
        constructor(errCode: WorkerOnErrorCallbackResultErrorCode, message: string | null = null) {
            super();
            this.errSubject = CreateWorkerUniErrorSubject;
            this.errCode = errCode;
            const errMsg = CreateWorkerUniErrorMap.get(errCode) ?? "";
            this.errMsg = message ? `${errMsg} reason:${message}` : errMsg;
        }
    }
    const transformErrorCode = (code: number): number => {
        switch (code) {
            case 10200004:
                return 5000503;
            case 10200005:
                return 5000504;
            case 10200003:
                return 5000505;
            case 10200007:
                return 5000506;
            default:
                break;
        }
        return 5000501;
    };
    const getNormalizedPath = (url: string): string => {
        return url.startsWith('/') ? url.slice(1) : url;
    };
    const __UNI_THREAD_WORKER_ALREADY__ = '__UNI_THREAD_WORKER_ALREADY__';
    const createWorker: CreateWorker = defineSyncApi<Worker>(CREATE_WORKER, (url: string): Worker => {
        try {
            const threadWorker = new worker.ThreadWorker(`entry/ets/${getNormalizedPath(url)}`);
            threadWorker.postMessage(__UNI_THREAD_WORKER_ALREADY__);
            const ThreadWorkerEventHub = new EventHub();
            threadWorker.onmessage = (event) => {
                ThreadWorkerEventHub.emit('message', event.data);
            };
            threadWorker.onmessageerror = (error) => {
                ThreadWorkerEventHub.emit('error', new WorkerOnErrorCallbackResultImpl(WORKER_SERIALIZATION_FAILED, error?.data));
            };
            if (deviceInfo.sdkApiVersion >= 18) {
                (threadWorker as any).onAllErrors = (error: ErrorEvent) => {
                    ThreadWorkerEventHub.emit('error', new WorkerOnErrorCallbackResultImpl(WORKER_RUN_FAILED, `${error.message} in ${error.filename}(${error.lineno}:${error.colno})`));
                };
            }
            else {
                threadWorker.onerror = (error) => {
                    ThreadWorkerEventHub.emit('error', new WorkerOnErrorCallbackResultImpl(WORKER_RUN_FAILED, `${error.message} in ${error.filename}(${error.lineno}:${error.colno})`));
                };
            }
            class WorkerImpl implements Worker {
                __v_skip: boolean = true;
                _threadWorker: worker.ThreadWorker;
                constructor() {
                    this._threadWorker = threadWorker;
                }
                onMessage(callback: WorkerOnMessageCallback): void {
                    ThreadWorkerEventHub.on('message', callback);
                }
                onError(callback: WorkerOnErrorCallback): void {
                    ThreadWorkerEventHub.on('error', callback);
                }
                postMessage(message: Object, options: WorkerPostMessageOptions | null = null): void {
                    if (message instanceof UTSJSONObject) {
                        message = JSON.parse(JSON.stringify(message));
                    }
                    if (options?.harmonySendable) {
                        if (options?.transfer && options.transfer.length > 0) {
                            this._threadWorker?.postMessageWithSharedSendable(message, options.transfer as ArrayBuffer[]);
                        }
                        else {
                            this._threadWorker?.postMessageWithSharedSendable(message);
                        }
                        return;
                    }
                    else if (options?.transfer && options.transfer.length > 0) {
                        this._threadWorker?.postMessage(message, options.transfer as ArrayBuffer[]);
                    }
                    else {
                        this._threadWorker?.postMessage(message);
                    }
                }
                terminate(): void {
                    this._threadWorker.removeAllListener();
                    this._threadWorker.terminate();
                    ThreadWorkerEventHub.dispose();
                }
            }
            return new WorkerImpl();
        }
        catch (error) {
            const errorCode = transformErrorCode((error as BusinessError__3).code);
            throw new WorkerOnErrorCallbackResultImpl(errorCode as WorkerOnErrorCallbackResultErrorCode, (error as BusinessError__3).message);
        }
    }, CreateWorkerApiProtocol) as CreateWorker;
    const API_$_ON = '$on';
    const API_$_ONCE = '$once';
    const API_$_OFF = '$off';
    const API_$_EMIT = '$emit';
    const emitterStore = new Map<string, IUniEventEmitter>();
    const getEmitter = (): IUniEventEmitter => {
        const mp = getCurrentMP();
        const id = mp.appId as string;
        if (emitterStore.has(id)) {
            return emitterStore.get(id) as IUniEventEmitter;
        }
        const emitter = new Emitter() as IUniEventEmitter;
        emitterStore.set(id, emitter);
        mp.on('beforeClose', () => {
            emitterStore.delete(id);
        });
        return emitter;
    };
    const $on: $On = defineSyncApi<number>(API_$_ON, (eventName: string, callback: Function) => {
        return getEmitter().on(eventName, callback);
    }) as $On;
    const $once: $Once = defineSyncApi<number>(API_$_ONCE, (eventName: string, callback: Function) => {
        return getEmitter().once(eventName, callback);
    }) as $Once;
    const $off: $Off = defineSyncApi<void>(API_$_OFF, (eventName: string, callback: Function) => {
        getEmitter().off(eventName, callback);
    }) as $Off;
    const $emit: $Emit = defineSyncApi<void>(API_$_EMIT, (eventName: string, ...args: (Object | undefined | null)[]) => {
        getEmitter().emit(eventName, ...args);
    }) as $Emit;
    const API_EXIT = 'exit';
    const exit: Exit = defineSyncApi<void>(API_EXIT, () => {
        UTSHarmony.exit();
    }) as Exit;
    const API_SAVE_FILE = 'saveFile';
    const API_GET_FILE_INFO = 'getFileInfo';
    const API_GET_SAVED_FILE_INFO = 'getSavedFileInfo';
    const API_GET_SAVED_FILE_LIST = 'getSavedFileList';
    const API_REMOVE_SAVED_FILE = 'removeSavedFile';
    const SAVE_FILE_DIR = 'uni-store';
    const CACHE_PATH = `unifile://cache/`;
    const getSavedDir = () => {
        return `${getEnv__1().CACHE_PATH}/${SAVE_FILE_DIR}`;
    };
    let savedIndex: [
        string,
        number
    ] = [
        '0',
        0
    ];
    const getSavedFileName = (filePath: string) => {
        const ext = filePath.split('/').pop()?.split('.').slice(1).join('.');
        let fileName = Date.now() + '';
        if (savedIndex[0] === fileName) {
            savedIndex[1]++;
            if (savedIndex[1] > 0) {
                fileName += '-' + savedIndex[1];
            }
        }
        else {
            savedIndex[0] = fileName;
            savedIndex[1] = 0;
        }
        if (ext) {
            fileName += '.' + ext;
        }
        return fileName;
    };
    const getFsPath = (filePath: string) => {
        filePath = getRealPath__1(filePath) as string;
        if (!filePath.startsWith('file:')) {
            return filePath;
        }
        const rawPath = filePath.replace(/^file:\/\//, '');
        if (rawPath[0] === '/') {
            return rawPath;
        }
        return filePath;
    };
    const saveFile: SaveFile = defineAsyncApi<LegacySaveFileOptions, LegacySaveFileSuccess>(API_SAVE_FILE, (options: LegacySaveFileOptions, exec: ApiExecutor<LegacySaveFileSuccess>) => {
        const tempFilePath = getRealPath__1(options.tempFilePath) as string;
        const savedPath = getSavedDir();
        if (!fs__1.accessSync(savedPath)) {
            fs__1.mkdirSync(savedPath, true);
        }
        let srcFile: fs__1.File;
        try {
            srcFile = fs__1.openSync(tempFilePath, fs__1.OpenMode.READ_ONLY);
        }
        catch (error) {
            exec.reject((error as Error).message);
            return;
        }
        const savedFileName = getSavedFileName(tempFilePath);
        const savedFilePath = `${savedPath}/${savedFileName}`;
        fs__1.copyFile(srcFile.fd, savedFilePath, (err) => {
            fs__1.closeSync(srcFile);
            if (err) {
                exec.reject(err.message);
            }
            else {
                exec.resolve({
                    savedFilePath
                } as LegacySaveFileSuccess);
            }
        });
    }) as SaveFile;
    const getSavedFileList: GetSavedFileList = defineAsyncApi<LegacyGetSavedFileListOptions, LegacyGetSavedFileListSuccess>(API_GET_SAVED_FILE_LIST, (options: LegacyGetSavedFileListOptions, exec: ApiExecutor<LegacyGetSavedFileListSuccess>) => {
        const savedPath = getSavedDir();
        if (!fs__1.accessSync(savedPath)) {
            exec.resolve({
                fileList: []
            } as LegacyGetSavedFileListSuccess);
        }
        fs__1.listFile(savedPath, {} as ListFileOptions, (err, fileList) => {
            if (err) {
                exec.reject(err.message);
            }
            else {
                exec.resolve({
                    fileList: fileList.map((filePath: string) => {
                        const fullPath = `${savedPath}/${filePath}`;
                        const stat = fs__1.statSync(fullPath);
                        if (!stat.isFile()) {
                            return null;
                        }
                        return {
                            filePath: fullPath,
                            size: stat.size,
                            createTime: stat.ctime
                        } as LegacySavedFileListItem;
                    }).filter((item) => !!item)
                } as LegacyGetSavedFileListSuccess);
            }
        });
    }) as GetSavedFileList;
    const getSavedFileInfo: GetSavedFileInfo = defineAsyncApi<LegacyGetSavedFileInfoOptions, LegacyGetSavedFileInfoSuccess>(API_GET_SAVED_FILE_INFO, (options: LegacyGetSavedFileInfoOptions, exec: ApiExecutor<LegacyGetSavedFileInfoSuccess>) => {
        const savedFilePath = getFsPath(options.filePath);
        if (!fs__1.accessSync(savedFilePath)) {
            exec.reject('file not exist');
            return;
        }
        const stat = fs__1.statSync(savedFilePath);
        if (!stat.isFile()) {
            exec.reject('file not exist');
        }
        exec.resolve({
            size: stat.size,
            createTime: stat.ctime
        } as LegacyGetSavedFileInfoSuccess);
    }) as GetSavedFileInfo;
    const removeSavedFile: RemoveSavedFile = defineAsyncApi<LegacyRemoveSavedFileOptions, LegacyRemoveSavedFileSuccess>(API_REMOVE_SAVED_FILE, (options: LegacyRemoveSavedFileOptions, exec: ApiExecutor<LegacyRemoveSavedFileSuccess>) => {
        const savedFilePath = getFsPath(options.filePath);
        if (!fs__1.accessSync(savedFilePath)) {
            exec.reject('file not exist');
            return;
        }
        fs__1.unlink(savedFilePath, (err) => {
            if (err) {
                exec.reject(err.message);
            }
            else {
                exec.resolve();
            }
        });
    }) as RemoveSavedFile;
    const SupportedHashAlgorithm = [
        'md5',
        'sha1'
    ];
    const getFileInfo: GetFileInfo = defineAsyncApi<LegacyGetFileInfoOptions, LegacyGetFileInfoSuccess>(API_GET_FILE_INFO, async (options: LegacyGetFileInfoOptions, exec: ApiExecutor<LegacyGetFileInfoSuccess>) => {
        const filePath = getFsPath(options.filePath);
        if (options.digestAlgorithm && !SupportedHashAlgorithm.includes(options.digestAlgorithm)) {
            exec.reject('digestAlgorithm not support');
            return;
        }
        const digestAlgorithm = options.digestAlgorithm || 'md5';
        if (!filePath.startsWith('file:')) {
            try {
                fs__1.accessSync(filePath);
            }
            catch (error) {
                exec.reject('file not exist or inaccessible');
                return;
            }
            const stat = fs__1.statSync(filePath);
            if (!stat.isFile()) {
                exec.reject('file not exist');
            }
            Hash.hash(filePath, digestAlgorithm, (err, hash) => {
                if (err) {
                    exec.reject(err.message);
                }
                else {
                    exec.resolve({
                        size: stat.size,
                        digest: hash
                    } as LegacyGetFileInfoSuccess);
                }
            });
        }
        else {
            let file: fs__1.File | undefined = undefined;
            try {
                file = await fs__1.open(filePath);
            }
            catch (e) {
                exec.reject((e as Error).message);
                return;
            }
            const fd = file.fd as number;
            try {
                const stat = fs__1.statSync(fd);
                const hasher = Hash.createHash(digestAlgorithm);
                const buf = buffer.alloc(1024);
                while (true) {
                    const size = await fs__1.read(fd, buf.buffer);
                    if (size === 1024) {
                        hasher.update(buf.buffer);
                    }
                    else {
                        hasher.update(buf.subarray(0, size).buffer);
                        break;
                    }
                }
                exec.resolve({
                    size: stat.size,
                    digest: hasher.digest()
                } as LegacyGetFileInfoSuccess);
            }
            catch (error) {
                exec.reject((error as Error).message);
            }
            finally {
                fs__1.closeSync(fd);
            }
        }
    }) as GetFileInfo;
    const GET_FILE_SYSTEM_MANAGER = 'getFileSystemManager';
    class FileCallback {
        successFn?: Function;
        failFn?: Function;
        completeFn?: Function;
        constructor(callback: CallBack = {}) {
            if (typeof callback.success === 'function')
                this.successFn = callback.success;
            if (typeof callback.fail === 'function')
                this.failFn = callback.fail;
            if (typeof callback.complete === 'function')
                this.completeFn = callback.complete;
        }
        success(...args: Object[]) {
            if (this.successFn) {
                try {
                    this.successFn(...args);
                }
                catch (err) {
                    console.error(err);
                }
            }
            if (this.completeFn) {
                try {
                    this.completeFn(...args);
                }
                catch (err) {
                    console.error(err);
                }
            }
        }
        fail(...args: Object[]) {
            if (this.failFn) {
                try {
                    this.failFn(...args);
                }
                catch (err) {
                    console.error(err);
                }
            }
            if (this.completeFn) {
                try {
                    this.completeFn(...args);
                }
                catch (err) {
                    console.error(err);
                }
            }
        }
    }
    const FileSystemManagerUniErrorSubject = 'uni-fileSystemManager';
    const FileSystemManagerUniErrors: Map<FileSystemManagerErrorCode, string> = new Map([
        [
            1200002,
            'Type error. only support base64 / utf-8'
        ],
        [
            1300002,
            'No such file or directory'
        ],
        [
            1300013,
            'Permission denied'
        ],
        [
            1300021,
            'Is a directory'
        ],
        [
            1300022,
            'Invalid argument'
        ],
        [
            1300066,
            'Directory not empty'
        ],
        [
            1301003,
            'Illegal operation on a directory'
        ],
        [
            1301005,
            'File already exists'
        ],
        [
            1300201,
            'System error'
        ],
        [
            1300202,
            'The maximum size of the file storage limit is exceeded'
        ],
        [
            1301111,
            'Brotli decompress fail'
        ],
        [
            1302003,
            'Invalid flag'
        ],
        [
            1300009,
            'Bad file descriptor'
        ],
        [
            1300010,
            'Try again'
        ],
        [
            1300011,
            'Bad address'
        ],
        [
            1300012,
            'Operation would block'
        ],
        [
            1300014,
            'Network is unreachable'
        ],
        [
            1300015,
            'Unknown error'
        ],
        [
            1300016,
            'Not a directory'
        ],
        [
            1300017,
            'Text file busy'
        ],
        [
            1300018,
            'File too large'
        ],
        [
            1300019,
            'Read-only file system'
        ],
        [
            1300020,
            'File name too long'
        ],
        [
            1300033,
            'Too many symbolic links encountered'
        ]
    ]);
    class FileSystemManagerFailImpl extends UniError implements IFileSystemManagerFail {
        errCode: FileSystemManagerErrorCode;
        constructor(errCode: FileSystemManagerErrorCode) {
            super();
            this.errSubject = FileSystemManagerUniErrorSubject;
            this.errCode = errCode;
            this.errMsg = FileSystemManagerUniErrors.get(errCode) ?? "";
        }
    }
    let type = new util.types();
    const modeReflect: ModeReflect = {
        'ax': 'a',
        'ax+': 'a+',
        'wx': 'w',
        'wx+': 'w+'
    };
    const ENCODING = [
        'utf8',
        'utf-8',
        'ascii',
        'base64',
        'binary',
        'hex',
        'ucs2',
        'ucs-2',
        'utf16le',
        'utf-16le',
        'latin1'
    ];
    const getFileTypeMode = (stat: fs__2.Stat): number => {
        if (stat.isBlockDevice()) {
            return 0o060000;
        }
        if (stat.isCharacterDevice()) {
            return 0o020000;
        }
        if (stat.isDirectory()) {
            return 0o040000;
        }
        if (stat.isFIFO()) {
            return 0o010000;
        }
        if (stat.isFile()) {
            return 0o100000;
        }
        if (stat.isSocket()) {
            return 0o140000;
        }
        if (stat.isSymbolicLink()) {
            return 0o120000;
        }
        return 0;
    };
    const getOpenMode = (flag: string): number | null => {
        switch (flag) {
            case 'a':
                return fs__2.OpenMode.CREATE | fs__2.OpenMode.APPEND;
            case 'a+':
                return fs__2.OpenMode.CREATE | fs__2.OpenMode.READ_WRITE | fs__2.OpenMode.APPEND;
            case 'as':
                return fs__2.OpenMode.SYNC | fs__2.OpenMode.CREATE | fs__2.OpenMode.APPEND;
            case 'as+':
                return fs__2.OpenMode.SYNC | fs__2.OpenMode.CREATE | fs__2.OpenMode.READ_WRITE | fs__2.OpenMode.APPEND;
            case 'r':
                return fs__2.OpenMode.READ_ONLY;
            case 'r+':
                return fs__2.OpenMode.READ_WRITE;
            case 'w':
                return fs__2.OpenMode.CREATE | fs__2.OpenMode.WRITE_ONLY | fs__2.OpenMode.TRUNC;
            case 'w+':
                return fs__2.OpenMode.CREATE | fs__2.OpenMode.READ_WRITE | fs__2.OpenMode.TRUNC;
        }
        return null;
    };
    const transformErrorCode__1 = (errCode: number): FileSystemManagerErrorCode => {
        switch (errCode) {
            case 13900012:
            case 13900001:
                return 1300013;
            case 13900002:
                return 1300002;
            case 13900004:
                return 1300201;
            case 13900005:
                return 1301003;
            case 13900008:
                return 1300009;
            case 13900010:
                return 1300010;
            case 13900013:
                return 1300011;
            case 13900018:
                return 1300016;
            case 13900019:
                return 1300021;
            case 13900020:
                return 1300022;
            case 13900023:
                return 1300017;
            case 13900024:
                return 1300018;
            case 13900027:
                return 1300019;
            case 13900030:
                return 1300020;
            case 13900033:
                return 1300033;
            case 13900034:
                return 1300012;
            case 13900042:
                return 1300013;
            case 13900044:
                return 1300014;
        }
        return errCode as FileSystemManagerErrorCode;
    };
    const isString = (data: DataType | null = null): boolean => {
        return typeof data === 'string';
    };
    const isFunction = (data: DataType | null = null): boolean => {
        return typeof data === 'function';
    };
    const isNull = (data: DataType | null = null): boolean => {
        return data === null;
    };
    const isUndefined = (data: DataType | null = null): boolean => {
        return typeof data === 'undefined';
    };
    const isArray = (data: DataType | null = null): boolean => {
        return Array.isArray(data);
    };
    const isNumber = (data: DataType | null = null): boolean => {
        return typeof data === 'number' && !Number.isNaN(data) && Number.isFinite(data);
    };
    const isBoolean = (data: DataType | null = null): boolean => {
        return typeof data === 'boolean';
    };
    const isArrayBuffer = (data: DataType | null = null): boolean => {
        return type.isAnyArrayBuffer(data as object);
    };
    const checkSingleDataType = (data: DataType, dataType: string) => {
        let result = false;
        switch (dataType) {
            case 'string':
                result = isString(data);
                break;
            case 'number':
                result = isNumber(data);
                break;
            case 'boolean':
                result = isBoolean(data);
                break;
            case 'function':
                result = isFunction(data);
                break;
            case 'arraybuffer':
                result = isArrayBuffer(data);
                break;
            case 'array':
                result = isArray(data);
                break;
            case 'null':
                result = isNull(data);
                break;
            case 'undefined':
                result = isUndefined(data);
                break;
        }
        return result;
    };
    const checkDataType = (data: DataType, isRequired: boolean, dataType: string, customCheck: ((data: DataType) => boolean) | null = null): boolean => {
        let result = false;
        try {
            if (isRequired && (isNull(data) || isUndefined(data))) {
                throw new Error('The param data is required');
            }
            if (!isString(dataType) && !isArray(dataType)) {
                throw new Error('The param dataType should be a String or an Array');
            }
            if (customCheck != null && typeof customCheck !== 'function') {
                throw new Error('If customCheck exist,it should be a Function');
            }
            if (!isRequired && (isNull(data) || isUndefined(data))) {
                return true;
            }
            result = checkSingleDataType(data as DataType, dataType);
            if (result && typeof customCheck === 'function') {
                result = customCheck!(data);
            }
        }
        catch (error) {
            console.log(error);
            return false;
        }
        return result;
    };
    const checkPathExistence = (methodName: string, pathName: string, path: string): CustomValidReturn | CustomValidReturnValid => {
        const errMsg = `${methodName}:fail ${pathName}`;
        let isValid = false;
        if (!checkDataType(path, true, 'string')) {
            return {
                isValid,
                err: getParameterError(errMsg)
            } as CustomValidReturn;
        }
        if (path === '') {
            return {
                isValid,
                err: getPermissionError(errMsg) as IFileSystemManagerFail
            } as CustomValidReturn;
        }
        if (!fs__2.accessSync(path)) {
            return {
                isValid,
                err: getNoSuchFileOrDirectoryError(errMsg) as IFileSystemManagerFail
            } as CustomValidReturn;
        }
        return {
            isValid: true
        } as CustomValidReturnValid;
    };
    const ohosReadText = (filePath: string, option: ReadTextOptions, cb: FileCallback) => {
        fs__2.readText(filePath, option).then((str) => {
            cb.success({
                data: str
            } as ReadFileSuccessResult);
        }).catch((err: BusinessError__4) => {
            cb.fail(new FileSystemManagerFailImpl(transformErrorCode__1(err.code)) as ApiError);
        });
    };
    const obtainUpperPath = (inputPath: string): ObtainUpperPathReturn => {
        let index = inputPath.lastIndexOf('/');
        let upperPath = inputPath.substring(0, index);
        return {
            index,
            upperPath
        } as ObtainUpperPathReturn;
    };
    const checkFd = (methodName: string, fd: string): CheckFd | CheckFdErr => {
        const errMsg = `${methodName}:fail`;
        if (!checkDataType(fd, true, 'string')) {
            return {
                isValid: false,
                fd: 0,
                err: getParameterError(errMsg)
            };
        }
        const transFdToNum = Number(fd);
        if (isNaN(transFdToNum)) {
            return {
                isValid: false,
                fd: 0,
                err: getParameterError(errMsg)
            };
        }
        return {
            isValid: true,
            fd: transFdToNum
        };
    };
    const checkPath = (methodName: string, pathName: string, path: string): CustomValidReturn | CustomValidReturnValid => {
        const errMsg = `${methodName}:fail ${pathName}`;
        let isValid = false;
        if (!checkDataType(path, true, 'string')) {
            return {
                isValid,
                err: getParameterError(errMsg)
            };
        }
        if (path === '') {
            return {
                isValid,
                err: getPermissionError(errMsg)
            };
        }
        return {
            isValid: true
        };
    };
    const checkPathSync = (methodName: string, pathName: string, path: string): CustomValidReturn | CustomValidReturnValid => {
        const errMsg = `${methodName}:fail ${pathName}`;
        let isValid = false;
        if (path === '' || !checkDataType(path, true, 'string')) {
            return {
                isValid,
                err: getParameterError(errMsg)
            };
        }
        return {
            isValid: true
        };
    };
    const checkPathExistenceSync = (methodName: string, pathName: string, path: string): CustomValidReturn | CustomValidReturnValid => {
        const errMsg = `${methodName}:fail ${pathName}`;
        let isValid = false;
        if (path === '' || !checkDataType(path, true, 'string')) {
            return {
                isValid,
                err: getParameterError(errMsg)
            };
        }
        if (!fs__2.accessSync(path)) {
            return {
                isValid,
                err: getNoSuchFileOrDirectoryError(errMsg)
            };
        }
        return {
            isValid: true
        };
    };
    const checkEncoding = (methodName: string, encoding: string | null = null): CheckEncodingReturn => {
        let isValid = false;
        if (encoding === null || !checkDataType(encoding, false, 'string')) {
            return {
                errMsg: `${methodName}:fail invalid encoding: ${encoding}`,
                isValid
            } as CheckEncodingReturn;
        }
        if (encoding !== '' && encoding !== undefined) {
            if (!ENCODING.includes(encoding)) {
                return {
                    errMsg: `${methodName}:fail Unknown encoding: ${encoding}`,
                    isValid
                } as CheckEncodingReturn;
            }
            if (encoding !== 'utf-8' && encoding !== 'utf8') {
                return {
                    errMsg: `${methodName}:fail, The encoding is valid, but is not supported currently: ${encoding}`,
                    isValid
                } as CheckEncodingReturn;
            }
        }
        return {
            isValid: true,
            errMsg: ''
        };
    };
    const isFileUri__1 = (path: string) => {
        return path && typeof path === 'string' && (path.startsWith('file://') || path.startsWith('datashare://'));
    };
    const getApiError = (errCode: number, errMsg: string | null = null): FileSystemManagerApiError => {
        return wrapErrMsg(new FileSystemManagerFailImpl(transformErrorCode__1(errCode)), errMsg) as FileSystemManagerApiError;
    };
    const wrapErrMsg = (err: IFileSystemManagerFail, errMsg: string | null = null): IFileSystemManagerFail => {
        if (errMsg) {
            err.errMsg = `${errMsg} ${err.errMsg}`;
        }
        return err;
    };
    const getParameterError = (errMsg: string | null = null): IFileSystemManagerFail => {
        return getApiError(1300022, errMsg) as IFileSystemManagerFail;
    };
    const getPermissionError = (errMsg: string | null = null): IFileSystemManagerFail => {
        return getApiError(1300013, errMsg) as IFileSystemManagerFail;
    };
    const getNoSuchFileOrDirectoryError = (errMsg: string | null = null): IFileSystemManagerFail => {
        return getApiError(1300002, errMsg) as IFileSystemManagerFail;
    };
    const getAlreadyExistsError = (errMsg: string | null = null): IFileSystemManagerFail => {
        return getApiError(1301005, errMsg) as IFileSystemManagerFail;
    };
    const getIsDirectoryError = (errMsg: string | null = null): IFileSystemManagerFail => {
        return getApiError(1300021, errMsg) as IFileSystemManagerFail;
    };
    const getDirectoryNotEmpty = (errMsg: string | null = null): IFileSystemManagerFail => {
        return getApiError(1300066, errMsg) as IFileSystemManagerFail;
    };
    const SAVE_FILE_DIR__1 = 'uni-store';
    const UNI_FILE_SCHEME = 'unifile://';
    const USER_DATA_PATH = `${UNI_FILE_SCHEME}usr/`;
    const TEMP_PATH = `${UNI_FILE_SCHEME}temp/`;
    const CACHE_PATH__1 = `${UNI_FILE_SCHEME}cache/`;
    const SANDBOX_PATH = `${UNI_FILE_SCHEME}sandbox/`;
    const getCachePath = () => {
        return getEnv__2().CACHE_PATH + '/';
    };
    const getSavedDir__1 = () => {
        return `${getCachePath()}${SAVE_FILE_DIR__1}`;
    };
    const normalizeFilePath = (filePath: string): string => {
        return filePath;
    };
    const savedFileList = new Map<string, string>();
    const getSavedFileName__1 = (fileName: string, index: number = 0): string => {
        if (savedFileList.has(fileName)) {
            return getSavedFileName__1(`${fileName}${index}`, index + 1);
        }
        return fileName;
    };
    const getSavedFilePath = (tempFilePath: string, savedPath: string, appendFileName: boolean): string => {
        const uriInstance = new uri__1.URI(tempFilePath);
        const fileInfo = uriInstance.clearQuery().getLastSegment().split('.');
        const ext = fileInfo.length > 1 ? fileInfo.pop() : '';
        let fileName = getSavedFileName__1(fileInfo.join('.'));
        if (ext) {
            fileName += '.' + ext;
        }
        const savedFilePath = appendFileName ? `${savedPath}${savedPath.endsWith('/') ? '' : '/'}${fileName}` : savedPath;
        if (!savedFilePath.startsWith(getSavedDir__1())) {
            savedFileList.set(fileName, normalizeFilePath(savedFilePath));
        }
        return savedFilePath;
    };
    const getFsPath__1 = (filePath: string) => {
        filePath = getRealPath__2(filePath) as string;
        if (!/^file:/.test(filePath)) {
            return filePath;
        }
        const rawPath = filePath.replace(/^file:\/\//, '');
        if (rawPath[0] === '/') {
            return rawPath;
        }
        return filePath;
    };
    const calculateAllPaths = (paths: string[]): string[] => {
        const allPaths = new Set<string>();
        paths.forEach((path) => {
            path = path.replace(/^\//, '');
            const uriInstance = new uri__1.URI(path);
            const segments = uriInstance.getSegment();
            segments.forEach((segment, index) => {
                if (index === segments.length - 1) {
                    allPaths.add(`/${path}`);
                }
                else {
                    allPaths.add(`/${segments.slice(0, index + 1).join('/')}`);
                }
            });
        });
        return Array.from(allPaths);
    };
    const DEFAULT_ENCODING = 'utf-8';
    const ENCODING_SUPPORT = [
        "ascii",
        "base64",
        "utf-8"
    ];
    const DIGEST_ALGORITHM_VALUES = [
        "md5",
        "sha1"
    ];
    const DEFAULT_POSITION = 0;
    const DEFAULT_LENGTH = 0;
    const DEFAULT_FLAG = 'r';
    const DEFAULT_OFFSET = 0;
    const FLAG = [
        'a',
        'ax',
        'a+',
        'ax+',
        'as',
        'as+',
        'r',
        'r+',
        'w',
        'wx',
        'w+',
        'wx+'
    ];
    const useGetRealPath = (filepath: string): string => {
        if (filepath.startsWith('/data/storage/'))
            return filepath;
        if (filepath.startsWith('file://') && !filepath.startsWith('file:///')) {
            return new fileUri.FileUri(filepath).path;
        }
        return (runtimeGetRealPath(filepath) as string).replace(/^file:\/\/\//, '/');
    };
    class StatsImpl implements Stats {
        stat: fs__3.Stat | null = null;
        mode: number = -1;
        size: number = -1;
        lastAccessedTime: number = -1;
        lastModifiedTime: number = -1;
        mIsFile: boolean = false;
        constructor(stat: fs__3.Stat, mode: number) {
            this.stat = stat;
            this.mode = mode;
            this.size = stat.size;
            this.lastAccessedTime = stat.atime;
            this.lastModifiedTime = stat.mtime;
            this.mIsFile = stat.isFile();
        }
        isDirectory(): boolean {
            if (this.stat == null) {
                return false;
            }
            return this.stat.isDirectory();
        }
        isFile(): boolean {
            if (this.stat == null) {
                return false;
            }
            return this.stat.isFile();
        }
    }
    class FileSystemManagerImpl implements FileSystemManager {
        readFile(options: ReadFileOptions): void {
            const errMsg = `readFile:fail`;
            let filePath = options.filePath, encoding = options.encoding, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            filePath = useGetRealPath(filePath);
            const checkRes = checkPathExistence('readFile', 'filePath', filePath);
            if (!checkRes.isValid) {
                cb.fail(getParameterError((checkRes as CustomValidReturn).err.errMsg));
                return;
            }
            const stat = fs__3.statSync(filePath);
            if (stat.isDirectory()) {
                cb.fail(getApiError(1300021, errMsg));
                return;
            }
            const lengthOfFile = stat.size;
            if (encoding == undefined || encoding === 'base64' || encoding === 'ascii') {
                let sizeOfNewArrayBuffer = lengthOfFile;
                const file = fs__3.openSync(filePath, fs__3.OpenMode.READ_ONLY);
                const buf = new ArrayBuffer(sizeOfNewArrayBuffer);
                fs__3.read(file.fd, buf).then((readLen) => {
                    if (encoding === 'base64' || encoding === 'ascii') {
                        cb.success({
                            data: buffer__1.from(buf).toString(encoding)
                        } as ReadFileSuccessResult);
                    }
                    else {
                        cb.success({
                            data: buf
                        } as ReadFileSuccessResult);
                    }
                }).catch((err: BusinessError__5) => {
                    cb.fail(new FileSystemManagerFailImpl(transformErrorCode__1(err.code)) as ApiError);
                }).finally(() => {
                    fs__3.closeSync(file);
                });
            }
            else {
                const res = checkEncoding('readFile', encoding);
                if (!res.isValid) {
                    cb.fail(getParameterError(res.errMsg));
                    return;
                }
                ohosReadText(filePath, {
                    encoding
                } as ReadTextOptions__1, cb);
            }
        }
        readFileSync(filePath: string, encoding: string | null = null): string | ArrayBuffer {
            const errMsg = `readFileSync:fail`;
            filePath = useGetRealPath(filePath);
            const res1 = checkPathExistenceSync('readFileSync', 'filePath', filePath);
            if (!res1.isValid) {
                throw new Error((res1 as CustomValidReturn).err?.errMsg);
            }
            const stat = fs__3.statSync(filePath);
            if (stat.isDirectory()) {
                throw new Error(getApiError(1300021, errMsg).errMsg);
            }
            const lengthOfFile = stat.size;
            if (encoding == undefined || encoding === 'base64' || encoding === 'ascii') {
                let sizeOfNewArrayBuffer = lengthOfFile;
                const file = fs__3.openSync(filePath, fs__3.OpenMode.READ_ONLY);
                const buf = new ArrayBuffer(sizeOfNewArrayBuffer);
                try {
                    fs__3.readSync(file.fd, buf);
                }
                catch (err) {
                    console.error(err);
                }
                fs__3.closeSync(file);
                if (encoding === 'base64' || encoding === 'ascii') {
                    return buffer__1.from(buf).toString(encoding);
                }
                return buf;
            }
            else {
                const res2 = checkEncoding('readFileSync', encoding);
                if (!res2.isValid) {
                    throw new Error(res2.errMsg);
                }
                if ((encoding as string) === 'utf8') {
                    encoding = 'utf-8';
                }
                try {
                    const str = fs__3.readTextSync(filePath, {
                        encoding
                    } as ReadTextOptions__1);
                    return str as string;
                }
                catch (err) {
                    throw new Error(`readFileSync: ${(err as BusinessError__5).message}`);
                }
            }
        }
        writeFile(options: WriteFileOptions): void {
            const errMsg = `writeFile:fail`;
            let filePath = options.filePath, data = options.data, _options_encoding = options.encoding, encoding = _options_encoding == null ? DEFAULT_ENCODING : _options_encoding, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            filePath = useGetRealPath(filePath);
            if (!checkDataType(filePath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} filePath`) as ApiError);
                return;
            }
            if (!(checkDataType((data as (string | ArrayBuffer)), true, 'string') || checkDataType((data as (string | ArrayBuffer)), true, 'arraybuffer'))) {
                throw new Error(getParameterError(`${errMsg} data`).errMsg);
            }
            if (!ENCODING_SUPPORT.includes(encoding)) {
                cb.fail(getParameterError(`${errMsg} encoding`));
                return;
            }
            let file: fs__3.File | null = null;
            try {
                const stat = fs__3.statSync(filePath);
                if (stat.isDirectory()) {
                    cb.fail(getIsDirectoryError(errMsg));
                    return;
                }
            }
            catch (error) {
                try {
                    file = fs__3.openSync(filePath, fs__3.OpenMode.CREATE | fs__3.OpenMode.WRITE_ONLY | fs__3.OpenMode.TRUNC);
                }
                catch (error) {
                    cb.fail(getApiError((error as BusinessError__5).code, errMsg));
                    return;
                }
            }
            let _write: Promise<number> | null = null;
            if (file == null) {
                file = fs__3.openSync(filePath, fs__3.OpenMode.WRITE_ONLY | fs__3.OpenMode.TRUNC);
            }
            switch (encoding) {
                case 'ascii':
                case 'base64':
                    if (data instanceof ArrayBuffer) {
                        _write = fs__3.write(file.fd, buffer__1.alloc(data.byteLength, buffer__1.from(data), encoding).buffer);
                    }
                    else {
                        _write = fs__3.write(file.fd, buffer__1.from((data as string), encoding).buffer);
                    }
                    break;
                case 'utf-8':
                    const writeOptions: OHWriteOptions = {
                        encoding
                    };
                    _write = fs__3.write(file.fd, data as (string | ArrayBuffer), writeOptions);
                    break;
                default:
                    cb.fail(getParameterError(`${errMsg} encoding`));
                    return;
            }
            _write?.then((_) => {
                cb.success({
                    errMsg: 'writeFile:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError(err.code, errMsg));
            }).finally(() => {
                fs__3.closeSync(file);
            });
        }
        writeFileSync(filePath: string, data: string | ArrayBuffer, encoding: string = DEFAULT_ENCODING): void {
            const errMsg = `writeFileSync:fail`;
            filePath = useGetRealPath(filePath);
            if (!checkDataType(filePath, true, 'string')) {
                throw new Error(getParameterError(`${errMsg} filePath`).errMsg);
            }
            if (!(checkDataType((data as (string | ArrayBuffer)), true, 'string') || checkDataType((data as (string | ArrayBuffer)), true, 'arraybuffer'))) {
                throw new Error(getParameterError(`${errMsg} data`).errMsg);
            }
            if (!ENCODING_SUPPORT.includes(encoding)) {
                throw new Error(getParameterError(`${errMsg} encoding`).errMsg);
            }
            let file: fs__3.File | null = null;
            try {
                const stat = fs__3.statSync(filePath);
                if (stat.isDirectory()) {
                    throw new Error(`${errMsg} illegal operation on a directory, open: ${filePath}`);
                }
            }
            catch (error) {
                try {
                    file = fs__3.openSync(filePath, fs__3.OpenMode.CREATE | fs__3.OpenMode.WRITE_ONLY | fs__3.OpenMode.TRUNC);
                }
                catch (error) {
                    throw new Error(getApiError((error as BusinessError__5).code, errMsg).errMsg);
                }
            }
            if (file == null) {
                file = fs__3.openSync(filePath, fs__3.OpenMode.WRITE_ONLY | fs__3.OpenMode.TRUNC);
            }
            try {
                switch (encoding) {
                    case 'ascii':
                    case 'base64':
                        if (data instanceof ArrayBuffer) {
                            fs__3.writeSync(file.fd, buffer__1.alloc(data.byteLength, buffer__1.from(data), encoding).buffer);
                        }
                        else {
                            fs__3.writeSync(file.fd, buffer__1.from((data as string), encoding).buffer);
                        }
                        break;
                    case 'utf-8':
                        const writeOptions: OHWriteOptions = {
                            encoding
                        };
                        fs__3.writeSync(file.fd, data as (string | ArrayBuffer), writeOptions);
                        break;
                    default:
                        throw new Error(getParameterError(`${errMsg} encoding`).errMsg);
                }
                fs__3.closeSync(file);
            }
            catch (err) {
                fs__3.closeSync(file);
                throw new Error(`${errMsg} ${(err as BusinessError__5).message}`);
            }
        }
        read(option: ReadOption): void {
            const errMsg = 'read:fail';
            let inFd = option.fd, arrayBuffer = option.arrayBuffer, offset = option.offset, length = option.length, position = option.position, success = option.success, fail = option.fail, complete = option.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            let fd: number = -1;
            if (!checkDataType(inFd, true, 'string') || inFd === '' || isNaN(Number(inFd))) {
                cb.fail(getParameterError(`${errMsg} fd`));
                return;
            }
            else {
                fd = Number(inFd);
            }
            if (!checkDataType(arrayBuffer, true, 'arraybuffer')) {
                cb.fail(getParameterError(`${errMsg} arrayBuffer`));
                return;
            }
            if (!checkDataType(offset, false, 'number') || offset! < 0) {
                offset = Number(offset);
                if (isNaN(offset) || offset < 0) {
                    offset = DEFAULT_OFFSET;
                }
            }
            if (!checkDataType(length, false, 'number') || length! < 0) {
                length = Number(length);
                if (isNaN(length) || length < 0) {
                    length = DEFAULT_LENGTH;
                }
            }
            const allowedSize = arrayBuffer.byteLength - offset!;
            if (allowedSize < length!) {
                cb.fail({
                    errMsg: `${errMsg} RangeError [ERR_OUT_OF_RANGE]: The value length is out of range. It must be <= ${allowedSize}. Received ${length}`
                } as ApiError);
                return;
            }
            if (!checkDataType(position, false, 'number') || position! < 0) {
                position = DEFAULT_POSITION;
            }
            const arrayBufferOffset = offset!;
            const newBuffer = arrayBuffer.slice(arrayBufferOffset);
            fs__3.read(fd, newBuffer, {
                offset: position,
                length
            } as ReadOptions).then((readLen) => {
                const viewNewBuffer = new Uint8Array(newBuffer);
                const viewArrayBuffer = new Uint8Array(arrayBuffer);
                viewArrayBuffer.set(viewNewBuffer, arrayBufferOffset);
                cb.success({
                    bytesRead: readLen,
                    arrayBuffer: arrayBuffer,
                    errMsg: 'read:ok'
                } as ReadSuccessCallbackResult);
            }).catch((err: BusinessError__5) => {
                cb.fail({
                    errCode: 1300201,
                    errMsg: `${errMsg} with error message: ${err.message},error code: ${err.code}`
                } as ApiError);
            });
        }
        readSync(option: ReadSyncOption): ReadResult {
            const errMsg = 'readSync:fail';
            let inFd = option.fd, arrayBuffer = option.arrayBuffer, offset = option.offset, length = option.length, position = option.position;
            let fd: number = -1;
            if (!checkDataType(inFd, true, 'string') || inFd === '' || isNaN(Number(inFd))) {
                throw new Error(`${errMsg} invalid fd`);
            }
            else {
                fd = Number(inFd);
            }
            if (!checkDataType(arrayBuffer, true, 'arraybuffer')) {
                throw new Error(`${errMsg} invalid arrayBuffer`);
            }
            if (!checkDataType(offset, false, 'number') || offset! < 0) {
                offset = Number(offset);
                if (isNaN(offset) || offset < 0) {
                    offset = DEFAULT_OFFSET;
                }
            }
            if (!checkDataType(length, false, 'number') || length! < 0) {
                length = Number(length);
                if (isNaN(length) || length < 0) {
                    length = DEFAULT_LENGTH;
                }
            }
            const allowedSize = arrayBuffer.byteLength - offset!;
            if (allowedSize < length!) {
                throw new Error(`${errMsg} RangeError [ERR_OUT_OF_RANGE]: The value length is out of range. It must be <= ${allowedSize}. Received ${length}`);
            }
            if (!checkDataType(position, false, 'number') || position! < 0) {
                position = DEFAULT_POSITION;
            }
            try {
                const arrayBufferOffset = offset!;
                let newBuffer = arrayBuffer.slice(arrayBufferOffset);
                const len = fs__3.readSync(fd, newBuffer, {
                    offset: position,
                    length
                } as ReadOptions);
                const viewNewBuffer = new Uint8Array(newBuffer);
                let viewArrayBuffer = new Uint8Array(arrayBuffer);
                viewArrayBuffer.set(viewNewBuffer, arrayBufferOffset);
                return {
                    bytesRead: len,
                    arrayBuffer: arrayBuffer
                } as ReadResult;
            }
            catch (err) {
                throw new Error(`${errMsg} ${(err as BusinessError__5).message}`);
            }
        }
        unlink(options: UnLinkOptions): void {
            const errMsg = 'unlink:fail';
            let filePath = options.filePath, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            filePath = useGetRealPath(filePath);
            const res = checkPathExistence('unlink', 'filePath', filePath);
            if (!res.isValid) {
                cb.fail((res as CustomValidReturn).err);
                return;
            }
            const stat = fs__3.statSync(filePath);
            if (stat.isDirectory()) {
                cb.fail(getIsDirectoryError(`${errMsg} ${filePath}`));
                return;
            }
            fs__3.unlink(filePath).then(() => {
                cb.success({
                    errMsg: 'unlink:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail({
                    errCode: 1300201,
                    errMsg: `${errMsg} with error message: ${err.message}, error code: ${err.code}`
                } as ApiError);
            });
        }
        unlinkSync(filePath: string): void {
            const errMsg = 'unlinkSync:fail';
            filePath = useGetRealPath(filePath);
            const res = checkPathExistenceSync('unlinkSync', 'filePath', filePath);
            if (!res.isValid) {
                throw new Error((res as CustomValidReturn).err?.errMsg);
            }
            if (fs__3.statSync(filePath).isDirectory()) {
                throw new Error(`${errMsg} illegal operation on a directory, unlink: ${filePath}`);
            }
            try {
                fs__3.unlinkSync(filePath);
            }
            catch (err) {
                throw new Error(`${errMsg} ${(err as BusinessError__5).message}`);
            }
        }
        mkdir(options: MkDirOptions): void {
            const errMsg = `mkdir:fail`;
            let dirPath = options.dirPath, recursive = options.recursive, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!checkDataType(recursive, false, 'boolean')) {
                recursive = Boolean(recursive);
            }
            dirPath = useGetRealPath(dirPath);
            const checkRes = checkPath('mkdir', 'dirPath', dirPath);
            if (!checkRes.isValid) {
                cb.fail((checkRes as CustomValidReturn).err);
                return;
            }
            if (fs__3.accessSync(dirPath)) {
                cb.fail(getAlreadyExistsError(errMsg));
                return;
            }
            const getSubPath = obtainUpperPath(dirPath);
            if (!recursive && !fs__3.accessSync(getSubPath.upperPath)) {
                cb.fail(getNoSuchFileOrDirectoryError(errMsg));
                return;
            }
            fs__3.mkdir(dirPath, recursive).then(() => {
                cb.success({
                    errMsg: 'mkdir:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError(err.code, errMsg));
            });
        }
        mkdirSync(dirPath: string, recursive: boolean): void {
            const errMsg = `mkdirSync:fail`;
            if (!checkDataType(recursive, false, 'boolean')) {
                recursive = Boolean(recursive);
            }
            dirPath = useGetRealPath(dirPath);
            const res = checkPathSync('mkdirSync', 'dirPath', dirPath);
            if (!res.isValid) {
                throw new Error((res as CustomValidReturn).err?.errMsg);
            }
            if (fs__3.accessSync(dirPath)) {
                throw new Error(`${errMsg} dirPath already exists: ${dirPath}`);
            }
            if (!recursive && !fs__3.accessSync(obtainUpperPath(dirPath).upperPath)) {
                throw new Error(`${errMsg} recursive is false and upper path does not exist`);
            }
            try {
                fs__3.mkdirSync(dirPath, recursive);
            }
            catch (error) {
                throw new Error(getApiError((error as BusinessError__5).code, errMsg).errMsg);
            }
        }
        rmdir(options: RmDirOptions): void {
            const errMsg = 'rmdir:fail';
            let dirPath = options.dirPath, recursive = options.recursive, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!checkDataType(recursive, false, 'boolean')) {
                recursive = Boolean(recursive);
            }
            let deleteDir = true;
            if (!dirPath.endsWith('/')) {
                dirPath = dirPath + '/';
            }
            if ([
                CACHE_PATH__1,
                USER_DATA_PATH,
                TEMP_PATH,
                SANDBOX_PATH
            ].includes(dirPath)) {
                deleteDir = false;
            }
            dirPath = useGetRealPath(dirPath);
            const res = checkPathExistence('rmdir', 'dirPath', dirPath);
            if (!res.isValid) {
                cb.fail((res as CustomValidReturn).err);
                return;
            }
            if (!fs__3.statSync(dirPath).isDirectory()) {
                cb.fail(getNoSuchFileOrDirectoryError(`${errMsg} ${dirPath}`));
                return;
            }
            if (!recursive) {
                let filenames = fs__3.listFileSync(dirPath);
                if (filenames.length) {
                    cb.fail(getDirectoryNotEmpty(errMsg));
                    return;
                }
            }
            fs__3.rmdir(dirPath).then(() => {
                if (!deleteDir) {
                    fs__3.mkdirSync(dirPath, true);
                }
                cb.success({
                    errMsg: 'rmdir:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            });
        }
        rmdirSync(dirPath: string, recursive: boolean): void {
            const errMsg = 'rmdirSync:fail';
            if (!checkDataType(recursive, false, 'boolean')) {
                recursive = Boolean(recursive);
            }
            let deleteDir = true;
            if (!dirPath.endsWith('/')) {
                dirPath = dirPath + '/';
            }
            if ([
                CACHE_PATH__1,
                USER_DATA_PATH,
                TEMP_PATH,
                SANDBOX_PATH
            ].includes(dirPath)) {
                deleteDir = false;
            }
            dirPath = useGetRealPath(dirPath);
            const res = checkPathExistenceSync('rmdirSync', 'dirPath', dirPath);
            if (!res.isValid) {
                throw new Error((res as CustomValidReturn).err?.errMsg);
            }
            if (!fs__3.statSync(dirPath).isDirectory()) {
                throw new Error(`${errMsg} no such directory, open: ${dirPath}`);
            }
            if (!recursive && (fs__3.listFileSync(dirPath).length > 0)) {
                throw new Error(`${errMsg} directory not empty`);
            }
            try {
                fs__3.rmdirSync(dirPath);
                if (!deleteDir) {
                    fs__3.mkdirSync(dirPath, true);
                }
            }
            catch (err) {
                throw new Error(getApiError((err as BusinessError__5).code, errMsg).errMsg);
            }
        }
        readdir(options: ReadDirOptions): void {
            const errMsg = 'readdir:fail';
            let dirPath = options.dirPath, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            dirPath = useGetRealPath(dirPath);
            const checkRes = checkPathExistence('readdir', 'dirPath', dirPath);
            if (!checkRes.isValid) {
                cb.fail((checkRes as CustomValidReturn).err);
                return;
            }
            const stat = fs__3.statSync(dirPath);
            if (stat.isFile()) {
                cb.fail(getNoSuchFileOrDirectoryError(`${errMsg} ${dirPath}`));
                return;
            }
            fs__3.listFile(dirPath).then((files) => {
                cb.success({
                    files,
                    errMsg: 'readdir:ok'
                } as ReadDirSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail({
                    errCode: 1300201,
                    errMsg: `${errMsg} with error message: ${err.message}, error code: ${err.code}`
                } as ApiError);
            });
        }
        readdirSync(dirPath: string): string[] | null {
            const errMsg = 'readdirSync:fail';
            dirPath = useGetRealPath(dirPath);
            const res = checkPathExistenceSync('readdirSync', 'dirPath', dirPath);
            if (!res.isValid) {
                throw new Error((res as CustomValidReturn).err?.errMsg);
            }
            if (fs__3.statSync(dirPath).isFile()) {
                throw new Error(`${errMsg} not a directory: ${dirPath}`);
            }
            try {
                return fs__3.listFileSync(dirPath);
            }
            catch (err) {
                throw new Error(getApiError((err as BusinessError__5).code, errMsg).errMsg);
            }
        }
        access(options: AccessOptions): void {
            const errMsg = 'access:fail';
            let path = options.path, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!checkDataType(path, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} path`));
                return;
            }
            path = useGetRealPath(path);
            fs__3.access(path).then((res) => {
                if (res) {
                    cb.success({
                        errMsg: 'access:ok'
                    } as FileManagerSuccessResult);
                }
                else {
                    cb.fail(getNoSuchFileOrDirectoryError(errMsg));
                }
            }, (err: BusinessError__5) => {
                cb.fail({
                    errCode: err.code,
                    errMsg: getApiError(err.code, errMsg).errMsg
                } as ApiError);
            });
        }
        accessSync(path: string): void {
            const errMsg = 'accessSync:fail';
            if (!checkDataType(path, true, 'string')) {
                throw new Error(`${errMsg} path must be a string`);
            }
            path = useGetRealPath(path);
            const res = fs__3.accessSync(path);
            if (!res) {
                throw new Error(`${errMsg} No such file or directory`);
            }
        }
        rename(options: RenameOptions): void {
            const errMsg = 'rename:fail';
            let oldPath = options.oldPath, newPath = options.newPath, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            oldPath = useGetRealPath(oldPath);
            newPath = useGetRealPath(newPath);
            const checkRes1 = checkPathExistence('rename', 'oldPath', oldPath);
            if (!checkRes1.isValid) {
                cb.fail((checkRes1 as CustomValidReturn).err);
                return;
            }
            const checkRes2 = checkPath('rename', 'newPath', newPath);
            if (!checkRes2.isValid) {
                cb.fail((checkRes2 as CustomValidReturn).err);
                return;
            }
            const ifAccessNewPath = fs__3.accessSync(newPath);
            if (!ifAccessNewPath) {
                const getUpperPath = obtainUpperPath(newPath);
                if (!fs__3.accessSync(getUpperPath.upperPath)) {
                    cb.fail(getNoSuchFileOrDirectoryError(errMsg));
                    return;
                }
            }
            if (ifAccessNewPath && (oldPath !== newPath)) {
                cb.fail(getAlreadyExistsError(errMsg));
                return;
            }
            fs__3.rename(oldPath, newPath).then(() => {
                cb.success({
                    errMsg: 'rename:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail({
                    errCode: 1300201,
                    errMsg: getApiError((err as BusinessError__5).code, errMsg).errMsg
                } as ApiError);
            });
        }
        renameSync(oldPath: string, newPath: string): void {
            const errMsg = 'renameSync:fail';
            oldPath = useGetRealPath(oldPath);
            newPath = useGetRealPath(newPath);
            const res1 = checkPathExistenceSync('renameSync', 'oldPath', oldPath);
            if (!res1.isValid) {
                throw new Error((res1 as CustomValidReturn).err?.errMsg);
            }
            const res2 = checkPathSync('renameSync', 'newPath', newPath);
            if (!res2.isValid) {
                throw new Error((res2 as CustomValidReturn).err?.errMsg);
            }
            const ifAccessNewPath = fs__3.accessSync(newPath);
            if (!ifAccessNewPath && !fs__3.accessSync(obtainUpperPath(newPath).upperPath)) {
                throw new Error(`${errMsg} No such file or directory, open: ${newPath}`);
            }
            if (ifAccessNewPath && (oldPath !== newPath)) {
                throw new Error(errMsg);
            }
            try {
                fs__3.renameSync(oldPath, newPath);
            }
            catch (err) {
                throw new Error(getApiError((err as BusinessError__5).code, errMsg).errMsg);
            }
        }
        copyFile(options: CopyFileOptions): void {
            const errMsg = 'copyFile:fail';
            let srcPath = options.srcPath, destPath = options.destPath, success = options.success, fail = options.fail, complete = options.complete;
            srcPath = useGetRealPath(srcPath);
            destPath = useGetRealPath(destPath);
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            const checkResOfSrcPath = checkPathExistence('copyFile', 'srcPath', srcPath);
            if (!checkResOfSrcPath.isValid) {
                cb.fail((checkResOfSrcPath as CustomValidReturn).err);
                return;
            }
            const checkResOfDestPath = checkPath('copyFile', 'destPath', destPath);
            if (!checkResOfDestPath.isValid) {
                cb.fail((checkResOfDestPath as CustomValidReturn).err);
                return;
            }
            if (fs__3.statSync(srcPath).isDirectory()) {
                cb.fail(getIsDirectoryError(`${errMsg} ${srcPath}`));
                return;
            }
            if (destPath.endsWith('/')) {
                destPath = destPath.slice(0, -1);
            }
            let canAccessDestPath = false;
            try {
                canAccessDestPath = fs__3.accessSync(destPath);
            }
            catch (error) { }
            if (!canAccessDestPath) {
                const getUpperPath = obtainUpperPath(destPath);
                let canAccess = false;
                try {
                    canAccess = fs__3.accessSync(getUpperPath.upperPath);
                }
                catch (error) { }
                if (!canAccess) {
                    fs__3.mkdirSync(getUpperPath.upperPath, true);
                }
            }
            else {
                const destPathStat = fs__3.statSync(destPath);
                if (destPathStat.isDirectory()) {
                    cb.fail(getApiError(1300021, errMsg) as IFileSystemManagerFail);
                    return;
                }
            }
            fs__3.copyFile(srcPath, destPath).then(() => {
                cb.success({
                    errMsg: 'copyFile:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            });
        }
        copyFileSync(srcPath: string, destPath: string): void {
            const errMsg = 'copyFileSync:fail';
            srcPath = useGetRealPath(srcPath);
            destPath = useGetRealPath(destPath);
            const checkResSrc = checkPathExistenceSync('copyFileSync', 'srcPath', srcPath);
            if (!checkResSrc.isValid) {
                throw new Error((checkResSrc as CustomValidReturn).err?.errMsg);
            }
            const checkResDest = checkPathSync('copyFileSync', 'destPath', destPath);
            if (!checkResDest.isValid) {
                throw new Error((checkResDest as CustomValidReturn).err?.errMsg);
            }
            if (fs__3.statSync(srcPath).isDirectory()) {
                throw new Error((getApiError(1301003, errMsg) as IFileSystemManagerFail).errMsg);
            }
            if (destPath.endsWith('/')) {
                destPath = destPath.slice(0, -1);
            }
            let canAccessDestPath = false;
            try {
                canAccessDestPath = fs__3.accessSync(destPath);
            }
            catch (error) { }
            if (!canAccessDestPath) {
                const getUpperPath = obtainUpperPath(destPath);
                let canAccess = false;
                try {
                    canAccess = fs__3.accessSync(getUpperPath.upperPath);
                }
                catch (error) { }
                if (!canAccess) {
                    fs__3.mkdirSync(getUpperPath.upperPath, true);
                }
            }
            else {
                const destPathStat = fs__3.statSync(destPath);
                if (destPathStat.isDirectory()) {
                    throw new Error((getApiError(1300021, errMsg) as IFileSystemManagerFail).errMsg);
                }
            }
            try {
                fs__3.copyFileSync(srcPath, destPath);
            }
            catch (err) {
                throw new Error(`${errMsg} ${(err as BusinessError__5).message}`);
            }
        }
        getFileInfo(options: GetFileInfoOptions): void {
            const errMsg = 'getFileInfo:fail';
            let filePath = options.filePath, success = options.success, fail = options.fail, complete = options.complete;
            let digestAlgorithm: string = options.digestAlgorithm ?? 'md5';
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            filePath = useGetRealPath(filePath);
            const checkResOfFilePath = checkPathExistence('getFileInfo', 'filePath', filePath);
            if (!checkResOfFilePath.isValid) {
                cb.fail((checkResOfFilePath as CustomValidReturn).err);
                return;
            }
            if (!DIGEST_ALGORITHM_VALUES.includes(digestAlgorithm)) {
                cb.fail(getParameterError(`${errMsg} digestAlgorithm`));
                return;
            }
            try {
                const fd = fs__3.openSync(filePath, fs__3.OpenMode.READ_ONLY).fd;
                const stat = isFileUri__1(filePath) ? fs__3.statSync(fd) : fs__3.statSync(filePath);
                Hash__1.hash(filePath, digestAlgorithm, (err, hash) => {
                    if (err) {
                        cb.fail(getApiError((err as BusinessError__5).code, errMsg));
                    }
                    else {
                        cb.success({
                            errMsg: 'getFileInfo:ok',
                            size: stat.size,
                            digest: hash.toLocaleLowerCase()
                        } as GetFileInfoSuccessResult);
                    }
                });
            }
            catch (err) {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            }
        }
        stat(options: StatOptions): void {
            const errMsg = 'stat:fail';
            let path = options.path, recursive = options.recursive, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            path = useGetRealPath(path);
            const res = checkPathExistence('stat', 'path', path);
            if (!res.isValid) {
                cb.fail((res as CustomValidReturn).err);
                return;
            }
            if (!checkDataType(recursive, false, 'boolean')) {
                recursive = Boolean(recursive);
            }
            try {
                const stat = fs__3.statSync(path);
                const isFile = stat.isFile();
                if (isFile)
                    recursive = false;
                const combinationMode = getFileTypeMode(stat) | stat.mode;
                const fileStats = {
                    path: isFile ? '' : '/',
                    stats: new StatsImpl(stat, combinationMode)
                } as FileStats;
                if (recursive) {
                    fs__3.listFile(path, {
                        recursion: true
                    } as ListFileOptions__1).then((filePaths): Promise<FileStats>[] => {
                        return calculateAllPaths(filePaths).map((filePath) => fs__3.stat(`${path}${filePath}`).then((stat): FileStats => {
                            const combinationMode = getFileTypeMode(stat) | stat.mode;
                            return {
                                path: filePath,
                                stats: new StatsImpl(stat, combinationMode)
                            } as FileStats;
                        }));
                    }).then((fileStates) => {
                        Promise.all(fileStates).then((_fileStats) => {
                            cb.success({
                                stats: [
                                    fileStats
                                ].concat(_fileStats) as FileStats[],
                                errMsg: 'stat:ok'
                            } as StatSuccessResult);
                        });
                    }).catch((err: BusinessError__5) => {
                        cb.fail({
                            errCode: 1300201,
                            errMsg: `${errMsg} with error message: ${err.message}, error code: ${err.code}`
                        } as ApiError);
                    });
                    return;
                }
                cb.success({
                    stats: [
                        fileStats
                    ] as FileStats[],
                    errMsg: 'stat:ok'
                } as StatSuccessResult);
            }
            catch (err) {
                cb.fail({
                    errCode: 1300201,
                    errMsg: `${errMsg} with error message: ${(err as BusinessError__5).message}, error code: ${(err as BusinessError__5).code}`
                } as ApiError);
            }
        }
        statSync(path: string, recursive: boolean): FileStats[] {
            const errMsg = 'statSync:fail';
            path = useGetRealPath(path);
            const res = checkPathExistenceSync('statSync', 'path', path);
            if (!res.isValid) {
                throw new Error((res as CustomValidReturn).err?.errMsg);
            }
            if (!checkDataType(recursive, false, 'boolean')) {
                recursive = Boolean(recursive);
            }
            try {
                const stat = fs__3.statSync(path);
                const isFile = stat.isFile();
                if (isFile)
                    recursive = false;
                const combinationMode = getFileTypeMode(stat) | stat.mode;
                const fileStats = {
                    path: isFile ? '' : '/',
                    stats: new StatsImpl(stat, combinationMode)
                } as FileStats;
                if (recursive) {
                    const filePaths = fs__3.listFileSync(path, {
                        recursion: true
                    } as ListFileOptions__1);
                    const _fileStats = calculateAllPaths(filePaths).map((filePath) => {
                        const stat = fs__3.statSync(`${path}${filePath}`);
                        const combinationMode = getFileTypeMode(stat) | stat.mode;
                        return {
                            path: filePath,
                            stats: new StatsImpl(stat, combinationMode)
                        } as FileStats;
                    });
                    return [
                        fileStats
                    ].concat(_fileStats) as FileStats[];
                }
                return [
                    fileStats
                ] as FileStats[];
            }
            catch (err) {
                throw new Error(getApiError((err as BusinessError__5).code, errMsg).errMsg);
            }
        }
        appendFile(options: AppendFileOptions): void {
            const errMsg = 'appendFile:fail';
            let filePath = options.filePath, data = options.data, _options_encoding = options.encoding, encoding = _options_encoding == null ? DEFAULT_ENCODING : _options_encoding, success = options.success, fail = options.fail, complete = options.complete;
            filePath = useGetRealPath(filePath);
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!checkDataType(filePath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} filePath`));
                return;
            }
            if (!checkDataType(data, true, 'string') && !checkDataType(data, true, 'arraybuffer')) {
                cb.fail(getParameterError(`${errMsg} data`));
                return;
            }
            const res = fs__3.accessSync(filePath);
            if (!res) {
                cb.fail(getNoSuchFileOrDirectoryError(errMsg));
                return;
            }
            const writeOptions: OHWriteOptions = {};
            if (checkDataType(data, true, 'string'))
                writeOptions.encoding = encoding;
            const file = fs__3.openSync(filePath, fs__3.OpenMode.READ_WRITE | fs__3.OpenMode.APPEND);
            fs__3.write(file.fd, data as (string | ArrayBuffer), writeOptions).then((_) => {
                cb.success({
                    errMsg: 'appendFile:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError(err.code, errMsg));
            }).finally(() => {
                fs__3.closeSync(file);
            });
        }
        appendFileSync(filePath: string, data: string | ArrayBuffer, encoding: string = DEFAULT_ENCODING): void {
            const errMsg = 'appendFileSync:fail';
            filePath = useGetRealPath(filePath);
            if (!checkDataType(filePath, true, 'string')) {
                throw new Error(`${errMsg} parameter error: parameter.filePath should be String`);
            }
            if (!checkDataType(data, true, 'string') && !checkDataType(data, true, 'arraybuffer')) {
                throw new Error(`${errMsg} parameter error: parameter.data should be String/ArrayBuffer`);
            }
            const res = fs__3.accessSync(filePath);
            if (!res) {
                throw new Error(`${errMsg} No such file or directory, open "${filePath}"`);
            }
            const writeOptions: OHWriteOptions = {};
            if (checkDataType(data, true, 'string'))
                writeOptions.encoding = encoding;
            const file = fs__3.openSync(filePath, fs__3.OpenMode.READ_WRITE | fs__3.OpenMode.APPEND);
            fs__3.writeSync(file.fd, data as (string | ArrayBuffer), writeOptions);
        }
        saveFile(options: SaveFileOptions): void {
            const errMsg = 'saveFile:fail';
            let filePath = options.filePath, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            const tempFilePath = useGetRealPath(options.tempFilePath) as string;
            if (!fs__3.accessSync(tempFilePath)) {
                cb.fail(getNoSuchFileOrDirectoryError(`${errMsg} ${tempFilePath}`));
                return;
            }
            if (filePath != null && filePath.endsWith('/')) {
                filePath = filePath.slice(0, -1);
            }
            const savedPath = filePath ? useGetRealPath(filePath) : getSavedDir__1();
            const savedFilePath = getSavedFilePath(tempFilePath, savedPath, !filePath);
            let canAccessDestPath = false;
            try {
                canAccessDestPath = fs__3.accessSync(savedFilePath);
            }
            catch (error) { }
            if (!canAccessDestPath) {
                const getUpperPath = obtainUpperPath(savedFilePath);
                let canAccess = false;
                try {
                    canAccess = fs__3.accessSync(getUpperPath.upperPath);
                }
                catch (error) { }
                if (!canAccess) {
                    fs__3.mkdirSync(getUpperPath.upperPath, true);
                }
            }
            else {
                const destPathStat = fs__3.statSync(savedFilePath);
                if (destPathStat.isDirectory()) {
                    cb.fail(getApiError(1301003, errMsg) as IFileSystemManagerFail);
                    return;
                }
            }
            fs__3.rename(tempFilePath, savedFilePath).then(() => {
                cb.success({
                    savedFilePath
                } as SaveFileSuccessResult);
            }).catch((err: Error) => {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            });
        }
        saveFileSync(inTempFilePath: string, filePath: string | null): string {
            const errMsg = 'saveFileSync:fail';
            const tempFilePath = useGetRealPath(inTempFilePath) as string;
            if (!fs__3.accessSync(tempFilePath)) {
                throw new Error(`${errMsg} No such file or directory. tempFilePath: ${tempFilePath}`);
            }
            if (filePath != null && filePath.endsWith('/')) {
                filePath = filePath.slice(0, -1);
            }
            const savedPath = filePath ? useGetRealPath(filePath) : getSavedDir__1();
            const savedFilePath = getSavedFilePath(tempFilePath, savedPath, !filePath);
            let canAccessDestPath = false;
            try {
                canAccessDestPath = fs__3.accessSync(savedFilePath);
            }
            catch (error) { }
            if (!canAccessDestPath) {
                const getUpperPath = obtainUpperPath(savedFilePath);
                let canAccess = false;
                try {
                    canAccess = fs__3.accessSync(getUpperPath.upperPath);
                }
                catch (error) { }
                if (!canAccess) {
                    fs__3.mkdirSync(getUpperPath.upperPath, true);
                }
            }
            else {
                const destPathStat = fs__3.statSync(savedFilePath);
                if (destPathStat.isDirectory()) {
                    throw new Error(getApiError(1301003, errMsg).errMsg);
                }
            }
            try {
                fs__3.renameSync(tempFilePath, savedFilePath);
                return savedFilePath;
            }
            catch (error) {
                throw new Error((error as Error).message);
            }
        }
        removeSavedFile(options: RemoveSavedFileOptions): void {
            const errMsg = 'removeSavedFile:fail';
            const filePath = options.filePath, success = options.success, fail = options.fail, complete = options.complete;
            const savedFilePath = getFsPath__1(filePath);
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!fs__3.accessSync(savedFilePath)) {
                cb.fail(getAlreadyExistsError(errMsg));
                return;
            }
            fs__3.unlink(savedFilePath, (err) => {
                if (err) {
                    cb.fail(getApiError(err.code, 'removeSavedFile:fail'));
                }
                else {
                    cb.success({
                        errMsg: 'removeSavedFile:ok'
                    } as FileManagerSuccessResult);
                }
            });
        }
        getSavedFileList(options: GetSavedFileListOptions): void {
            const errMsg = 'getSavedFileList:fail';
            const success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            const savedPath = getSavedDir__1();
            if (!fs__3.accessSync(savedPath)) {
                cb.success({
                    fileList: Array.from(savedFileList.values())
                } as GetSavedFileListResult);
                return;
            }
            fs__3.listFile(savedPath, {} as ListFileOptions__1, (err, fileList) => {
                if (err) {
                    cb.fail(getApiError(err.code, errMsg));
                }
                else {
                    cb.success({
                        fileList: fileList.map((filePath: string) => {
                            const fullPath = savedPath + '/' + filePath;
                            const stat = fs__3.statSync(fullPath);
                            if (!stat.isFile()) {
                                return null;
                            }
                            return fullPath;
                        }).concat(Array.from(savedFileList.values())).filter((item) => !!item)
                    } as GetSavedFileListResult);
                }
            });
        }
        truncate(options: TruncateFileOptions): void {
            const errMsg = 'truncate:fail';
            let filePath = options.filePath, length = options.length, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!checkDataType(filePath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} filePath`));
                return;
            }
            filePath = useGetRealPath(filePath);
            const res = fs__3.accessSync(filePath);
            if (!res) {
                cb.fail(getNoSuchFileOrDirectoryError(`${errMsg} ${filePath}`));
                return;
            }
            const fileStat = fs__3.statSync(filePath);
            if (fileStat.isDirectory()) {
                cb.fail(getIsDirectoryError(`${errMsg} ${filePath}`));
                return;
            }
            if (!checkDataType(length, false, 'number') || length! < 0) {
                length = 0;
            }
            const file = fs__3.openSync(filePath, fs__3.OpenMode.READ_WRITE);
            fs__3.truncate(file.fd, length).then(() => {
                cb.success({
                    errMsg: 'truncate:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError(err.code, errMsg));
            });
        }
        truncateSync(filePath: string, length: number | null = null): void {
            const errMsg = 'truncateSync:fail';
            filePath = useGetRealPath(filePath);
            if (!checkDataType(filePath, true, 'string')) {
                throw new Error(`${errMsg} parameter error: parameter.filePath should be String`);
            }
            const res = fs__3.accessSync(filePath);
            if (!res) {
                throw new Error(`${errMsg} No such file or directory, open "${filePath}"`);
            }
            const fileStat = fs__3.statSync(filePath);
            if (fileStat.isDirectory()) {
                throw new Error(`${errMsg} illegal operation on a directory, open: ${filePath}`);
            }
            if (!checkDataType(length, false, 'number') || length! < 0) {
                length = 0;
            }
            const file = fs__3.openSync(filePath, fs__3.OpenMode.READ_WRITE);
            try {
                fs__3.truncateSync(file.fd, length!);
            }
            catch (error) {
                throw new Error(getApiError((error as BusinessError__5).code, errMsg).errMsg);
            }
        }
        open(options: OpenFileOptions): void {
            const errMsg = 'open:fail';
            let filePath = options.filePath, flag = options.flag, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            filePath = useGetRealPath(filePath);
            if (!checkDataType(filePath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} filePath`));
                return;
            }
            if (!FLAG.includes(flag)) {
                flag = DEFAULT_FLAG;
            }
            if (Object.keys(modeReflect).includes(flag)) {
                if (fs__3.accessSync(filePath)) {
                    cb.fail(getAlreadyExistsError(errMsg));
                    return;
                }
                else {
                    flag = modeReflect[flag as keyof ModeReflect] as _FLAG;
                }
            }
            fs__3.open(filePath, getOpenMode(flag)!, (err, file) => {
                if (err) {
                    cb.fail(getApiError(err.code, errMsg));
                }
                else {
                    cb.success({
                        fd: file.fd.toString(),
                        errMsg: 'open:ok'
                    } as OpenFileSuccessResult);
                }
            });
        }
        openSync(options: OpenFileSyncOptions): string {
            let filePath = options.filePath, flag = options.flag;
            filePath = useGetRealPath(filePath);
            if (!checkDataType(filePath, true, 'string')) {
                throw new Error('openSync:fail parameter error: parameter.filePath should be String');
            }
            if (!FLAG.includes(flag)) {
                flag = DEFAULT_FLAG;
            }
            if (Object.keys(modeReflect).includes(flag)) {
                if (fs__3.accessSync(filePath)) {
                    throw new Error('openSync:fail EXIST: file already exists');
                }
                else {
                    flag = modeReflect[flag as keyof ModeReflect] as _FLAG;
                }
            }
            const file = fs__3.openSync(filePath, getOpenMode(flag)!);
            return file.fd.toString();
        }
        write(options: WriteOptions): void {
            const errMsg = 'write:fail';
            let inFd = options.fd, data = options.data, offset = options.offset, length = options.length, position = options.position, _options_encoding = options.encoding, encoding = _options_encoding == null ? 'utf-8' : _options_encoding, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            let fd: number = -1;
            const writeOptions: OHWriteOptions = {};
            if (!checkDataType(inFd, true, 'string') || inFd === '' || isNaN(Number(inFd))) {
                cb.fail(getParameterError(`${errMsg} fd`));
                return;
            }
            else {
                fd = Number(inFd);
            }
            if (!checkDataType((data as DataType), true, 'arraybuffer') && !checkDataType((data as DataType), true, 'string')) {
                cb.fail(getParameterError(`${errMsg} data`));
                return;
            }
            if (checkDataType((data as DataType), true, 'arraybuffer')) {
                const sizeOfArrayBuffer = (data as ArrayBuffer).byteLength as number;
                if (!checkDataType(offset, false, 'number') || offset! < 0 || !offset) {
                    offset = DEFAULT_OFFSET;
                }
                if (offset > sizeOfArrayBuffer) {
                    cb.fail({
                        errCode: 1300201,
                        errMsg: `write:fail RangeError [ERR_OUT_OF_RANGE]: The value of offset is out of range. It must be <= ${sizeOfArrayBuffer}. Received ${offset}`
                    } as ApiError);
                    return;
                }
                if (!checkDataType(length, false, 'number') || length! < 0 || !length) {
                    length = sizeOfArrayBuffer - offset;
                }
                if (length > sizeOfArrayBuffer - offset) {
                    cb.fail({
                        errCode: 1300201,
                        errMsg: `write:fail RangeError [ERR_OUT_OF_RANGE]: The value of length is out of range. It must be <= ${sizeOfArrayBuffer - offset}. Received ${length}`
                    } as ApiError);
                    return;
                }
                const uint8ArrayTemp = new Uint8Array(data as ArrayBuffer);
                const slicedArray = uint8ArrayTemp.slice(offset);
                data = slicedArray.buffer;
            }
            if (checkDataType((data as DataType), true, 'string')) {
                const res = checkEncoding('write', encoding);
                if (!res.isValid) {
                    cb.fail(getParameterError(res.errMsg));
                    return;
                }
                writeOptions.encoding = encoding as string;
                length = buffer__1.byteLength(data as string);
            }
            if (!checkDataType(position, false, 'number') || position! < 0 || !position) {
                position = DEFAULT_POSITION;
            }
            writeOptions.offset = position;
            writeOptions.length = length!;
            let _write: Promise<number> | null = null;
            switch (encoding) {
                case 'ascii':
                case 'base64':
                    if (data instanceof ArrayBuffer) {
                        _write = fs__3.write(fd, buffer__1.alloc(data.byteLength, buffer__1.from(data), encoding).buffer, writeOptions);
                    }
                    else {
                        _write = fs__3.write(fd, buffer__1.from((data as string), encoding).buffer, writeOptions);
                    }
                    break;
                case 'utf-8':
                    writeOptions.encoding = encoding;
                    _write = fs__3.write(fd, data as (string | ArrayBuffer), writeOptions);
                    break;
            }
            _write!.then((bytesWritten) => {
                cb.success({
                    bytesWritten,
                    errMsg: 'writeFile:ok'
                } as WriteResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError(err.code, errMsg));
            }).finally(() => {
                fs__3.closeSync(fd);
            });
        }
        writeSync(options: WriteSyncOptions): WriteResult {
            const errMsg = 'writeSync:fail';
            let inFd = options.fd, data = options.data, offset = options.offset, length = options.length, position = options.position, _options_encoding = options.encoding, encoding = _options_encoding == null ? 'utf-8' : _options_encoding;
            let fd: number = -1;
            const writeOptions: OHWriteOptions = {};
            if (!checkDataType(inFd, true, 'string') || inFd === '' || isNaN(Number(inFd))) {
                throw new Error('writeSync:fail invalid fd');
            }
            else {
                fd = Number(inFd);
            }
            if (!checkDataType((data as DataType), true, 'arraybuffer') && !checkDataType((data as DataType), true, 'string')) {
                throw new Error('writeSync:fail data must be a string or ArrayBuffer');
            }
            if (checkDataType((data as DataType), true, 'arraybuffer')) {
                const sizeOfArrayBuffer = (data as ArrayBuffer).byteLength as number;
                if (!checkDataType(offset, false, 'number') || offset! < 0 || !offset) {
                    offset = DEFAULT_OFFSET;
                }
                if (offset > sizeOfArrayBuffer) {
                    throw new Error(`write:fail RangeError [ERR_OUT_OF_RANGE]: The value of offset is out of range. It must be <= ${sizeOfArrayBuffer}. Received ${offset}`);
                }
                if (!checkDataType(length, false, 'number') || length! < 0 || !length) {
                    length = sizeOfArrayBuffer - offset;
                }
                if (length > sizeOfArrayBuffer - offset) {
                    throw new Error(`write:fail RangeError [ERR_OUT_OF_RANGE]: The value of length is out of range. It must be <= ${sizeOfArrayBuffer - offset}. Received ${length}`);
                }
                const uint8ArrayTemp = new Uint8Array(data as ArrayBuffer);
                const slicedArray = uint8ArrayTemp.slice(offset);
                data = slicedArray.buffer;
            }
            if (checkDataType((data as DataType), true, 'string')) {
                const res = checkEncoding('write', encoding);
                if (!res.isValid) {
                    throw new Error(res.errMsg);
                }
                writeOptions.encoding = encoding as string;
                length = buffer__1.byteLength(data as string);
            }
            if (!checkDataType(position, false, 'number') || position! < 0 || !position) {
                position = DEFAULT_POSITION;
            }
            writeOptions.offset = position;
            writeOptions.length = length!;
            let writeLen: number = 0;
            try {
                switch (encoding) {
                    case 'ascii':
                    case 'base64':
                        if (data instanceof ArrayBuffer) {
                            writeLen = fs__3.writeSync(fd, buffer__1.alloc(data.byteLength, buffer__1.from(data), encoding).buffer, writeOptions);
                        }
                        else {
                            writeLen = fs__3.writeSync(fd, buffer__1.from((data as string), encoding).buffer, writeOptions);
                        }
                        break;
                    case 'utf-8':
                        writeOptions.encoding = encoding;
                        writeLen = fs__3.writeSync(fd, data as (string | ArrayBuffer), writeOptions);
                        break;
                    default:
                        throw new Error(getParameterError(`${errMsg} encoding`).errMsg);
                }
                return {
                    bytesWritten: writeLen,
                    errMsg: 'write:ok'
                } as WriteResult;
            }
            catch (err) {
                fs__3.closeSync(fd);
                throw new Error(`${errMsg} ${(err as BusinessError__5).message}`);
            }
        }
        close(options: CloseOptions): void {
            const errMsg = 'close:fail';
            let inFd = options.fd, success = options.success, fail = options.fail, complete = options.complete;
            let fd: number = -1;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            const res = checkFd('fstat', inFd);
            if (!res.isValid) {
                cb.fail((res as CheckFdErr).err);
                return;
            }
            fd = res.fd;
            if (isNaN(fd)) {
                cb.fail(getParameterError(`${errMsg} invalid fd`));
                return;
            }
            fs__3.close(fd, (err) => {
                if (err) {
                    cb.fail(getParameterError(`${errMsg} bad file descriptor`));
                }
                else {
                    cb.success({
                        errMsg: 'close:ok'
                    } as FileManagerSuccessResult);
                }
            });
        }
        closeSync(options: CloseSyncOptions): void {
            const errMsg = 'closeSync:fail';
            let inFd = options.fd;
            let fd: number = -1;
            if (inFd === '' || !checkDataType(inFd, true, 'string')) {
                throw new Error(`${errMsg} invalid fd`);
            }
            fd = Number(inFd);
            if (isNaN(fd)) {
                throw new Error(`${errMsg} bad file descriptor`);
            }
            fs__3.closeSync(fd);
        }
        fstat(options: FStatOptions): void {
            const errMsg = 'fstat:fail';
            let inFd = options.fd, success = options.success, fail = options.fail, complete = options.complete;
            let fd: number = -1;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            const res = checkFd('fstat', inFd);
            if (!res.isValid) {
                cb.fail((res as CheckFdErr).err);
                return;
            }
            else {
                fd = res.fd;
            }
            fs__3.stat(fd, (err, stat) => {
                if (err) {
                    cb.fail(getApiError(err.code, errMsg));
                }
                else {
                    const combinationMode = getFileTypeMode(stat) | stat.mode;
                    cb.success({
                        stats: new StatsImpl(stat, combinationMode)
                    } as FStatSuccessResult);
                }
            });
        }
        fstatSync(options: FStatSyncOptions): Stats {
            const errMsg = 'fstatSync:fail';
            let fd: number = -1;
            const res = checkFd('fstatSync', options.fd);
            if (!res.isValid) {
                throw new Error((res as CheckFdErr).err?.errMsg);
            }
            else {
                fd = res.fd;
            }
            try {
                const stat = fs__3.statSync(fd);
                const combinationMode = getFileTypeMode(stat) | stat.mode;
                return new StatsImpl(stat, combinationMode);
            }
            catch (err) {
                throw new Error(getApiError((err as BusinessError__5).code, errMsg).errMsg);
            }
        }
        ftruncate(options: FTruncateFileOptions): void {
            const errMsg = 'ftruncate:fail';
            let inFd = options.fd, length = options.length, success = options.success, fail = options.fail, complete = options.complete;
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            let fd: number = -1;
            const res = checkFd('ftruncate', inFd);
            if (!res.isValid) {
                cb.fail((res as CheckFdErr).err);
                return;
            }
            else {
                fd = res.fd;
            }
            if (!checkDataType(length, true, 'number') || length < 0) {
                length = DEFAULT_LENGTH;
            }
            fs__3.truncate(fd, length).then(() => {
                cb.success({
                    errMsg: 'ftruncate:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            });
        }
        ftruncateSync(options: FTruncateFileSyncOptions): void {
            const errMsg = 'ftruncateSync:fail';
            let inFd = options.fd, length = options.length;
            const res = checkFd('ftruncateSync', inFd);
            let fd: number = -1;
            if (!res.isValid) {
                throw new Error((res as CheckFdErr).err?.errMsg);
            }
            else {
                fd = res.fd;
            }
            if (!checkDataType(length, true, 'number') || length < 0) {
                length = DEFAULT_LENGTH;
            }
            try {
                fs__3.truncateSync(fd, length);
            }
            catch (err) {
                throw new Error(getApiError((err as BusinessError__5).code, errMsg).errMsg);
            }
        }
        unzip(options: UnzipFileOptions): void {
            const errMsg = 'unzip:fail';
            let zipFilePath = options.zipFilePath, targetPath = options.targetPath, success = options.success, fail = options.fail, complete = options.complete;
            zipFilePath = useGetRealPath(zipFilePath);
            targetPath = useGetRealPath(targetPath);
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            if (!checkDataType(zipFilePath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} zipFilePath`));
                return;
            }
            if (!checkDataType(targetPath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} targetPath`));
                return;
            }
            const res = fs__3.accessSync(zipFilePath);
            if (!res) {
                cb.fail(getNoSuchFileOrDirectoryError(errMsg));
                return;
            }
            const targetStat = fs__3.statSync(targetPath);
            if (!targetStat.isDirectory()) {
                cb.fail(getApiError(1300016, errMsg));
                return;
            }
            zlib.decompressFile(zipFilePath, targetPath).then(() => {
                cb.success({
                    errMsg: 'unzip:ok'
                } as FileManagerSuccessResult);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            });
        }
        readZipEntry(options: ReadZipEntryOptions): void {
            const errMsg = 'readZipEntry:fail';
            const okMsg = 'readZipEntry:ok';
            let filePath = options.filePath, encoding = options.encoding, entries = options.entries, success = options.success, fail = options.fail, complete = options.complete;
            filePath = useGetRealPath(filePath);
            const cb = new FileCallback({
                success,
                fail,
                complete
            } as CallBack);
            let isAll = false;
            let encodeArrayBuffer = false;
            if (!checkDataType(filePath, true, 'string')) {
                cb.fail(getParameterError(`${errMsg} filePath`));
                return;
            }
            if (entries != null) {
                if (!Array.isArray(entries)) {
                    cb.fail(getParameterError(`${errMsg} entries`));
                    return;
                }
                else {
                    if (entries.length === 0) {
                        cb.fail(getParameterError(`${errMsg} entries`));
                        return;
                    }
                }
            }
            else {
                isAll = true;
                if (encoding == null) {
                    encodeArrayBuffer = true;
                }
                else if (isString(encoding)) {
                    if ((encoding as string) === 'utf8') {
                        encoding = 'utf-8';
                    }
                }
            }
            if (isString(encoding) && !ENCODING_SUPPORT.includes(encoding as string)) {
                cb.fail(getParameterError(`${errMsg} encoding`));
                return;
            }
            const res = fs__3.accessSync(filePath);
            if (!res) {
                cb.fail(getNoSuchFileOrDirectoryError(errMsg));
                return;
            }
            const targetPath = `${getEnv__3().TEMP_PATH}/unzip/${Date.now().toString()}`;
            fs__3.mkdir(targetPath, true).then(() => {
                this.unzip({
                    zipFilePath: filePath,
                    targetPath,
                    success: () => {
                        const entriesResult: Map<string, ZipFileItem> = new Map();
                        const readFileSync = (file: string, fullPath: string, encoding: string | null = null) => {
                            const data = this.readFileSync(fullPath) as ArrayBuffer;
                            if (encodeArrayBuffer) {
                                entriesResult.set(file, {
                                    data,
                                    errMsg: okMsg
                                } as ZipFileItem);
                            }
                            else {
                                entriesResult.set(file, {
                                    data: buffer__1.from(data).toString(encoding as string),
                                    errMsg: okMsg
                                } as ZipFileItem);
                            }
                        };
                        try {
                            if (isAll) {
                                const files = fs__3.listFileSync(targetPath);
                                for (const file of files) {
                                    const fullPath = `${targetPath}/${file}`;
                                    if (fs__3.statSync(fullPath).isFile()) {
                                        readFileSync(file, fullPath, encoding as string);
                                    }
                                }
                            }
                            else {
                                for (const entry of entries!) {
                                    const entryPath = entry.path;
                                    const fullPath = `${targetPath}/${entryPath}`;
                                    if (!fs__3.accessSync(fullPath) || !fs__3.statSync(fullPath).isFile()) {
                                        continue;
                                    }
                                    readFileSync(entryPath, fullPath, entry.encoding as string);
                                }
                            }
                            cb.success({
                                entries: entriesResult,
                                result: entriesResult,
                                errMsg: okMsg
                            } as EntriesResult);
                        }
                        catch (err) {
                            cb.fail({
                                errMsg: `${errMsg} ${(err as Error).message}`
                            } as FileManagerSuccessResult);
                        }
                    },
                    fail: cb.fail,
                    complete: null
                } as UnzipFileOptions);
            }).catch((err: BusinessError__5) => {
                cb.fail(getApiError((err as BusinessError__5).code, errMsg));
            });
        }
        readCompressedFile(options: ReadCompressedFileOptions): void {
            throw new Error('Method not implemented.');
        }
        readCompressedFileSync(filePath: string, compressionAlgorithm: string): string {
            throw new Error('Method not implemented.');
        }
    }
    const getFileSystemManager = defineSyncApi<FileSystemManager>(GET_FILE_SYSTEM_MANAGER, () => {
        return new FileSystemManagerImpl();
    });
    const AUTHORIZED = 'authorized';
    const DENIED = 'denied';
    const NOT_DETERMINED = 'not determined';
    class AppAuthorizeSetting {
        albumAuthorized: string = NOT_DETERMINED;
        bluetoothAuthorized: string = NOT_DETERMINED;
        cameraAuthorized: string = NOT_DETERMINED;
        locationAuthorized: string = NOT_DETERMINED;
        locationAccuracy: LocationAccuracy = 'unsupported';
        microphoneAuthorized: string = NOT_DETERMINED;
        notificationAuthorized: string = NOT_DETERMINED;
        notificationAlertAuthorized: string = NOT_DETERMINED;
        notificationBadgeAuthorized: string = NOT_DETERMINED;
        notificationSoundAuthorized: string = NOT_DETERMINED;
        phoneCalendarAuthorized: string = NOT_DETERMINED;
        readPhoneCalendarAuthorized: string = NOT_DETERMINED;
        writePhoneCalendarAuthorized: string = NOT_DETERMINED;
        pasteboardAuthorized: string = NOT_DETERMINED;
    }
    class GetAppAuthorizeSettingImpl {
        accessTokenId: number;
        atManager: abilityAccessCtrl.AtManager;
        appAuthorizeSetting: AppAuthorizeSetting;
        constructor(accessTokenId: number, atManager: abilityAccessCtrl.AtManager, appAuthorizeSetting: AppAuthorizeSetting) {
            this.accessTokenId = accessTokenId;
            this.atManager = atManager;
            this.appAuthorizeSetting = appAuthorizeSetting;
            this.getAlbumAuthorizeSetting();
            this.getBlueToothAuthorizeSetting();
            this.getCameraAuthorizeSetting();
            this.getLocationAuthorizeSetting();
            this.getMicrophoneAuthorizeSetting();
            this.getNotificationAuthorizeSetting();
            this.getPhoneCalendarAuthorizeSetting();
            this.getPasteboardAuthorizedSetting();
        }
        getAlbumAuthorizeSetting() {
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.READ_IMAGEVIDEO');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.albumAuthorized = DENIED;
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.albumAuthorized = AUTHORIZED;
            }
        }
        getBlueToothAuthorizeSetting() {
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.ACCESS_BLUETOOTH');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.bluetoothAuthorized = DENIED;
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.bluetoothAuthorized = AUTHORIZED;
            }
        }
        getCameraAuthorizeSetting() {
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.CAMERA');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.cameraAuthorized = DENIED;
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.cameraAuthorized = AUTHORIZED;
            }
        }
        getLocationAuthorizeSetting() {
            const locationGrantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.LOCATION');
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.APPROXIMATELY_LOCATION');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.locationAuthorized = DENIED;
                this.appAuthorizeSetting.locationAccuracy = 'unsupported';
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.locationAuthorized = AUTHORIZED;
                if (locationGrantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                    this.appAuthorizeSetting.locationAccuracy = 'full';
                }
                else {
                    this.appAuthorizeSetting.locationAccuracy = 'reduced';
                }
            }
        }
        getMicrophoneAuthorizeSetting() {
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.MICROPHONE');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.microphoneAuthorized = DENIED;
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.microphoneAuthorized = AUTHORIZED;
            }
        }
        getNotificationAuthorizeSetting() {
            try {
                const isNotificationEnabled = notificationManager.isNotificationEnabledSync();
                if (isNotificationEnabled) {
                    this.appAuthorizeSetting.notificationAuthorized = DENIED;
                }
                if (isNotificationEnabled) {
                    this.appAuthorizeSetting.notificationAuthorized = AUTHORIZED;
                }
            }
            catch (error) {
                this.appAuthorizeSetting.notificationAuthorized = DENIED;
            }
        }
        getPhoneCalendarAuthorizeSetting() {
            let write = false;
            let read = false;
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.WRITE_CALENDAR');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.writePhoneCalendarAuthorized = DENIED;
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.writePhoneCalendarAuthorized = AUTHORIZED;
                write = true;
            }
            const readGrantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.READ_CALENDAR');
            if (readGrantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.readPhoneCalendarAuthorized = DENIED;
            }
            if (readGrantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.readPhoneCalendarAuthorized = AUTHORIZED;
                read = true;
            }
            if (write && read) {
                this.appAuthorizeSetting.phoneCalendarAuthorized = AUTHORIZED;
            }
            else {
                this.appAuthorizeSetting.phoneCalendarAuthorized = DENIED;
            }
        }
        getPasteboardAuthorizedSetting() {
            const grantStatus = this.atManager.checkAccessTokenSync(this.accessTokenId, 'ohos.permission.READ_PASTEBOARD');
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_DENIED) {
                this.appAuthorizeSetting.pasteboardAuthorized = DENIED;
            }
            if (grantStatus === abilityAccessCtrl.GrantStatus.PERMISSION_GRANTED) {
                this.appAuthorizeSetting.pasteboardAuthorized = AUTHORIZED;
            }
        }
    }
    const getAppAuthorizeSetting: GetAppAuthorizeSetting = defineSyncApi<GetAppAuthorizeSettingResult>('getAppAuthorizeSetting', () => {
        const bundleInfoWithApplication = bundleManager.getBundleInfoForSelfSync(bundleManager.BundleFlag.GET_BUNDLE_INFO_WITH_APPLICATION);
        const appAuthorizeSettingImpl = new GetAppAuthorizeSettingImpl(bundleInfoWithApplication.appInfo.accessTokenId, abilityAccessCtrl.createAtManager(), new AppAuthorizeSetting());
        return appAuthorizeSettingImpl.appAuthorizeSetting as GetAppAuthorizeSettingResult;
    }) as GetAppAuthorizeSetting;
    const API_GET_APP_BASE_INFO = 'getAppBaseInfo';
    const getBundleInfoOnce = () => {
        let bundleInfo: bundleManager__1.BundleInfo | null = null;
        return (): bundleManager__1.BundleInfo => {
            if (bundleInfo) {
                return bundleInfo;
            }
            bundleInfo = bundleManager__1.getBundleInfoForSelfSync(bundleManager__1.BundleFlag.GET_BUNDLE_INFO_DEFAULT);
            return bundleInfo;
        };
    };
    const getBundleInfo = getBundleInfoOnce();
    const getAppBaseInfo: GetAppBaseInfo = defineSyncApi<GetAppBaseInfoResult>(API_GET_APP_BASE_INFO, (): GetAppBaseInfoResult => {
        const appVersion = UTSHarmony.getAppVersion() as IAppBaseInfoAppVersion;
        const appLanguage = I18n.System.getAppPreferredLanguage();
        const uniCompilerVersion: string = UTSHarmony.getUniCompilerVersion() as string;
        const uniRuntimeVersion: string = UTSHarmony.getUniRuntimeVersion();
        return {
            appId: UTSHarmony.getAppId() as string,
            appLanguage,
            appName: UTSHarmony.getAppName() as string,
            appTheme: UTSHarmony.getAppTheme() as string,
            appVersion: appVersion.name,
            appVersionCode: appVersion.code,
            appWgtVersion: appVersion.name,
            hostLanguage: I18n.System.getSystemLanguage(),
            isUniAppX: UTSHarmony.isUniAppX() as boolean,
            packageName: getBundleInfo().name,
            bundleName: getBundleInfo().name,
            uniCompilerVersion: uniCompilerVersion,
            uniCompilerVersionCode: parseFloat(uniCompilerVersion),
            uniRuntimeVersion: uniRuntimeVersion,
            uniRuntimeVersionCode: parseFloat(uniRuntimeVersion),
            uniPlatform: 'app'
        } as GetAppBaseInfoResult;
    }) as GetAppBaseInfo;
    const API_GET_BACKGROUND_AUDIO_MANAGER = 'getBackgroundAudioManager';
    const isFileUri__2 = (path: string) => {
        return path && typeof path === 'string' && (path.startsWith('file://') || path.startsWith('datashare://'));
    };
    const isSandboxPath__1 = (path: string) => {
        return path && typeof path === 'string' && path.startsWith('/data/storage/');
    };
    const getFdFromUriOrSandBoxPath__1 = (uri: string) => {
        try {
            const file = fileIo__1.openSync(uri, fileIo__1.OpenMode.READ_ONLY);
            return file.fd;
        }
        catch (error) {
            console.info(`[AdvancedAPI] Can not get file from uri: ${uri} `);
        }
        throw new Error('file is not exist');
    };
    const callCallbacks__1 = (callbacks: Function[], ...args: Object[]) => {
        callbacks.forEach((cb) => {
            typeof cb === 'function' && cb(...args);
        });
    };
    const remoteCallback__1 = (callbacks: Function[], callback: Function) => {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
            callbacks.splice(index, 1);
        }
    };
    class AudioPlayerError__1 {
        errMsg: string;
        errCode: number;
        constructor(errMsg: string, errCode: number) {
            this.errMsg = errMsg;
            this.errCode = errCode;
        }
    }
    class AudioPlayerCallback__1 {
        onCanplayCallbacks: Function[] = [];
        onPlayCallbacks: Function[] = [];
        onPauseCallbacks: Function[] = [];
        onStopCallbacks: Function[] = [];
        onEndedCallbacks: Function[] = [];
        onTimeUpdateCallbacks: Function[] = [];
        onErrorCallbacks: Function[] = [];
        onWaitingCallbacks: Function[] = [];
        onSeekingCallbacks: Function[] = [];
        onSeekedCallbacks: Function[] = [];
        onPrevCallbacks: Function[] = [];
        onNextCallbacks: Function[] = [];
        constructor() { }
        destroy() {
            this.onCanplayCallbacks = [];
            this.onPlayCallbacks = [];
            this.onPauseCallbacks = [];
            this.onStopCallbacks = [];
            this.onEndedCallbacks = [];
            this.onTimeUpdateCallbacks = [];
            this.onErrorCallbacks = [];
            this.onWaitingCallbacks = [];
            this.onSeekingCallbacks = [];
            this.onSeekedCallbacks = [];
            this.onPrevCallbacks = [];
            this.onNextCallbacks = [];
        }
        canPlay() {
            callCallbacks__1(this.onCanplayCallbacks);
        }
        onCanplay(callback: Function) {
            this.onCanplayCallbacks.push(callback);
        }
        offCanplay(callback: Function) {
            remoteCallback__1(this.onCanplayCallbacks, callback);
        }
        play() {
            callCallbacks__1(this.onPlayCallbacks);
        }
        onPlay(callback: Function) {
            this.onPlayCallbacks.push(callback);
        }
        offPlay(callback: Function) {
            remoteCallback__1(this.onPlayCallbacks, callback);
        }
        pause() {
            callCallbacks__1(this.onPauseCallbacks);
        }
        onPause(callback: Function) {
            this.onPauseCallbacks.push(callback);
        }
        offPause(callback: Function) {
            remoteCallback__1(this.onPauseCallbacks, callback);
        }
        stop() {
            callCallbacks__1(this.onStopCallbacks);
        }
        onStop(callback: Function) {
            this.onStopCallbacks.push(callback);
        }
        offStop(callback: Function) {
            remoteCallback__1(this.onStopCallbacks, callback);
        }
        ended() {
            callCallbacks__1(this.onEndedCallbacks);
        }
        onEnded(callback: Function) {
            this.onEndedCallbacks.push(callback);
        }
        offEnded(callback: Function) {
            remoteCallback__1(this.onEndedCallbacks, callback);
        }
        timeUpdate(time: number) {
            callCallbacks__1(this.onTimeUpdateCallbacks, time);
        }
        onTimeUpdate(callback: Function) {
            this.onTimeUpdateCallbacks.push(callback);
        }
        offTimeUpdate(callback: Function) {
            remoteCallback__1(this.onTimeUpdateCallbacks, callback);
        }
        error(res: AudioPlayerError__1) {
            callCallbacks__1(this.onErrorCallbacks, res);
        }
        onError(callback: Function) {
            this.onErrorCallbacks.push(callback);
        }
        offError(callback: Function) {
            remoteCallback__1(this.onErrorCallbacks, callback);
        }
        prev() {
            callCallbacks__1(this.onPrevCallbacks);
        }
        onPrev(callback: Function) {
            this.onPrevCallbacks.push(callback);
        }
        offPrev(callback: Function) {
            remoteCallback__1(this.onPrevCallbacks, callback);
        }
        next() {
            callCallbacks__1(this.onNextCallbacks);
        }
        onNext(callback: Function) {
            this.onNextCallbacks.push(callback);
        }
        offNext(callback: Function) {
            remoteCallback__1(this.onNextCallbacks, callback);
        }
        waiting() {
            callCallbacks__1(this.onWaitingCallbacks);
        }
        onWaiting(callback: Function) {
            this.onWaitingCallbacks.push(callback);
        }
        offWaiting(callback: Function) {
            remoteCallback__1(this.onWaitingCallbacks, callback);
        }
        seeking() {
            callCallbacks__1(this.onSeekingCallbacks);
        }
        onSeeking(callback: Function) {
            this.onSeekingCallbacks.push(callback);
        }
        offSeeking(callback: Function) {
            remoteCallback__1(this.onSeekingCallbacks, callback);
        }
        seeked() {
            callCallbacks__1(this.onSeekedCallbacks);
        }
        onSeeked(callback: Function) {
            this.onSeekedCallbacks.push(callback);
        }
        offSeeked(callback: Function) {
            remoteCallback__1(this.onSeekedCallbacks, callback);
        }
    }
    const audioPlayerCallback = new AudioPlayerCallback__1();
    let id__1: number = 0;
    class AVSession {
        session: avSession.AVSession | null = null;
        metadata: avSession.AVMetadata = {
            assetId: '',
            skipIntervals: avSession.SkipIntervals.SECONDS_10
        };
        playbackState: avSession.AVPlaybackState = {
            state: avSession.PlaybackState.PLAYBACK_STATE_INITIAL,
            position: {
                elapsedTime: 0,
                updateTime: new Date().getTime()
            },
            bufferedTime: 1000,
            isFavorite: false
        };
        createSessionPromise: Promise<avSession.AVSession> | null = null;
        constructor() { }
        async init() {
            if (this.session)
                return this.session;
            this.metadata.assetId = `${id__1++}`;
            this.createSessionPromise = avSession.createAVSession(UTSHarmony.getUIAbilityContext()!, `backgroundAudioPlayer_${id__1}`, 'audio');
            this.session = await this.createSessionPromise;
            this.createSessionPromise = null;
            this.setAVMetadata();
            this.setAVPlaybackState();
            return this.session!;
        }
        async setAVMetadata() {
            if (!this.session) {
                await this.createSessionPromise;
            }
            this.session?.setAVMetadata(this.metadata);
        }
        async setAVPlaybackState() {
            if (!this.session) {
                await this.createSessionPromise;
            }
            this.session?.setAVPlaybackState(this.playbackState);
        }
        async destroy() {
            if (this.session) {
                this.session.off('play');
                this.session.off('pause');
                this.session.off('stop');
                this.session.off('playNext');
                this.session.off('playPrevious');
                this.session.off('seek');
                return this.session.deactivate();
            }
            this.session = null;
        }
    }
    const startBackgroundTask = () => {
        const abilityInfo = UTSHarmony.getUIAbilityContext()!.abilityInfo as TempAbilityInfo;
        const wantAgentInfo: wantAgent.WantAgentInfo = {
            wants: [
                {
                    bundleName: abilityInfo.bundleName,
                    abilityName: abilityInfo.name
                }
            ],
            operationType: wantAgent.OperationType.START_ABILITY,
            requestCode: 0,
            wantAgentFlags: [
                wantAgent.WantAgentFlags.UPDATE_PRESENT_FLAG
            ]
        };
        return wantAgent.getWantAgent(wantAgentInfo).then((wantAgentObj) => {
            return backgroundTaskManager.startBackgroundRunning(UTSHarmony.getUIAbilityContext()!, backgroundTaskManager.BackgroundMode.AUDIO_PLAYBACK, wantAgentObj);
        }).catch((err: BusinessError__6) => { });
    };
    const stopBackgroundTask = async () => {
        return backgroundTaskManager.stopBackgroundRunning(UTSHarmony.getUIAbilityContext()!).then(() => {
            console.debug('[getBackgroundAudioManager]  stop operation succeeded');
        }).catch((err: BusinessError__6) => { });
    };
    const START_BACKGROUND = async () => {
        await startBackgroundTask();
    };
    const STOP_BACKGROUND = async () => {
        await stopBackgroundTask();
    };
    const LOG__1 = (msg: string) => console.log(`[getBackgroundAudioManager]: ${msg}`);
    class STATE_TYPE__1 {
        static IDLE: string = 'idle';
        static PLAYING: string = 'playing';
        static PAUSED: string = 'paused';
        static STOPPED: string = 'stopped';
        static ERROR: string = 'error';
    }
    class BGAManagerImpl implements BackgroundAudioManager {
        __v_skip: boolean = true;
        static audioPlayer?: media__1.AudioPlayer;
        static avSession?: AVSession;
        private _src: string = '';
        private _startTime: number = 0;
        private _buffered: number = 0;
        private _title: string = '';
        private _epname: string = '';
        private _singer: string = '';
        private _coverImgUrl: string = '';
        private _webUrl: string = '';
        private _protocol: string = '';
        private _playbackRate: number = 1;
        private isPlaying: boolean = false;
        private avSessionIsActive: boolean = false;
        readonly obeyMuteSwitch: boolean = false;
        private _onDataLoad: Function = () => { };
        private _onPlay: Function = () => { };
        private _onPause: Function = () => { };
        private _onEnded: Function = () => { };
        private _onTimeUpdate: (positionMS: number) => void = (positionMS: number) => { };
        private _onError: Function = () => { };
        private _onBufferingUpdate: Function = () => { };
        private avSessionDestroyPromise: Promise<void> | null = null;
        constructor() {
            this.init();
            this.createAVSession();
        }
        private async createAVSession() {
            const _audioPlayer = BGAManagerImpl.audioPlayer;
            BGAManagerImpl.avSession = new AVSession();
            const _avSession = BGAManagerImpl.avSession;
            this._onDataLoad = async () => {
                _avSession.metadata.duration = _audioPlayer!.duration;
                _avSession.setAVMetadata();
            };
            this._onPlay = async () => {
                _avSession.playbackState.state = avSession.PlaybackState.PLAYBACK_STATE_PLAY;
                _avSession.setAVPlaybackState();
            };
            this._onPause = () => {
                _avSession.playbackState.state = avSession.PlaybackState.PLAYBACK_STATE_PAUSE;
                _avSession.setAVPlaybackState();
            };
            this._onEnded = () => {
                _avSession.playbackState.state = avSession.PlaybackState.PLAYBACK_STATE_COMPLETED;
                _avSession.setAVPlaybackState();
            };
            this._onTimeUpdate = (positionMS: number) => {
                _avSession.playbackState.position = {
                    elapsedTime: positionMS,
                    updateTime: new Date().getTime()
                } as avSession.PlaybackPosition;
                _avSession?.setAVPlaybackState();
            };
            this._onError = () => {
                _avSession.playbackState.state = avSession.PlaybackState.PLAYBACK_STATE_ERROR;
                _avSession.setAVPlaybackState();
            };
            this._onBufferingUpdate = () => {
                _avSession.playbackState.state = avSession.PlaybackState.PLAYBACK_STATE_BUFFERING;
                _avSession.setAVPlaybackState();
            };
        }
        private async avSessionInit() {
            const _avSession = BGAManagerImpl.avSession;
            if (!_avSession)
                return;
            if (_avSession.session == null) {
                await _avSession.init();
            }
            if (this.avSessionDestroyPromise != null) {
                await this.avSessionDestroyPromise;
            }
            if (this.avSessionIsActive)
                return;
            this.avSessionDestroyPromise = null;
            _avSession.session?.on('play', () => this.play());
            _avSession.session?.on('pause', () => this.pause());
            _avSession.session?.on('stop', () => this.stop());
            _avSession.session?.on('playNext', () => audioPlayerCallback.next());
            _avSession.session?.on('playPrevious', () => audioPlayerCallback.prev());
            _avSession.session?.on('seek', (position) => {
                this.seek(position / 1000);
            });
            await _avSession.session?.activate();
            this.avSessionIsActive = true;
            return _avSession.session;
        }
        init() {
            BGAManagerImpl.audioPlayer = media__1.createAudioPlayer();
            const _audioPlayer = BGAManagerImpl.audioPlayer;
            _audioPlayer.on('dataLoad', () => {
                this._onDataLoad();
                audioPlayerCallback.canPlay();
            });
            _audioPlayer.on('play', () => {
                this._onPlay();
                audioPlayerCallback.play();
            });
            _audioPlayer.on('pause', () => {
                this._onPause();
                audioPlayerCallback.pause();
            });
            _audioPlayer.on('finish', () => {
                this._onEnded();
                STOP_BACKGROUND();
                audioPlayerCallback.ended();
            });
            _audioPlayer.on('timeUpdate', (res) => {
                this._onTimeUpdate(res);
                audioPlayerCallback.timeUpdate(res / 1000);
            });
            _audioPlayer.on('error', (err) => {
                this._onError();
                audioPlayerCallback.error(new AudioPlayerError__1(err.message, err.code));
            });
            _audioPlayer.on('bufferingUpdate', (infoType, value) => {
                if (infoType === media__1.BufferingInfoType.BUFFERING_PERCENT && value !== 0 && _audioPlayer) {
                    this._onBufferingUpdate();
                    this._buffered = value;
                    if ((_audioPlayer.currentTime / 1000) >= (_audioPlayer.duration * value / 100000)) {
                        audioPlayerCallback.waiting();
                    }
                }
            });
            _audioPlayer.on('audioInterrupt', (InterruptEvent) => {
                if (_audioPlayer && InterruptEvent.hintType === audio__1.InterruptHint.INTERRUPT_HINT_PAUSE) {
                    _audioPlayer.pause();
                }
                if (_audioPlayer && InterruptEvent.hintType === audio__1.InterruptHint.INTERRUPT_HINT_RESUME) {
                    _audioPlayer.play();
                }
            });
        }
        get duration() {
            if (!BGAManagerImpl.audioPlayer) {
                return 0;
            }
            return BGAManagerImpl.audioPlayer.duration / 1000;
        }
        get currentTime() {
            if (!BGAManagerImpl.audioPlayer) {
                return 0;
            }
            return BGAManagerImpl.audioPlayer.currentTime / 1000;
        }
        get paused() {
            if (!BGAManagerImpl.audioPlayer) {
                return false;
            }
            return BGAManagerImpl.audioPlayer.state === STATE_TYPE__1.PAUSED;
        }
        get src() {
            if (!BGAManagerImpl.audioPlayer) {
                return '';
            }
            return BGAManagerImpl.audioPlayer.src;
        }
        set src(value) {
            if (typeof value !== 'string') {
                audioPlayerCallback.error(new AudioPlayerError__1(`set src: ${value} is not string`, 10004));
                return;
            }
            if (!BGAManagerImpl.audioPlayer) {
                audioPlayerCallback.error(new AudioPlayerError__1(`player is not exist`, 10001));
                return;
            }
            value = getRealPath__3(value);
            if (value.startsWith('/')) {
                value = `file://${value}`;
            }
            if (!value || !(value.startsWith('http:') || value.startsWith('https:') || isFileUri__2(value) || isSandboxPath__1(value))) {
                LOG__1(`set src: ${value} is invalid`);
                return;
            }
            let path: string = '';
            if (value.startsWith('http:') || value.startsWith('https:')) {
                path = value;
            }
            else if (isFileUri__2(value) || isSandboxPath__1(value)) {
                try {
                    const fd = getFdFromUriOrSandBoxPath__1(value);
                    path = `fd://${fd}`;
                }
                catch (err) {
                    audioPlayerCallback.error(new AudioPlayerError__1((err as BusinessError__6).message, (err as BusinessError__6).code));
                }
            }
            if (BGAManagerImpl.audioPlayer.src) {
                BGAManagerImpl.audioPlayer.reset();
            }
            BGAManagerImpl.audioPlayer.src = path;
            this._src = value;
            if (this._startTime) {
                this.seek(this._startTime);
            }
            if (BGAManagerImpl.avSession) {
                if (this.title.length === 0) {
                    BGAManagerImpl.avSession.metadata.title = new uri__2.URI(value).getLastSegment();
                }
                BGAManagerImpl.avSession.metadata.description = value;
            }
            this.play();
        }
        get startTime() {
            return this._startTime;
        }
        set startTime(time: number) {
            this._startTime = time;
        }
        get title() {
            return this._title;
        }
        set title(titleName: string) {
            this._title = titleName;
            BGAManagerImpl.avSession!.metadata.title = titleName;
        }
        get buffered() {
            if (!BGAManagerImpl.audioPlayer)
                return 0;
            media__1.PlaybackInfoKey.BUFFER_DURATION;
            return BGAManagerImpl.audioPlayer.duration * this._buffered / 100000;
        }
        get epname() {
            return this._epname;
        }
        set epname(epName: string) {
            this._epname = epName;
            BGAManagerImpl.avSession!.metadata.album = epName;
        }
        get singer() {
            return this._singer;
        }
        set singer(singerName: string) {
            this._singer = singerName;
            BGAManagerImpl.avSession!.metadata.artist = singerName;
        }
        get coverImgUrl() {
            return this._coverImgUrl;
        }
        set coverImgUrl(url: string) {
            this._coverImgUrl = url;
            BGAManagerImpl.avSession!.metadata.mediaImage = url;
        }
        get webUrl() {
            return this._webUrl;
        }
        set webUrl(url: string) {
            this._webUrl = url;
        }
        get protocol() {
            return this._protocol;
        }
        set protocol(protocolType: string) {
            this._protocol = protocolType;
        }
        set playbackRate(rate: number) {
            audioPlayerCallback.error(new AudioPlayerError__1('HarmonyOS Audio setting playbackRate is not supported.', -1));
        }
        get playbackRate() {
            return this._playbackRate;
        }
        async play() {
            if (!BGAManagerImpl.audioPlayer) {
                return;
            }
            const state = BGAManagerImpl.audioPlayer.state;
            if (this.isPlaying || ![
                STATE_TYPE__1.PAUSED,
                STATE_TYPE__1.STOPPED,
                STATE_TYPE__1.IDLE
            ].includes(state)) {
                return;
            }
            this.isPlaying = true;
            if (this._src && BGAManagerImpl.audioPlayer.src === '') {
                this.src = this._src;
            }
            await this.avSessionInit();
            BGAManagerImpl.audioPlayer.play();
            START_BACKGROUND();
        }
        pause() {
            if (!BGAManagerImpl.audioPlayer) {
                return;
            }
            this.isPlaying = false;
            const state = BGAManagerImpl.audioPlayer.state;
            if (STATE_TYPE__1.PLAYING !== state) {
                return;
            }
            BGAManagerImpl.audioPlayer.pause();
        }
        stop() {
            if (!BGAManagerImpl.audioPlayer) {
                return;
            }
            if (![
                STATE_TYPE__1.PAUSED,
                STATE_TYPE__1.PLAYING
            ].includes(BGAManagerImpl.audioPlayer.state)) {
                return;
            }
            this.isPlaying = false;
            BGAManagerImpl.audioPlayer.seek(0);
            BGAManagerImpl.audioPlayer.stop();
            STOP_BACKGROUND();
            audioPlayerCallback.stop();
            BGAManagerImpl.audioPlayer.reset();
            BGAManagerImpl.audioPlayer.src = this._src;
            if (BGAManagerImpl.avSession) {
                BGAManagerImpl.avSession.playbackState.state = avSession.PlaybackState.PLAYBACK_STATE_STOP;
                BGAManagerImpl.avSession.setAVPlaybackState();
                this.avSessionDestroyPromise = BGAManagerImpl.avSession.destroy().then(() => {
                    this.avSessionIsActive = false;
                });
            }
        }
        seek(position: number) {
            if (!BGAManagerImpl.audioPlayer) {
                return;
            }
            const state = BGAManagerImpl.audioPlayer.state;
            if (![
                STATE_TYPE__1.PAUSED,
                STATE_TYPE__1.PLAYING,
                STATE_TYPE__1.IDLE
            ].includes(state)) {
                return;
            }
            audioPlayerCallback.seeking();
            const positionMS = position * 1000;
            BGAManagerImpl.audioPlayer.seek(positionMS);
            audioPlayerCallback.seeked();
        }
        onCanplay(callback: (result: Object) => void): void {
            audioPlayerCallback.onCanplay(callback);
        }
        onPlay(callback: (result: Object) => void): void {
            audioPlayerCallback.onPlay(callback);
        }
        onPause(callback: (result: Object) => void): void {
            audioPlayerCallback.onPause(callback);
        }
        onStop(callback: (result: Object) => void): void {
            audioPlayerCallback.onStop(callback);
        }
        onEnded(callback: (result: Object) => void): void {
            audioPlayerCallback.onEnded(callback);
        }
        onTimeUpdate(callback: (result: Object) => void): void {
            audioPlayerCallback.onTimeUpdate(callback);
        }
        onError(callback: (result: ICreateBackgroundAudioFail) => void): void {
            audioPlayerCallback.onError(callback);
        }
        onWaiting(callback: (result: Object) => void): void {
            audioPlayerCallback.onWaiting(callback);
        }
        offCanplay(callback: (result: Object) => void): void {
            audioPlayerCallback.offCanplay(callback);
        }
        offPlay(callback: (result: Object) => void): void {
            audioPlayerCallback.offPlay(callback);
        }
        offPause(callback: (result: Object) => void): void {
            audioPlayerCallback.offPause(callback);
        }
        offStop(callback: (result: Object) => void): void {
            audioPlayerCallback.offStop(callback);
        }
        offEnded(callback: (result: Object) => void): void {
            audioPlayerCallback.offEnded(callback);
        }
        offTimeUpdate(callback: (result: Object) => void): void {
            audioPlayerCallback.offTimeUpdate(callback);
        }
        offError(callback: (result: ICreateBackgroundAudioFail) => void): void {
            audioPlayerCallback.offError(callback);
        }
        offWaiting(callback: (result: Object) => void): void {
            audioPlayerCallback.offWaiting(callback);
        }
        onPrev(callback: (result: Object) => void): void {
            audioPlayerCallback.onPrev(callback);
        }
        onNext(callback: (result: Object) => void): void {
            audioPlayerCallback.onNext(callback);
        }
        onSeeking(callback: (result: Object) => void): void {
            audioPlayerCallback.onSeeking(callback);
        }
        onSeeked(callback: (result: Object) => void): void {
            audioPlayerCallback.onSeeked(callback);
        }
    }
    let backgroundAudioManager: BackgroundAudioManager | null = null;
    const getBackgroundAudioManager: GetBackgroundAudioManager = defineSyncApi<BackgroundAudioManager>(API_GET_BACKGROUND_AUDIO_MANAGER, () => {
        if (!backgroundAudioManager)
            backgroundAudioManager = new BGAManagerImpl();
        return backgroundAudioManager;
    }) as GetBackgroundAudioManager;
    const API_GET_DEVICE_INFO = 'getDeviceInfo';
    const parseDeviceType = (deviceType: string): 'phone' | 'pad' | 'tv' | 'watch' | 'pc' | 'unknown' | 'car' | 'vr' | 'appliance' => {
        switch (deviceType) {
            case 'phone':
                return 'phone';
            case 'wearable':
                return 'watch';
            case 'tablet':
                return 'pad';
            case '2in1':
                return 'pc';
            case 'tv':
                return 'tv';
            case 'car':
                return 'car';
            case 'smartVision':
                return 'vr';
            default:
                return 'unknown';
        }
    };
    const getDeviceInfo: GetDeviceInfo = defineSyncApi<GetDeviceInfoResult>(API_GET_DEVICE_INFO, (): GetDeviceInfoResult => {
        return {
            deviceBrand: deviceInfo__1.brand.toLowerCase(),
            deviceId: getDeviceId(),
            deviceModel: deviceInfo__1.productModel,
            deviceOrientation: 'portrait',
            devicePixelRatio: vp2px(1),
            deviceType: parseDeviceType(deviceInfo__1.deviceType),
            osLanguage: I18n__1.System.getSystemLanguage(),
            osTheme: UTSHarmony.getOsTheme() as string,
            osVersion: deviceInfo__1.majorVersion + '.' + deviceInfo__1.seniorVersion + '.' + deviceInfo__1.featureVersion + '.' + deviceInfo__1.buildVersion,
            osName: 'harmonyos',
            platform: 'harmonyos',
            romName: deviceInfo__1.distributionOSName || 'HarmonyOS NEXT',
            romVersion: deviceInfo__1.distributionOSVersion,
            system: deviceInfo__1.osFullName,
            osHarmonySDKAPIVersion: deviceInfo__1.sdkApiVersion,
            osHarmonyDisplayVersion: deviceInfo__1.displayVersion
        } as GetDeviceInfoResult;
    }) as GetDeviceInfo;
    const API_GET_NETWORK_TYPE = 'getNetworkType';
    const NetworkStatusChangeEventHub = new EventHub__1();
    const PERMISSIONS__1 = [
        'ohos.permission.GET_NETWORK_INFO'
    ];
    enum NetworkinfoType {
        UNKNOW = 0,
        NONE = 1,
        ETHERNET = 2,
        WIFI = 3,
        "2G" = 4,
        "3G" = 5,
        "4G" = 6,
        "5G" = 7
    }
    const signalType = (resultObj: radio.NetworkType) => {
        switch (resultObj) {
            case radio.NetworkType.NETWORK_TYPE_GSM:
            case radio.NetworkType.NETWORK_TYPE_CDMA:
                return NetworkinfoType['2G'];
            case radio.NetworkType.NETWORK_TYPE_WCDMA:
            case radio.NetworkType.NETWORK_TYPE_TDSCDMA:
                return NetworkinfoType['3G'];
            case radio.NetworkType.NETWORK_TYPE_LTE:
                return NetworkinfoType['4G'];
            case radio.NetworkType.NETWORK_TYPE_NR:
                return NetworkinfoType['5G'];
            case radio.NetworkType.NETWORK_TYPE_UNKNOWN:
                return NetworkinfoType.UNKNOW;
            default:
                return NetworkinfoType.NONE;
        }
    };
    const networkGetType = () => {
        return new Promise<number>((resolve, reject) => {
            UTSHarmony.requestSystemPermission(PERMISSIONS__1, (allRight: boolean) => {
                if (allRight) {
                    try {
                        radio.getPrimarySlotId().then((slotId: number) => radio.getSignalInformationSync(slotId)).then((signalInformation: Array<radio.SignalInformation>) => {
                            const data = signalInformation[0];
                            if (data && data.signalType) {
                                resolve(signalType(data.signalType));
                            }
                            else {
                                resolve(NetworkinfoType.NONE);
                            }
                        });
                    }
                    catch (error) {
                        reject(error as BusinessError__7);
                    }
                }
                else {
                    reject('permission denied');
                }
            }, () => reject('permission denied'));
        });
    };
    class GlobalContext {
        netList: connection.NetHandle[] = [];
        netHandle: connection.NetHandle | null = null;
        private constructor() { }
        private static instance: GlobalContext;
        public static getContext(): GlobalContext {
            if (!GlobalContext.instance) {
                GlobalContext.instance = new GlobalContext();
            }
            return GlobalContext.instance;
        }
    }
    const getCurrentType = () => {
        return new Promise<number>((resolve, reject) => {
            UTSHarmony.requestSystemPermission(PERMISSIONS__1, (allRight: boolean) => {
                if (allRight) {
                    try {
                        connection.getDefaultNet().then((data: connection.NetHandle) => {
                            if (data) {
                                GlobalContext.getContext().netHandle = data;
                                connection.getNetCapabilities(GlobalContext.getContext().netHandle!).then((data: connection.NetCapabilities) => {
                                    const bearerTypes: Set<number> = new Set(data.bearerTypes);
                                    const bearerTypesNum = Array.from(bearerTypes.values());
                                    for (const item of bearerTypesNum) {
                                        if (item == connection.NetBearType.BEARER_CELLULAR) {
                                            networkGetType().then(resolve).catch(reject);
                                        }
                                        else if (item == connection.NetBearType.BEARER_WIFI) {
                                            resolve(NetworkinfoType.WIFI);
                                        }
                                        else if (item == connection.NetBearType.BEARER_ETHERNET) {
                                            resolve(NetworkinfoType.ETHERNET);
                                        }
                                        else {
                                            resolve(NetworkinfoType.UNKNOW);
                                        }
                                    }
                                }).catch((err: BusinessError__7) => {
                                    reject(err);
                                });
                            }
                        });
                    }
                    catch (error) {
                        reject(error);
                    }
                }
                else {
                    reject('permission denied');
                }
            }, () => reject('permission denied'));
        });
    };
    class Network {
        static netConnection: connection.NetConnection | null = null;
        constructor() {
            Network.netConnection = connection.createNetConnection();
        }
        static ohoSubscribe() {
            if (!Network.netConnection) {
                Network.netConnection = connection.createNetConnection();
            }
            UTSHarmony.requestSystemPermission(PERMISSIONS__1, (allRight: boolean) => {
                if (allRight && Network.netConnection) {
                    Network.netConnection.register((err: BusinessError__7) => { });
                    Network.netConnection.on('netCapabilitiesChange', (capability: connection.NetCapabilityInfo) => {
                        const NetBearType = capability?.netCap?.bearerTypes[0];
                        let networkType = '';
                        switch (NetBearType) {
                            case connection.NetBearType.BEARER_CELLULAR:
                                getCurrentType().then((type: number) => {
                                    invokeOnNetworkStatusChange(NetworkinfoType[type]);
                                }).catch(() => {
                                    invokeOnNetworkStatusChange(NetworkinfoType[1]);
                                });
                                return;
                            case connection.NetBearType.BEARER_WIFI:
                                networkType = NetworkinfoType[3];
                                break;
                            case connection.NetBearType.BEARER_ETHERNET:
                                networkType = NetworkinfoType[2];
                                break;
                            default:
                                networkType = NetworkinfoType[1];
                        }
                        invokeOnNetworkStatusChange(networkType);
                    });
                    Network.netConnection.on('netLost', (netLost: connection.NetHandle) => {
                        invokeOnNetworkStatusChange(NetworkinfoType[1]);
                    });
                }
            });
        }
    }
    new Network();
    onNativePageReady().then(() => {
        Network.ohoSubscribe();
    });
    const getNetworkType: GetNetworkType = defineAsyncApi<GetNetworkTypeOptions, GetNetworkTypeSuccess>(API_GET_NETWORK_TYPE, (options: GetNetworkTypeOptions, res: ApiExecutor<GetNetworkTypeSuccess>) => {
        getCurrentType().then((type: number) => {
            res.resolve({
                networkType: NetworkinfoType[type].toLocaleLowerCase()
            } as GetNetworkTypeSuccess);
        }).catch((err: BusinessError__7) => {
            if (err.code === 2100001) {
                res.resolve({
                    networkType: NetworkinfoType[1].toLocaleLowerCase()
                } as GetNetworkTypeSuccess);
            }
            else {
                res.reject(err.message);
            }
        });
    }) as GetNetworkType;
    const invokeOnNetworkStatusChange = (networkType: string) => {
        NetworkStatusChangeEventHub.emit('networkStatusChange', {
            isConnected: networkType !== NetworkinfoType[1],
            networkType: networkType.toLocaleLowerCase()
        } as OnNetworkStatusChangeCallbackResult);
    };
    const onNetworkStatusChange: OnNetworkStatusChange = defineSyncApi<number>('onNetworkStatusChange', (callback: Function): number => {
        return NetworkStatusChangeEventHub.on('networkStatusChange', callback);
    }) as OnNetworkStatusChange;
    const offNetworkStatusChange: OffNetworkStatusChange = defineSyncApi<void>('offNetworkStatusChange', (callback: number | Function | null): void => {
        return NetworkStatusChangeEventHub.off('networkStatusChange', callback);
    }) as OffNetworkStatusChange;
    const API_GET_PROVIDER = 'getProvider';
    const API_GET_PROVIDER_SYNC = 'getProviderSync';
    const SupportedProviderServiceList = [
        'oauth',
        'share',
        'payment',
        'push',
        'location'
    ];
    const _getProviderSync = (options: GetProviderOptions) => {
        if (!SupportedProviderServiceList.includes(options.service)) {
            return 'Parameter service invalid.';
        }
        const providers = getUniProviders(options.service);
        const providerIds = providers.map((provider): string => {
            return provider.id;
        });
        const result: GetProviderSuccess = {
            service: options.service,
            provider: providerIds,
            providers
        };
        return result;
    };
    const getProvider: GetProvider = defineAsyncApi<GetProviderOptions, GetProviderSuccess>(API_GET_PROVIDER, (options: GetProviderOptions, exec: ApiExecutor<GetProviderSuccess>): void => {
        const res = _getProviderSync(options);
        if (typeof res === 'string')
            exec.reject(res);
        else
            exec.resolve(res);
    }) as GetProvider;
    const getProviderSync: GetProviderSync = defineSyncApi<GetProviderSyncSuccess>(API_GET_PROVIDER_SYNC, (options: GetProviderSyncOptions): GetProviderSyncSuccess => {
        const res = _getProviderSync(options as GetProviderOptions);
        if (typeof res === 'string')
            throw new Error(res);
        return {
            service: res.service,
            providerIds: res.provider,
            providerObjects: res.providers
        } as GetProviderSyncSuccess;
    }) as GetProviderSync;
    const API_GET_SYSTEM_INFO = 'getSystemInfo';
    const API_GET_SYSTEM_INFO_SYNC = 'getSystemInfoSync';
    const API_GET_WINDOW_INFO = 'getWindowInfo';
    const parseDeviceType__1 = (deviceType: string): 'phone' | 'pad' | 'tv' | 'watch' | 'pc' | 'unknown' | 'car' | 'vr' | 'appliance' => {
        switch (deviceType) {
            case 'phone':
                return 'phone';
            case 'wearable':
                return 'watch';
            case 'tablet':
                return 'pad';
            case '2in1':
                return 'pc';
            case 'tv':
                return 'tv';
            case 'car':
                return 'car';
            case 'smartVision':
                return 'vr';
            default:
                return 'unknown';
        }
    };
    const getWindowInfo: GetWindowInfo = defineSyncApi<GetWindowInfoResult>(API_GET_WINDOW_INFO, (): GetWindowInfoResult => {
        return internalGetWindowInfo() as GetWindowInfoResult;
    }) as GetWindowInfo;
    const internalGetSystemInfo = (): GetSystemInfoResult => {
        const appVersion = UTSHarmony.getAppVersion() as ISystemInfoAppVersion;
        const appLanguage = I18n__2.System.getAppPreferredLanguage();
        const uniCompilerVersion: string = UTSHarmony.getUniCompilerVersion() as string;
        const uniCompilerVersionCode: number = parseFloat(uniCompilerVersion);
        const uniRuntimeVersion: string = UTSHarmony.getUniRuntimeVersion();
        const windowInfo = internalGetWindowInfo() as GetWindowInfoResult;
        const pixelRatio = windowInfo.pixelRatio;
        const safeArea = windowInfo.safeArea;
        const safeAreaInsets = windowInfo.safeAreaInsets;
        const screenHeight = windowInfo.screenHeight;
        const screenWidth = windowInfo.screenWidth;
        const statusBarHeight = windowInfo.statusBarHeight;
        const windowBottom = windowInfo.windowBottom;
        const windowHeight = windowInfo.windowHeight;
        const windowTop = windowInfo.windowTop;
        const windowWidth = windowInfo.windowWidth;
        return {
            appId: UTSHarmony.getAppId() as string,
            appLanguage,
            appName: UTSHarmony.getAppName() as string,
            appTheme: UTSHarmony.getAppTheme() as string,
            appVersion: appVersion.name,
            appVersionCode: appVersion.code,
            appWgtVersion: appVersion.name,
            uniCompilerVersion: uniCompilerVersion,
            uniCompilerVersionCode: uniCompilerVersionCode,
            uniRuntimeVersion: uniRuntimeVersion,
            uniRuntimeVersionCode: parseFloat(uniRuntimeVersion),
            uniPlatform: 'app',
            deviceBrand: deviceInfo__2.brand.toLowerCase(),
            deviceId: getDeviceId__1(),
            deviceModel: deviceInfo__2.productModel,
            deviceOrientation: 'portrait',
            devicePixelRatio: vp2px(1),
            deviceType: parseDeviceType__1(deviceInfo__2.deviceType),
            osLanguage: I18n__2.System.getSystemLanguage(),
            osTheme: UTSHarmony.getOsTheme() as string,
            osVersion: deviceInfo__2.majorVersion + '.' + deviceInfo__2.seniorVersion + '.' + deviceInfo__2.featureVersion + '.' + deviceInfo__2.buildVersion,
            osName: 'harmonyos',
            romName: deviceInfo__2.distributionOSName || 'HarmonyOS NEXT',
            romVersion: deviceInfo__2.distributionOSVersion,
            system: deviceInfo__2.osFullName,
            osHarmonySDKAPIVersion: deviceInfo__2.sdkApiVersion,
            osHarmonyDisplayVersion: deviceInfo__2.displayVersion,
            pixelRatio,
            safeArea,
            safeAreaInsets,
            screenHeight,
            screenWidth,
            statusBarHeight,
            windowBottom,
            windowHeight,
            windowTop,
            windowWidth,
            ua: UTSHarmony.getUserAgent(),
            language: appLanguage,
            brand: deviceInfo__2.brand,
            platform: 'harmonyos',
            uniCompileVersion: uniCompilerVersion,
            uniCompileVersionCode: uniCompilerVersionCode
        } as GetSystemInfoResult;
    };
    const getSystemInfoSync: GetSystemInfoSync = defineSyncApi<GetSystemInfoResult>(API_GET_SYSTEM_INFO_SYNC, (): GetSystemInfoResult => {
        return internalGetSystemInfo();
    }) as GetSystemInfoSync;
    const getSystemInfo: GetSystemInfo = defineAsyncApi<GetSystemInfoOptions, GetSystemInfoResult>(API_GET_SYSTEM_INFO, (options: GetSystemInfoOptions, exec: ApiExecutor<GetSystemInfoResult>) => {
        try {
            exec.resolve(internalGetSystemInfo());
        }
        catch (error) {
            exec.reject((error as Error).message);
        }
    }) as GetSystemInfo;
    const getSystemSetting: GetSystemSetting = defineSyncApi<GetSystemSettingResult>('getSystemSetting', (): GetSystemSettingResult => {
        const defaultDisplay = display.getDefaultDisplaySync();
        const res: GetSystemSettingResult = {
            bluetoothEnabled: false,
            bluetoothError: null,
            locationEnabled: false,
            wifiEnabled: false,
            wifiError: null,
            deviceOrientation: (defaultDisplay.orientation === display.Orientation.PORTRAIT || defaultDisplay.orientation === display.Orientation.PORTRAIT_INVERTED) ? 'portrait' : 'landscape'
        };
        try {
            if (access.getState() === access.BluetoothState.STATE_ON)
                res.bluetoothEnabled = true;
        }
        catch (err) {
            res.bluetoothError = (err as BusinessError__8).message;
        }
        try {
            res.locationEnabled = geoLocationManager.isLocationEnabled();
        }
        catch (err) { }
        try {
            res.wifiEnabled = wifiManager.isWifiActive();
        }
        catch (err) {
            res.wifiError = (err as BusinessError__8).message;
        }
        return res;
    }) as GetSystemSetting;
    const API_HIDE_KEYBOARD = 'hideKeyboard';
    const hideKeyboard: HideKeyboard = defineAsyncApi<HideKeyboardOptions, HideKeyboardSuccess>(API_HIDE_KEYBOARD, (options: HideKeyboardOptions, exec: ApiExecutor<HideKeyboardSuccess>) => {
        inputMethod.getController().hideTextInput().then(() => {
            exec.resolve();
        }, (err: Error) => {
            exec.reject(err.message);
        });
    }) as HideKeyboard;
    const LocationUniErrorSubject = 'uni-location';
    const LocationUniErrors: Map<LocationErrorCode, string> = new Map([
        [
            1505003,
            'maybe not turn on the system location permission.'
        ],
        [
            1505004,
            'maybe not obtain GPS Permission.'
        ],
        [
            1505600,
            'location fail: timeout'
        ],
        [
            1505601,
            'system location support wgs84 only.'
        ],
        [
            1505602,
            'location fail: request error'
        ],
        [
            1505603,
            'The system failed to retrieve geocode for the location.'
        ],
        [
            1505604,
            'Failed to get provider.'
        ],
        [
            1505700,
            'system location not support geocode.'
        ],
        [
            1505701,
            'Provider is not find,Please ensure that the device location function is turned on'
        ],
        [
            1505800,
            'Unauthorized access to high-accuracy location services.'
        ],
        [
            1505605,
            'The Tencent api key is misconfigured.'
        ],
        [
            1505607,
            'GCJ-02 support only.'
        ],
        [
            1505608,
            "Only one provider can have continuous location updates enabled at a time."
        ],
        [
            1505702,
            'Missing background location configuration in iOS plist file：UIBackgroundModes->location '
        ]
    ]);
    class GetLocationFailImpl extends UniError implements IGetLocationFail {
        errCode: LocationErrorCode;
        constructor(errCode: LocationErrorCode) {
            super();
            this.errSubject = LocationUniErrorSubject;
            this.errCode = errCode;
            this.errMsg = LocationUniErrors.get(errCode) ?? "";
        }
    }
    const API_GET_LOCATION = 'getLocation';
    const API_ON_LOCATION_CHANGE = 'onLocationChange';
    const API_OFF_LOCATION_CHANGE = 'offLocationChange';
    const API_ON_LOCATION_CHANGE_ERROR = 'onLocationChangeError';
    const API_OFF_LOCATION_CHANGE_ERROR = 'offLocationChangeError';
    const API_START_LOCATION_UPDATE_BACKGROUND = 'startLocationUpdateBackground';
    const API_STOP_LOCATION_UPDATE = 'stopLocationUpdate';
    const API_START_LOCATION_UPDATE = 'startLocationUpdate';
    const coordTypes: StartLocationUpdateOptionsType[] = [
        'wgs84',
        'gcj02'
    ];
    const StartLocationUpdateApiProtocol = new Map<string, ProtocolOptions>([
        [
            'type',
            {
                type: 'string'
            }
        ]
    ]);
    const StartLocationUpdateApiOptions: ApiOptions<StartLocationUpdateOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'type',
                (value: StartLocationUpdateOptionsType, params: StartLocationUpdateOptions) => {
                    value = (value || '').toLowerCase() as StartLocationUpdateOptionsType;
                    if (coordTypes.indexOf(value) === -1) {
                        params.type = coordTypes[1];
                    }
                    else {
                        params.type = value;
                    }
                }
            ]
        ])
    };
    const emitterStore__1 = new Map<string, ILocationEventEmitter<Object>>();
    const getEmitter__1 = <T extends Object>(): ILocationEventEmitter<T> => {
        const mp = getCurrentMP__1();
        const id = mp.appId as string;
        if (emitterStore__1.has(id)) {
            return emitterStore__1.get(id) as ILocationEventEmitter<T>;
        }
        const emitter = new Emitter__1() as ILocationEventEmitter<Object>;
        emitterStore__1.set(id, emitter);
        mp.on('beforeClose', () => {
            emitterStore__1.delete(id);
        });
        return emitter as ILocationEventEmitter<T>;
    };
    const OnLocationChangeCallbacks: OnLocationChangeCallback[] = [];
    const OnLocationChangeErrorCallbacks: OnLocationChangeErrorCallback[] = [];
    const removeCallback = (name: string, callbacks: (OnLocationChangeErrorCallback | OnLocationChangeCallback)[], callback: number | OnLocationChangeCallback | OnLocationChangeErrorCallback | null = null) => {
        if (callback == null) {
            getEmitter__1().off(name);
            callbacks.length = 0;
        }
        else if (typeof callback === 'number') {
            const index = callbacks.findIndex((cb) => cb === callbacks[callback]);
            if (index !== -1) {
                getEmitter__1().off(name, callbacks[index]);
                callbacks.splice(index, 1);
            }
        }
        else {
            getEmitter__1().off(name, callback);
            const index = callbacks.indexOf(callback);
            if (index !== -1) {
                callbacks.splice(index, 1);
            }
        }
    };
    const onLocationChange = defineSyncApi<number>(API_ON_LOCATION_CHANGE, (callback: OnLocationChangeCallback) => {
        getEmitter__1().on(API_ON_LOCATION_CHANGE, callback);
        return OnLocationChangeCallbacks.push(callback);
    });
    const offLocationChange = defineSyncApi<void>(API_OFF_LOCATION_CHANGE, (callback: number | OnLocationChangeCallback | null = null) => {
        removeCallback(API_ON_LOCATION_CHANGE, OnLocationChangeCallbacks, callback);
    });
    const onLocationChangeError = defineSyncApi<number>(API_ON_LOCATION_CHANGE_ERROR, (callback: OnLocationChangeErrorCallback) => {
        getEmitter__1().on(API_ON_LOCATION_CHANGE_ERROR, callback);
        return OnLocationChangeErrorCallbacks.push(callback);
    });
    const offLocationChangeError = defineSyncApi<void>(API_OFF_LOCATION_CHANGE_ERROR, (callback: number | OnLocationChangeErrorCallback | null = null) => {
        removeCallback(API_ON_LOCATION_CHANGE_ERROR, OnLocationChangeErrorCallbacks, callback);
    });
    const _onLocationChange: OnLocationChangeCallback = (res: GetLocationSuccess): void => {
        getEmitter__1<GetLocationSuccess>().emit(API_ON_LOCATION_CHANGE, res);
    };
    const _onLocationChangeError: OnLocationChangeErrorCallback = (err: IGetLocationFail) => {
        err = new GetLocationFailImpl(err.errCode);
        err.errMsg = `onLocationChange:fail ${err.errMsg}`;
        getEmitter__1<IGetLocationFail>().emit(API_ON_LOCATION_CHANGE_ERROR, err);
    };
    let locationProvider: UniLocationProvider | null = null;
    const getLocation: GetLocation = defineAsyncApi<GetLocationOptions, GetLocationSuccess>(API_GET_LOCATION, (options: GetLocationOptions, exec: ApiExecutor<GetLocationSuccess>): void => {
        const realProvider = options.provider || 'system';
        locationProvider = getUniProvider<UniLocationProvider>('location', realProvider);
        if (!locationProvider) {
            const errMsg = LocationUniErrors.get(1505604) ?? "";
            exec.reject(errMsg, {
                errCode: 1505604
            } as ApiError);
            return;
        }
        locationProvider.getLocation({
            type: options.type,
            altitude: options.altitude,
            geocode: options.geocode,
            isHighAccuracy: options.isHighAccuracy,
            highAccuracyExpireTime: options.highAccuracyExpireTime,
            success: (result: GetLocationSuccess) => {
                exec.resolve(result);
            },
            fail: (error: IGetLocationFail) => {
                error = new GetLocationFailImpl(error.errCode);
                const errMsg = `getLocation:fail ${error.errMsg}`;
                exec.reject(errMsg, {
                    errCode: error.errCode
                } as ApiError);
            }
        } as GetLocationOptions);
    }) as GetLocation;
    const startLocationUpdate: StartLocationUpdate = defineAsyncApi<StartLocationUpdateOptions, StartLocationUpdateSuccess>(API_START_LOCATION_UPDATE, (options, ref) => {
        let resolve = ref.resolve, reject = ref.reject;
        const realProvider = options.provider || 'system';
        locationProvider = getUniProvider<UniLocationProvider>('location', realProvider);
        if (!locationProvider) {
            const errMsg = LocationUniErrors.get(1505604) ?? "";
            reject(errMsg, {
                errCode: 1505604
            } as ApiError);
            return;
        }
        locationProvider.startLocationUpdate({
            type: options.type,
            success: (result: StartLocationUpdateSuccess) => {
                locationProvider?.onLocationChange(_onLocationChange);
                locationProvider?.onLocationChangeError(_onLocationChangeError);
                resolve(result);
            },
            fail: (error: IGetLocationFail) => {
                error = new GetLocationFailImpl(error.errCode);
                const errMsg = `startLocationUpdate:fail ${error.errMsg}`;
                reject(errMsg, error as ApiError);
            }
        } as StartLocationUpdateOptions);
    }, StartLocationUpdateApiProtocol, StartLocationUpdateApiOptions) as StartLocationUpdate;
    const startLocationUpdateBackground: StartLocationUpdateBackground = defineAsyncApi<StartLocationUpdateBackgroundOptions, StartLocationUpdateBackgroundSuccess>(API_START_LOCATION_UPDATE_BACKGROUND, (options, ref) => {
        let resolve = ref.resolve, reject = ref.reject;
        const realProvider = options.provider || 'system';
        locationProvider = getUniProvider<UniLocationProvider>('location', realProvider);
        if (!locationProvider) {
            const errMsg = LocationUniErrors.get(1505604) ?? "";
            reject(errMsg, {
                errCode: 1505604
            } as ApiError);
            return;
        }
        locationProvider.startLocationUpdateBackground({
            type: options.type,
            success: (result: StartLocationUpdateBackgroundSuccess) => {
                locationProvider?.onLocationChange(_onLocationChange);
                locationProvider?.onLocationChangeError(_onLocationChangeError);
                resolve(result);
            },
            fail: (error: IGetLocationFail) => {
                error = new GetLocationFailImpl(error.errCode);
                const errMsg = `startLocationUpdateBackground:fail ${error.errMsg}`;
                reject(errMsg, error as ApiError);
            }
        } as StartLocationUpdateBackgroundOptions);
    }) as StartLocationUpdateBackground;
    const stopLocationUpdate: StopLocationUpdate = defineAsyncApi<StopLocationUpdateOptions, StopLocationUpdateSuccess>(API_STOP_LOCATION_UPDATE, (_, ref) => {
        let resolve = ref.resolve, reject = ref.reject;
        locationProvider?.stopLocationUpdate({
            success: (result: StopLocationUpdateSuccess) => {
                resolve(result);
            },
            fail: (error: IGetLocationFail) => {
                error = new GetLocationFailImpl(error.errCode);
                const errMsg = `stopLocationUpdate:fail ${error.errMsg}`;
                reject(errMsg, error as ApiError);
            }
        } as StopLocationUpdateOptions);
    }) as StopLocationUpdate;
    const API_MAKE_PHONE_CALL = 'makePhoneCall';
    const MakePhoneCallProtocol = new Map<string, ProtocolOptions>([
        [
            'phoneNumber',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const MakePhoneCallUniErrors: Map<number, string> = new Map([
        [
            1500601,
            'not support'
        ],
        [
            1500602,
            'invalid number'
        ],
        [
            1500603,
            'internal error'
        ]
    ]);
    class MakePhoneCallErrorImpl extends UniError implements IMakePhoneCallError {
        errCode: MakePhoneCallErrorCode;
        constructor(code: MakePhoneCallErrorCode) {
            super();
            this.errSubject = 'uni-makePhoneCall';
            this.errCode = code;
            this.errMsg = MakePhoneCallUniErrors.get(code) ?? '';
        }
    }
    const isValidPhoneRules = (input: string): boolean => {
        const cleaned = input.trim();
        const validDialPattern = /^[0-9+\*#;,]+$/;
        return validDialPattern.test(cleaned);
    };
    const transformErrorCode__2 = (code: number): MakePhoneCallErrorCode => {
        switch (code) {
            case 401:
            case 8300001:
                return 1500602;
            case 8300003:
                return 1500603;
        }
        return 1500603;
    };
    const makePhoneCall: MakePhoneCall = defineAsyncApi<MakePhoneCallOptions, MakePhoneCallSuccess>(API_MAKE_PHONE_CALL, (options: MakePhoneCallOptions, res: ApiExecutor<MakePhoneCallSuccess>) => {
        const phoneNumber = options.phoneNumber;
        if (!isValidPhoneRules(phoneNumber)) {
            const err = new MakePhoneCallErrorImpl(1500602);
            res.reject(err.errMsg, err as ApiError);
            return;
        }
        try {
            call.makeCall(phoneNumber).then(res.resolve).catch((err: BusinessError__9<void>) => {
                const error = new MakePhoneCallErrorImpl(transformErrorCode__2(err.code));
                res.reject(error.errMsg, error as ApiError);
            });
        }
        catch (e) {
            const error = new MakePhoneCallErrorImpl(transformErrorCode__2((e as BusinessError__9).code));
            res.reject(error.errMsg, error as ApiError);
        }
    }, MakePhoneCallProtocol) as MakePhoneCall;
    const API_GET_IMAGE_INFO = 'getImageInfo';
    const GetImageInfoApiProtocol = new Map<string, ProtocolOptions>([
        [
            'src',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const GetImageInfoApiOptions: ApiOptions<GetImageInfoOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'src',
                (src: string, params: GetImageInfoOptions) => {
                    params.src = getRealPath__4(src);
                }
            ]
        ])
    };
    const API_CHOOSE_IMAGE = 'chooseImage';
    const ChooseImageApiProtocol = new Map<string, ProtocolOptions>([
        [
            'count',
            {
                type: 'number',
                required: false
            }
        ],
        [
            'sizeType',
            {
                type: 'array',
                required: false
            }
        ],
        [
            'sourceType',
            {
                type: 'array',
                required: false
            }
        ],
        [
            'extension',
            {
                type: 'array',
                required: false
            }
        ]
    ]);
    const ChooseImageApiOptions: ApiOptions<ChooseImageOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'count',
                (count: number, params: ChooseImageOptions) => {
                    if (count == null) {
                        params.count = 9;
                    }
                }
            ],
            [
                'sizeType',
                (sizeType: string[], params: ChooseImageOptions) => {
                    if (sizeType == null) {
                        params.sizeType = [
                            'original',
                            'compressed'
                        ];
                    }
                }
            ],
            [
                'sourceType',
                (sourceType: string[], params: ChooseImageOptions) => {
                    if (sourceType == null) {
                        params.sourceType = [
                            'album',
                            'camera'
                        ];
                    }
                }
            ],
            [
                'extension',
                (extension: string[], params: ChooseImageOptions) => {
                    if (extension == null) {
                        params.extension = [
                            '*'
                        ];
                    }
                }
            ]
        ])
    };
    const API_GET_VIDEO_INFO = 'getVideoInfo';
    const GetVideoInfoApiProtocol = new Map<string, ProtocolOptions>([
        [
            'src',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const GetVideoInfoApiOptions: ApiOptions<GetVideoInfoOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'src',
                (src: string, params: GetVideoInfoOptions) => {
                    params.src = getRealPath__4(src);
                }
            ]
        ])
    };
    const API_CHOOSE_VIDEO = 'chooseVideo';
    const ChooseVideoApiProtocol = new Map<string, ProtocolOptions>([
        [
            'sourceType',
            {
                type: 'array',
                required: false
            }
        ],
        [
            'compressed',
            {
                type: 'boolean',
                required: false
            }
        ],
        [
            'maxDuration',
            {
                type: 'number',
                required: false
            }
        ],
        [
            'camera',
            {
                type: 'string',
                required: false
            }
        ],
        [
            'extension',
            {
                type: 'array',
                required: false
            }
        ]
    ]);
    const ChooseVideoApiOptions: ApiOptions<ChooseVideoOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'sourceType',
                (sourceType: string[], params: ChooseVideoOptions) => {
                    if (sourceType == null) {
                        params.sourceType = [
                            'album',
                            'camera'
                        ];
                    }
                }
            ],
            [
                'compressed',
                (compressed: boolean, params: ChooseVideoOptions) => {
                    if (compressed == null) {
                        params.compressed = true;
                    }
                }
            ],
            [
                'maxDuration',
                (maxDuration: number, params: ChooseVideoOptions) => {
                    if (maxDuration == null) {
                        params.maxDuration = 60;
                    }
                }
            ],
            [
                'camera',
                (camera: string, params: ChooseVideoOptions) => {
                    if (camera == null) {
                        params.camera = 'back';
                    }
                }
            ],
            [
                'extension',
                (extension: string[], params: ChooseVideoOptions) => {
                    if (extension == null) {
                        params.extension = [
                            '*'
                        ];
                    }
                }
            ]
        ])
    };
    const API_PREVIEW_IMAGE = 'previewImage';
    const PreviewImageApiProtocol = new Map<string, ProtocolOptions>([
        [
            'urls',
            {
                type: 'array',
                required: true
            }
        ],
        [
            'current',
            {
                type: 'string',
                required: false
            }
        ]
    ]);
    const PreviewImageApiOptions: ApiOptions<PreviewImageOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'urls',
                (urls: string[], params: PreviewImageOptions) => {
                    params.urls = urls.map((url) => getRealPath__4(url) as string);
                }
            ]
        ])
    };
    const API_CLOSE_PREVIEW_IMAGE = 'closePreviewImage';
    const API_SAVE_IMAGE_TO_PHOTOS_ALBUM = 'saveImageToPhotosAlbum';
    const SaveImageToPhotosAlbumApiProtocol = new Map<string, ProtocolOptions>([
        [
            'filePath',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const API_SAVE_VIDEO_TO_PHOTOS_ALBUM = 'saveVideoToPhotosAlbum';
    const SaveVideoToPhotosAlbumApiProtocol = new Map<string, ProtocolOptions>([
        [
            'filePath',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const API_COMPRESS_IMAGE = 'compressImage';
    const CompressImageApiOptions: ApiOptions<CompressImageOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'src',
                (src: string, params: CompressImageOptions) => {
                    if (src)
                        params.src = getRealPath__4(src);
                }
            ],
            [
                'quality',
                (quality: number, params: CompressImageOptions) => {
                    if (quality == null) {
                        params.quality = 80;
                    }
                }
            ]
        ])
    };
    const CompressImageApiProtocol = new Map<string, ProtocolOptions>([
        [
            'src',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'quality',
            {
                type: 'number'
            }
        ],
        [
            'compressedWidth',
            {
                type: 'number'
            }
        ],
        [
            'compressedHeight',
            {
                type: 'number'
            }
        ]
    ]);
    const API_CHOOSE_FILE = 'chooseFile';
    const CHOOSE_MEDIA_TYPE: string[] = [
        'all',
        'image',
        'video'
    ];
    const CHOOSE_FILE_SOURCE_TYPE: string[] = [
        'album',
        'camera'
    ];
    const ChooseFileApiOptions: ApiOptions<ChooseFileOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'count',
                (count: number, params: ChooseFileOptions) => {
                    if (!count || count <= 0) {
                        params.count = 100;
                    }
                    return undefined;
                }
            ],
            [
                'sourceType',
                (sourceType: string[] = [], params: ChooseFileOptions) => {
                    sourceType = sourceType.filter((type) => CHOOSE_FILE_SOURCE_TYPE.includes(type));
                    if (!sourceType.length) {
                        params.sourceType = [
                            'album',
                            'camera'
                        ];
                    }
                    return undefined;
                }
            ],
            [
                'type',
                (type: string = 'all', params: ChooseFileOptions) => {
                    if (!CHOOSE_MEDIA_TYPE.includes(type)) {
                        params.type = 'all';
                    }
                    return undefined;
                }
            ],
            [
                'extension',
                (extension: string[], params: ChooseFileOptions) => {
                    if (extension instanceof Array && extension.length === 0) {
                        return 'param extension should not be empty.';
                    }
                    if (!extension)
                        params.extension = [
                            ''
                        ];
                    return undefined;
                }
            ]
        ])
    };
    const ChooseFileApiProtocol = new Map<string, ProtocolOptions>([
        [
            'count',
            {
                type: 'number'
            }
        ],
        [
            'sourceType',
            {
                type: 'array'
            }
        ],
        [
            'type',
            {
                'type': 'string'
            }
        ],
        [
            'extension',
            {
                type: 'array'
            }
        ]
    ]);
    const API_COMPRESS_VIDEO = 'compressVideo';
    const CompressVideoApiOptions: ApiOptions<CompressVideoOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'src',
                (src: string, params: CompressVideoOptions) => {
                    if (src)
                        params.src = getRealPath__4(src);
                }
            ]
        ])
    };
    const CompressVideoApiProtocol = new Map<string, ProtocolOptions>([
        [
            'src',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'quality',
            {
                type: 'string'
            }
        ],
        [
            'bitrate',
            {
                type: 'number'
            }
        ],
        [
            'fps',
            {
                type: 'number'
            }
        ],
        [
            'resolution',
            {
                type: 'number'
            }
        ]
    ]);
    const compressedImage = async (sourcePixelMap: image__1.PixelMap, maxCompressedImageByte: number, imageQuality: number = 0): Promise<ArrayBuffer> => {
        let compressedImageData: ArrayBuffer = new ArrayBuffer(0);
        const packingArray: number[] = [];
        const DICHOTOMY_ACCURACY = 2;
        for (let i = 0; i <= 100; i += DICHOTOMY_ACCURACY) {
            packingArray.push(i);
        }
        let left = 0;
        let right = packingArray.length - 1;
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            imageQuality = packingArray[mid];
            compressedImageData = await packing(sourcePixelMap, imageQuality);
            if (compressedImageData.byteLength <= maxCompressedImageByte) {
                left = mid + 1;
                if (mid === packingArray.length - 1) {
                    break;
                }
                const compressedImageData2 = await packing(sourcePixelMap, packingArray[mid + 1]);
                if (compressedImageData2.byteLength > maxCompressedImageByte) {
                    break;
                }
            }
            else {
                right = mid - 1;
            }
        }
        return compressedImageData;
    };
    const packing = async (sourcePixelMap: image__1.PixelMap, imageQuality: number): Promise<ArrayBuffer> => {
        const imagePackerApi = image__1.createImagePacker();
        const packOpts: image__1.PackingOption = {
            format: "image/jpeg",
            quality: imageQuality
        };
        const data: ArrayBuffer = await imagePackerApi.packing(sourcePixelMap, packOpts);
        return data;
    };
    const getFileName = (path: string) => {
        const array = path.split('/');
        return array[array.length - 1];
    };
    let id__2: number = 0;
    const SUPPORTED_COMPRESSION_EXTENSIONS_JPEG = [
        'jpg',
        'jpe',
        'jpeg',
        'png'
    ];
    const _compressImage = (args: CompressImageOptions): Promise<_CompressImageSuccess> => {
        const imageName = getFileName(args.src);
        const imageExt = imageName.split('.').slice(-1)[0];
        if (!SUPPORTED_COMPRESSION_EXTENSIONS_JPEG.concat([
            'webp',
            'heif'
        ]).includes(imageExt)) {
            const fd = fileIo__2.openSync(args.src, fileIo__2.OpenMode.READ_ONLY).fd;
            const size = fileIo__2.statSync(fd).size;
            fileIo__2.closeSync(fd);
            return Promise.resolve({
                size,
                tempFilePath: args.src
            } as _CompressImageSuccess);
        }
        const imagePacker: image__2.ImagePacker = image__2.createImagePacker();
        const file2 = fileIo__2.openSync(args.src, fileIo__2.OpenMode.READ_ONLY);
        if (!file2) {
            throw new Error('open file failed');
        }
        const imageSource: image__2.ImageSource = image__2.createImageSource(file2.fd);
        const originalImageSize: number = fileIo__2.statSync(file2.fd).size;
        if (imageSource == null) {
            throw new Error('create image source failed');
        }
        let decodingOptions: image__2.DecodingOptions = {
            editable: true,
            desiredPixelFormat: image__2.PixelMapFormat.RGBA_8888
        };
        if (args.rotate != null) {
            decodingOptions.rotate = args.rotate;
        }
        let compressedWidth = args.compressedWidth;
        let compressedHeight = args.compressedHeight;
        if (compressedHeight != null || compressedWidth != null) {
            const imageInfo = imageSource.getImageInfoSync();
            if (typeof compressedWidth === 'number' && compressedHeight == null) {
                compressedHeight = imageInfo.size.height * (compressedWidth / imageInfo.size.width);
            }
            if (typeof compressedHeight === 'number' && compressedWidth == null) {
                compressedWidth = imageInfo.size.width * (compressedHeight / imageInfo.size.height);
            }
            decodingOptions.desiredSize = {
                height: compressedHeight!,
                width: compressedWidth!
            };
        }
        return imageSource.createPixelMap(decodingOptions).then((pixelMap): Promise<_CompressImageSuccess> => {
            let format: string = '';
            if (SUPPORTED_COMPRESSION_EXTENSIONS_JPEG.includes(imageExt)) {
                format = 'image/jpeg';
            }
            if (imageExt === 'webp')
                format = 'image/webp';
            if (imageExt === 'heif')
                format = 'image/heif';
            if (!format.length) {
                console.error('error image format');
                const fd = fileIo__2.openSync(args.src, fileIo__2.OpenMode.READ_ONLY).fd;
                const size = fileIo__2.statSync(fd).size;
                fileIo__2.closeSync(fd);
                return Promise.resolve({
                    size,
                    tempFilePath: args.src
                } as _CompressImageSuccess);
            }
            const packOptions: image__2.PackingOption = {
                format,
                quality: args.quality ?? 80
            };
            const tempFileName = `${Date.now()}_${id__2++}.${imageExt}`;
            const tempDirPath = `${getEnv__4().CACHE_PATH}/uni-media`;
            if (!fileIo__2.accessSync(tempDirPath)) {
                fileIo__2.mkdirSync(tempDirPath, true);
            }
            const tempFilePath: string = `${tempDirPath}/${tempFileName}`;
            const file = fileIo__2.openSync(tempFilePath, fileIo__2.OpenMode.CREATE | fileIo__2.OpenMode.READ_WRITE);
            return imagePacker.packToFile(pixelMap, file.fd, packOptions).then((): Promise<_CompressImageSuccess> => {
                const size = fileIo__2.statSync(file.fd).size;
                if (size > originalImageSize) {
                    return compressedImage(pixelMap, originalImageSize, packOptions.quality).then((buffer): _CompressImageSuccess => {
                        const file = fileIo__2.openSync(tempFilePath, fileIo__2.OpenMode.READ_WRITE | fileIo__2.OpenMode.TRUNC);
                        fileIo__2.writeSync(file.fd, buffer);
                        const size = fileIo__2.statSync(file.fd).size;
                        fileIo__2.closeSync(file.fd);
                        return {
                            size,
                            tempFilePath
                        } as _CompressImageSuccess;
                    });
                }
                return Promise.resolve({
                    size,
                    tempFilePath
                } as _CompressImageSuccess);
            }).finally(() => {
                fileIo__2.closeSync(file.fd);
                imagePacker.release();
            });
        });
    };
    const compressImage: CompressImage = defineAsyncApi<CompressImageOptions, CompressImageSuccess>(API_COMPRESS_IMAGE, (args: CompressImageOptions, executor: ApiExecutor<CompressImageSuccess>) => {
        try {
            _compressImage(args).then((res) => {
                executor.resolve({
                    tempFilePath: res.tempFilePath
                } as CompressImageSuccess);
            });
        }
        catch (error) {
            executor.reject((error as BusinessError__10).message);
        }
    }, CompressImageApiProtocol, CompressImageApiOptions) as CompressImage;
    const _getVideoInfo = async (uri: string): Promise<GetVideoInfoSuccess> => {
        const file = await fs__4.open(uri, fs__4.OpenMode.READ_ONLY);
        const avMetadataExtractor = await media__2.createAVMetadataExtractor();
        let metadata: media__2.AVMetadata | null = null;
        let size: number = 0;
        try {
            const fileSize = (await fs__4.stat(file.fd)).size;
            size = fileSize / 1024;
            avMetadataExtractor.dataSrc = {
                fileSize,
                callback: (buffer: ArrayBuffer, length: number, pos: number | null = null) => {
                    return fs__4.readSync(file.fd, buffer, {
                        offset: pos,
                        length
                    } as ReadOptions__1);
                }
            };
            metadata = await avMetadataExtractor.fetchMetadata();
        }
        catch (error) {
            throw error as Error;
        }
        finally {
            await avMetadataExtractor.release();
            await fs__4.close(file);
        }
        const videoOrientationArr = [
            'up',
            'right',
            'down',
            'left'
        ] as MediaOrientation[];
        return {
            size: size,
            duration: metadata.duration ? Number(metadata.duration) / 1000 : undefined,
            width: metadata.videoWidth ? Number(metadata.videoWidth) : undefined,
            height: metadata.videoHeight ? Number(metadata.videoHeight) : undefined,
            type: metadata.mimeType,
            orientation: metadata.videoOrientation ? videoOrientationArr[Number(metadata.videoOrientation) / 90] : undefined
        } as GetVideoInfoSuccess;
    };
    const _getImageInfo = async (uri: string): Promise<GetImageInfoSuccess> => {
        const file = await fs__4.open(uri, fs__4.OpenMode.READ_ONLY);
        const imageSource = image__3.createImageSource(file.fd);
        const imageInfo = await imageSource.getImageInfo();
        let orientation: string = '';
        try {
            orientation = await imageSource.getImageProperty(image__3.PropertyKey.ORIENTATION);
        }
        catch (error) { }
        const mimeType = imageInfo.mimeType;
        await imageSource.release();
        await fs__4.close(file.fd);
        let orientationNum = 0;
        if (typeof orientation === 'string') {
            const matched = orientation.match(/^Unknown value (\d)$/);
            if (matched && matched[1]) {
                orientationNum = Number(matched[1]);
            }
            else if (/^\d$/.test(orientation)) {
                orientationNum = Number(orientation);
            }
        }
        else if (typeof orientation === 'number') {
            orientationNum = orientation;
        }
        let orientationStr: MediaOrientation = 'up';
        switch (orientationNum) {
            case 2:
                orientationStr = 'up-mirrored';
                break;
            case 3:
                orientationStr = 'down';
                break;
            case 4:
                orientationStr = 'down-mirrored';
                break;
            case 5:
                orientationStr = 'left-mirrored';
                break;
            case 6:
                orientationStr = 'right';
                break;
            case 7:
                orientationStr = 'right-mirrored';
                break;
            case 8:
                orientationStr = 'left';
                break;
            case 0:
            case 1:
            default:
                orientationStr = 'up';
                break;
        }
        return {
            path: uri,
            width: imageInfo.size.width,
            height: imageInfo.size.height,
            orientation: orientationStr,
            type: UTSHarmony.getExtensionFromMimeType(mimeType) as string
        } as GetImageInfoSuccess;
    };
    const _chooseMedia__1 = async (options: _ChooseMediaOptions): Promise<chooseMediaSuccessCallbackResult> => {
        const photoSelectOptions = new photoAccessHelper__2.PhotoSelectOptions();
        const mimeType = options.mimeType;
        photoSelectOptions.MIMEType = mimeType;
        if (mimeType === photoAccessHelper__2.PhotoViewMIMETypes.VIDEO_TYPE) {
            photoSelectOptions.maxSelectNumber = 1;
        }
        else {
            photoSelectOptions.maxSelectNumber = options.count || 9;
        }
        photoSelectOptions.isOriginalSupported = options.isOriginalSupported;
        photoSelectOptions.isPhotoTakingSupported = !(options.sourceType && !options.sourceType.includes('camera'));
        const photoPicker = new photoAccessHelper__2.PhotoViewPicker();
        const photoSelectResult = await photoPicker.select(photoSelectOptions);
        const uris = photoSelectResult.photoUris;
        if (mimeType !== photoAccessHelper__2.PhotoViewMIMETypes.VIDEO_TYPE) {
            let realUris: string[] = uris;
            if (!photoSelectResult.isOriginalPhoto && options.original !== true) {
                const compressResult = await Promise.all(uris.map((uri): Promise<CompressImageSuccess> => {
                    return _compressImage({
                        src: uri,
                        quality: 80
                    } as CompressImageOptions);
                }));
                realUris = compressResult.map((result) => result.tempFilePath);
            }
            return {
                tempFiles: realUris.map((uri) => {
                    const file = fs__4.openSync(uri, fs__4.OpenMode.READ_ONLY);
                    const stat = fs__4.statSync(file.fd);
                    fs__4.closeSync(file);
                    return {
                        fileType: 'image',
                        tempFilePath: uri,
                        size: stat.size
                    } as MediaFile;
                })
            };
        }
        const tempFiles: MediaFile[] = [];
        for (let i = 0; i < uris.length; i++) {
            const uri = uris[i];
            const videoInfo = await _getVideoInfo(uri);
            tempFiles.push({
                fileType: 'video',
                tempFilePath: uri,
                size: videoInfo.size,
                duration: videoInfo.duration,
                width: videoInfo.width,
                height: videoInfo.height
            } as MediaFile);
        }
        return {
            tempFiles
        } as chooseMediaSuccessCallbackResult;
    };
    const getMimeTypeFromExtension = (extension: string): string | null => {
        const typeId = uniformTypeDescriptor.getUniformDataTypeByFilenameExtension('.' + extension);
        const typeObj = uniformTypeDescriptor.getTypeDescriptor(typeId);
        const mimeTypes = typeObj.mimeTypes;
        return mimeTypes[0] || null;
    };
    const MediaUniErrors: Map<number, string> = new Map([
        [
            1101001,
            'user cancel'
        ],
        [
            1101002,
            'fail parameter error: parameter.urls should have at least 1 item'
        ],
        [
            1101003,
            "file not find"
        ],
        [
            1101004,
            "Failed to load resource"
        ],
        [
            1101005,
            "No Permission"
        ],
        [
            1101006,
            "save error"
        ],
        [
            1101007,
            "crop error"
        ],
        [
            1101008,
            'camera error'
        ],
        [
            1101009,
            "image output failed"
        ],
        [
            1101010,
            "unexpect error:"
        ]
    ]);
    class MediaErrorImpl extends UniError implements IMediaError {
        errCode: MediaErrorCode;
        constructor(errCode: MediaErrorCode, uniErrorSubject: string) {
            super();
            this.errSubject = uniErrorSubject;
            this.errCode = errCode;
            this.errMsg = MediaUniErrors.get(errCode) ?? "";
        }
    }
    const getHMCameraPosition__1 = (cameraType: CameraPosition__1) => {
        switch (cameraType) {
            case 'back':
                return camera__1.CameraPosition.CAMERA_POSITION_BACK;
            case 'front':
                return camera__1.CameraPosition.CAMERA_POSITION_FRONT;
            default:
                return camera__1.CameraPosition.CAMERA_POSITION_BACK;
        }
    };
    const takePhoto = async (errSubject: string, cameraType: CameraPosition__1 = 'back') => {
        let pickerProfile: cameraPicker__1.PickerProfile = {
            cameraPosition: getHMCameraPosition__1(cameraType)
        };
        const res = await cameraPicker__1.pick(UTSHarmony.getUIAbilityContext()!, [
            cameraPicker__1.PickerMediaType.PHOTO
        ], pickerProfile);
        if (res.resultCode === -1) {
            const err = new MediaErrorImpl(1101001, errSubject);
            return Promise.reject(err);
        }
        const file = fs__5.openSync(res.resultUri, fs__5.OpenMode.READ_ONLY);
        const stat = fs__5.statSync(file.fd);
        return {
            tempFiles: [
                {
                    tempFilePath: res.resultUri,
                    size: stat.size
                }
            ]
        } as TakePhotoRes;
    };
    const takeVideo = async (errSubject: string, args: TakeVideoOptions | null = null) => {
        let pickerProfile: cameraPicker__1.PickerProfile = {
            cameraPosition: getHMCameraPosition__1(args?.cameraType ?? 'back'),
            videoDuration: args?.videoDuration
        };
        const res = await cameraPicker__1.pick(UTSHarmony.getUIAbilityContext()!, [
            cameraPicker__1.PickerMediaType.VIDEO
        ], pickerProfile);
        if (res.resultCode === -1) {
            const err = new MediaErrorImpl(1101001, errSubject);
            return Promise.reject(err);
        }
        return _getVideoInfo(res.resultUri).then((getVideInfoRes) => {
            return {
                path: res.resultUri,
                size: getVideInfoRes.size,
                duration: getVideInfoRes.duration!,
                width: getVideInfoRes.width!,
                height: getVideInfoRes.height!,
                type: getVideInfoRes.type!,
                orientation: getVideInfoRes.orientation!
            } as TakeVideoRes;
        });
    };
    const errSubject = 'uni-chooseImage';
    const _chooseImage = (options: ChooseImageOptions, res: ApiExecutor<ChooseImageSuccess>) => {
        _chooseMedia__1({
            mimeType: photoAccessHelper__3.PhotoViewMIMETypes.IMAGE_TYPE,
            sourceType: [
                "album"
            ],
            isOriginalSupported: options.sizeType ? options.sizeType.includes('original') && options.sizeType.includes('compressed') : true,
            original: options.sizeType ? options.sizeType.length === 1 && options.sizeType[0] === 'original' : false,
            count: options.count!
        } as _ChooseMediaOptions).then((chooseMediaRes) => {
            const tempFiles = chooseMediaRes.tempFiles;
            if (tempFiles.length === 0) {
                const errMsg = MediaUniErrors.get(1101001) as string;
                res.reject(errMsg, {
                    errCode: 1101001
                } as ApiError);
                return;
            }
            res.resolve({
                errMsg: '',
                errSubject,
                tempFilePaths: chooseMediaRes.tempFiles.map((file) => file.tempFilePath),
                tempFiles: chooseMediaRes.tempFiles.map((file) => {
                    return {
                        path: file.tempFilePath,
                        size: file.size
                    } as ChooseImageTempFile;
                })
            } as ChooseImageSuccess);
        }, (err: Error) => {
            res.reject(err.message);
        });
    };
    const _takePhoto = (options: ChooseImageOptions, res: ApiExecutor<ChooseImageSuccess>) => {
        takePhoto(errSubject).then((photo) => {
            res.resolve({
                errMsg: '',
                errSubject,
                tempFilePaths: photo.tempFiles.map((file) => file.tempFilePath),
                tempFiles: photo.tempFiles.map((tempFile): ChooseImageTempFile => ({
                    path: tempFile.tempFilePath,
                    size: tempFile.size
                } as ChooseImageTempFile))
            } as ChooseImageSuccess);
        }).catch((err: Error) => {
            res.reject(err.message, err as ApiError);
        });
    };
    const chooseImage: ChooseImage = defineAsyncApi<ChooseImageOptions, ChooseImageSuccess>(API_CHOOSE_IMAGE, async (options: ChooseImageOptions, res: ApiExecutor<ChooseImageSuccess>) => {
        if (options.sourceType?.length === 1 && options.sourceType[0] === 'camera') {
            _takePhoto(options, res);
        }
        else if (options.sourceType?.length === 1 && options.sourceType[0] === 'album') {
            _chooseImage(options, res);
        }
        else {
            uni__1.showActionSheet({
                itemList: [
                    '拍摄',
                    '从相册选择'
                ],
                success: (e) => {
                    if (e.tapIndex === 0) {
                        _takePhoto(options, res);
                    }
                    else if (e.tapIndex === 1) {
                        _chooseImage(options, res);
                    }
                },
                fail: (e) => {
                    if (e.errMsg.includes('cancel')) {
                        res.reject('cancel');
                    }
                    else {
                        res.reject();
                    }
                }
            } as ChooseImageShowActionSheetOptions);
        }
    }, ChooseImageApiProtocol, ChooseImageApiOptions) as ChooseImage;
    const errSubject__1 = 'uni-chooseVideo';
    const _chooseVideo = (options: ChooseVideoOptions, res: ApiExecutor<ChooseVideoSuccess>) => {
        _chooseMedia__1({
            mimeType: photoAccessHelper__4.PhotoViewMIMETypes.VIDEO_TYPE,
            sourceType: [
                "album"
            ],
            isOriginalSupported: options.compressed === true,
            original: options.compressed === false
        } as _ChooseMediaOptions).then((chooseMediaRes) => {
            const file = chooseMediaRes.tempFiles[0];
            if (!file) {
                const errMsg = MediaUniErrors.get(1101001) as string;
                res.reject(errMsg, {
                    errCode: 1101001
                } as ApiError);
                return;
            }
            res.resolve({
                tempFilePath: file.tempFilePath,
                duration: file.duration,
                size: file.size,
                width: file.width,
                height: file.height
            } as ChooseVideoSuccess);
        }, (err: Error) => {
            res.reject(err.message);
        });
    };
    const _takeVideo = (options: ChooseVideoOptions, res: ApiExecutor<ChooseVideoSuccess>) => {
        const takeVideoOptions: TakeVideoOptions = {
            cameraType: options.camera! as CameraPosition__1,
            videoDuration: options.maxDuration!
        };
        takeVideo(errSubject__1, takeVideoOptions).then((video) => {
            res.resolve({
                tempFilePath: video.path,
                duration: video.duration,
                size: video.size,
                width: video.width,
                height: video.height
            } as ChooseVideoSuccess);
        }).catch((err: Error) => {
            res.reject(err.message, err as ApiError);
        });
    };
    const chooseVideo: ChooseVideo = defineAsyncApi<ChooseVideoOptions, ChooseVideoSuccess>(API_CHOOSE_VIDEO, async (options: ChooseVideoOptions, res: ApiExecutor<ChooseVideoSuccess>) => {
        if (options.sourceType?.length === 1 && options.sourceType[0] === 'camera') {
            _takeVideo(options, res);
        }
        else if (options.sourceType?.length === 1 && options.sourceType[0] === 'album') {
            _chooseVideo(options, res);
        }
        else {
            uni__2.showActionSheet({
                itemList: [
                    '拍摄',
                    '从相册选择'
                ],
                success: (e) => {
                    if (e.tapIndex === 0) {
                        _takeVideo(options, res);
                    }
                    else if (e.tapIndex === 1) {
                        _chooseVideo(options, res);
                    }
                },
                fail: (e) => {
                    if (e.errMsg.includes('cancel')) {
                        res.reject('cancel');
                    }
                    else {
                        res.reject();
                    }
                }
            } as ChooseVideoShowActionSheetOptions);
        }
    }, ChooseVideoApiProtocol, ChooseVideoApiOptions) as ChooseVideo;
    const getImageInfo: GetImageInfo = defineAsyncApi<GetImageInfoOptions, GetImageInfoSuccess>(API_GET_IMAGE_INFO, async (options: GetImageInfoOptions, res: ApiExecutor<GetImageInfoSuccess>) => {
        let src = options.src;
        if (src.startsWith('http:') || src.startsWith('https:')) {
            try {
                src = await new Promise<string>((resolve, reject) => {
                    uni__3.downloadFile({
                        url: options.src,
                        success: (res: IGetImageInfoDownloadSuccess) => {
                            resolve(res.tempFilePath);
                        },
                        fail: (err: IGetImageInfoDownloadFail) => {
                            reject(err);
                        }
                    } as IGetImageInfoDownloadOptions);
                });
            }
            catch (err) {
                const error = err as IGetImageInfoDownloadFail;
                res.reject(error.errMsg);
                return;
            }
        }
        _getImageInfo(src).then((getImageInfoRes) => {
            res.resolve(getImageInfoRes);
        }, (err: Error) => {
            res.reject(err.message);
        });
    }, GetImageInfoApiProtocol, GetImageInfoApiOptions) as GetImageInfo;
    const getVideoInfo: GetVideoInfo = defineAsyncApi<GetVideoInfoOptions, GetVideoInfoSuccess>(API_GET_VIDEO_INFO, (options: GetVideoInfoOptions, res: ApiExecutor<GetVideoInfoSuccess>) => {
        _getVideoInfo(options.src).then((getVideInfoRes) => {
            res.resolve({
                size: getVideInfoRes.size,
                duration: getVideInfoRes.duration!,
                width: getVideInfoRes.width!,
                height: getVideInfoRes.height!,
                type: getVideInfoRes.type!,
                orientation: getVideInfoRes.orientation!
            } as GetVideoInfoSuccess);
        }, (err: Error) => {
            res.reject(err.message);
        });
    }, GetVideoInfoApiProtocol, GetVideoInfoApiOptions) as GetVideoInfo;
    const previewImage: PreviewImage = defineAsyncApi<PreviewImageOptions, PreviewImageSuccess>(API_PREVIEW_IMAGE, (options: PreviewImageOptions, exec: ApiExecutor<PreviewImageSuccess>) => {
        const currentUrl = typeof options.current === 'number' ? options.urls[options.current ?? 0] : options.current as string;
        onNativePageReady__1().then((nativePage: Object) => {
            getOSRuntime().previewImage({
                urls: options.urls.map((url) => getRealPath__5(url) as string),
                current: getRealPath__5(currentUrl || ''),
                showmenu: options.showmenu === false ? false : true
            } as IPreviewImageOptions, nativePage);
            exec.resolve({
                errSubject: 'uni-previewImage',
                errMsg: ''
            } as PreviewImageSuccess);
        });
    }, PreviewImageApiProtocol, PreviewImageApiOptions) as PreviewImage;
    const closePreviewImage: ClosePreviewImage = defineAsyncApi<ClosePreviewImageOptions, ClosePreviewImageSuccess>(API_CLOSE_PREVIEW_IMAGE, (options: ClosePreviewImageOptions, exec: ApiExecutor<ClosePreviewImageSuccess>) => {
        onNativePageReady__1().then((nativePage: Object) => {
            getOSRuntime().closePreviewImage();
            exec.resolve({
                errMsg: ''
            } as ClosePreviewImageSuccess);
        });
    }) as ClosePreviewImage;
    const saveResource = async (src: Resource, dest: string) => {
        const context = UTSHarmony.getUIAbilityContext() as common.UIAbilityContext;
        const resourceManager = context.resourceManager;
        const srcPath: string = src.params?.[0] as string;
        const destFile = fs__6.openSync(dest, fs__6.OpenMode.WRITE_ONLY);
        const content = await resourceManager.getRawFileContent(srcPath);
        await fs__6.write(destFile.fd, content.buffer as ArrayBuffer);
        await fs__6.close(destFile);
    };
    const saveUri = async (src: string, dest: string) => {
        const srcFile = fs__6.openSync(src, fs__6.OpenMode.READ_ONLY);
        const destFile = fs__6.openSync(dest, fs__6.OpenMode.WRITE_ONLY);
        await fs__6.copyFile(srcFile.fd, destFile.fd);
        await fs__6.close(srcFile);
        await fs__6.close(destFile);
    };
    const fileExists = (filePath: string): boolean => {
        try {
            fs__6.statSync(filePath);
            return true;
        }
        catch (error) {
            return false;
        }
    };
    const saveMediaToAlbum = async (fromUri: string, type: 'image' | 'video'): Promise<string | ISaveMediaError> => {
        const realPath = getResourceStr(fromUri) as string | Resource;
        const context = UTSHarmony.getUIAbilityContext() as common.UIAbilityContext;
        let fileName = Date.now() + (type === 'image' ? '.png' : '.mp4');
        const isResource = typeof realPath !== 'string';
        if (isResource) {
            if (typeof realPath.params?.[0] === 'string') {
                fileName = realPath.params?.[0].split('/').pop() || fileName;
            }
        }
        else {
            fileName = realPath.split('/').pop() || fileName;
        }
        const phAccessHelper = photoAccessHelper__5.getPhotoAccessHelper(context);
        const fileNameParts = fileName.split('.');
        const title = fileNameParts[0];
        const fileNameExtension = fileNameParts.pop()!;
        const photoCreationConfigs: Array<photoAccessHelper__5.PhotoCreationConfig> = [
            {
                title,
                fileNameExtension,
                photoType: type === 'image' ? photoAccessHelper__5.PhotoType.IMAGE : photoAccessHelper__5.PhotoType.VIDEO
            }
        ];
        let showUri = '';
        if (isResource) {
            showUri = fromUri;
        }
        else if (realPath.startsWith('file:///data')) {
            showUri = fileUri__1.getUriFromPath(realPath.slice(7));
        }
        else if (realPath.startsWith('file://')) {
            showUri = realPath;
        }
        else {
            showUri = fileUri__1.getUriFromPath(realPath);
        }
        const resourceDir = getContext().resourceDir;
        if (showUri.indexOf(resourceDir + '/') > -1) {
            const saveMediaCachePath = getEnv__5().TEMP_PATH + '/saveMediaCache';
            if (!fileExists(saveMediaCachePath)) {
                fs__6.mkdirSync(saveMediaCachePath, true);
            }
            const cachedFileName = saveMediaCachePath + '/' + fileName;
            const srcFile = await fs__6.open(showUri, fs__6.OpenMode.READ_ONLY);
            if (fileExists(cachedFileName)) {
                await fs__6.unlink(cachedFileName);
            }
            const destFile = await fs__6.open(saveMediaCachePath + '/' + fileName, fs__6.OpenMode.WRITE_ONLY | fs__6.OpenMode.CREATE);
            await fs__6.copyFile(srcFile.fd, destFile.fd);
            await fs__6.close(srcFile);
            await fs__6.close(destFile);
            showUri = fileUri__1.getUriFromPath(cachedFileName);
        }
        const desFileUris: Array<string> = await phAccessHelper.showAssetsCreationDialog([
            showUri
        ], photoCreationConfigs);
        if (!desFileUris || desFileUris.length === 0) {
            return {
                code: 1101001,
                message: MediaUniErrors.get(1101001) as string
            } as ISaveMediaError;
        }
        const destUri = desFileUris[0];
        if (!destUri.startsWith('file://')) {
            return {
                code: 1101006,
                message: MediaUniErrors.get(1101006) as string + ', code: ' + destUri
            } as ISaveMediaError;
        }
        if (isResource) {
            await saveResource(realPath as Resource, destUri);
        }
        else {
            await saveUri(realPath as string, destUri);
        }
        return destUri;
    };
    const saveImageToPhotosAlbum: SaveImageToPhotosAlbum = defineAsyncApi<SaveImageToPhotosAlbumOptions, SaveImageToPhotosAlbumSuccess>(API_SAVE_IMAGE_TO_PHOTOS_ALBUM, (options: SaveImageToPhotosAlbumOptions, res: ApiExecutor<SaveImageToPhotosAlbumSuccess>) => {
        saveMediaToAlbum(options.filePath, 'image').then((uri) => {
            if (typeof uri === 'object') {
                const err = uri as ISaveMediaError;
                res.reject(err.message, {
                    errCode: err.code
                } as ApiError);
                return;
            }
            res.resolve({
                path: uri
            } as SaveImageToPhotosAlbumSuccess);
        }, (err: Error) => {
            res.reject(err.message);
        });
    }, SaveImageToPhotosAlbumApiProtocol) as SaveImageToPhotosAlbum;
    const saveVideoToPhotosAlbum: SaveVideoToPhotosAlbum = defineAsyncApi<SaveVideoToPhotosAlbumOptions, SaveVideoToPhotosAlbumSuccess>(API_SAVE_VIDEO_TO_PHOTOS_ALBUM, (options: SaveVideoToPhotosAlbumOptions, res: ApiExecutor<SaveVideoToPhotosAlbumSuccess>) => {
        saveMediaToAlbum(options.filePath, 'video').then((uri) => {
            if (typeof uri === 'object') {
                const err = uri as ISaveMediaError;
                res.reject(err.message, {
                    errCode: err.code
                } as ApiError);
                return;
            }
            res.resolve({} as SaveVideoToPhotosAlbumSuccess);
        }, (err: Error) => {
            res.reject(err.message);
        });
    }, SaveVideoToPhotosAlbumApiProtocol) as SaveVideoToPhotosAlbum;
    const IMAGES: string[] = [
        "jpg",
        "jpe",
        "pbm",
        "pgm",
        "pnm",
        "ppm",
        "psd",
        "pic",
        "rgb",
        "svg",
        "svgz",
        "tif",
        "xif",
        "wbmp",
        "wdp",
        "xbm",
        "ico"
    ];
    const VIDEOS: string[] = [
        "3g2",
        "3gp",
        "avi",
        "f4v",
        "flv",
        "jpgm",
        "jpgv",
        "m1v",
        "m2v",
        "mpe",
        "mpg",
        "mpg4",
        "m4v",
        "mkv",
        "mov",
        "qt",
        "movie",
        "mp4v",
        "ogv",
        "smv",
        "wm",
        "wmv",
        "wmx",
        "wvx"
    ];
    const getFile = (url: string) => {
        const file = fileIo__3.openSync(url, fileIo__3.OpenMode.READ_ONLY);
        const size = fileIo__3.statSync(file.fd).size;
        const ext = file.name.split('.').pop()!;
        return {
            path: url,
            name: file.name,
            size,
            type: getMimeTypeFromExtension(ext) ?? ext
        } as ChooseFileTempFile;
    };
    const chooseFile: ChooseFile = defineAsyncApi<ChooseFileOptions, ChooseFileSuccess>(API_CHOOSE_FILE, (args: ChooseFileOptions, executor: ApiExecutor<ChooseFileSuccess>) => {
        if ([
            'image',
            'video'
        ].includes(args.type ?? '')) {
            if (args.type === 'image') {
                chooseImage({
                    sourceType: args.sourceType,
                    success(res: ChooseImageSuccess) {
                        executor.resolve({
                            tempFilePaths: res.tempFilePaths,
                            tempFiles: res.tempFilePaths.map((url): ChooseFileTempFile => getFile(url))
                        } as ChooseFileSuccess);
                    },
                    fail(err: IMediaError) {
                        executor.reject(err.errMsg, {
                            errCode: err.errCode
                        } as ApiError);
                    }
                } as ChooseImageOptions);
            }
            if (args.type === 'video') {
                chooseVideo({
                    sourceType: args.sourceType,
                    success(res: ChooseVideoSuccess) {
                        executor.resolve({
                            tempFilePaths: [
                                res.tempFilePath
                            ],
                            tempFiles: [
                                getFile(res.tempFilePath)
                            ]
                        } as ChooseFileSuccess);
                    },
                    fail(err: IMediaError) {
                        executor.reject(err.errMsg, {
                            errCode: err.errCode
                        } as ApiError);
                    }
                } as ChooseVideoOptions);
            }
        }
        else {
            try {
                let documentSelectOptions = new picker.DocumentSelectOptions();
                let documentPicker = new picker.DocumentViewPicker(UTSHarmony.getUIAbilityContext()!);
                documentSelectOptions.selectMode = picker.DocumentSelectMode.FILE;
                if (args.count)
                    documentSelectOptions.maxSelectNumber = args.count;
                if (args.extension)
                    documentSelectOptions.fileSuffixFilters = args.extension;
                if (args.type === 'image') {
                    documentSelectOptions.fileSuffixFilters = documentSelectOptions.fileSuffixFilters?.concat(IMAGES);
                }
                if (args.type === 'video') {
                    documentSelectOptions.fileSuffixFilters = documentSelectOptions.fileSuffixFilters?.concat(VIDEOS);
                }
                documentPicker.select(documentSelectOptions).then((documentSelectResult: Array<string>) => {
                    let tempFiles = documentSelectResult.map((url): ChooseFileTempFile => getFile(url));
                    if (tempFiles.length !== 0) {
                        executor.resolve({
                            tempFilePaths: documentSelectResult,
                            tempFiles
                        } as ChooseFileSuccess);
                    }
                    else {
                        executor.reject('cancel');
                    }
                }).catch((err: BusinessError__11) => {
                    executor.reject(err.message, {
                        errCode: err.code
                    } as ApiError);
                });
            }
            catch (error) {
                let err: BusinessError__11 = error as BusinessError__11;
                executor.reject(err.message, {
                    errCode: err.code
                } as ApiError);
            }
        }
    }, ChooseFileApiProtocol, ChooseFileApiOptions) as ChooseFile;
    const getQuality = (quality: string | null = null) => {
        switch (quality) {
            case "low":
                return CompressQuality.COMPRESS_QUALITY_LOW;
            case 'medium':
                return CompressQuality.COMPRESS_QUALITY_MEDIUM;
        }
        return CompressQuality.COMPRESS_QUALITY_HIGH;
    };
    const compressVideo: CompressVideo = defineAsyncApi<CompressVideoOptions, CompressVideoSuccess>(API_COMPRESS_VIDEO, async (args: CompressVideoOptions, executor: ApiExecutor<CompressVideoSuccess>) => {
        let videoCompressor = new VideoCompressor();
        videoCompressor.compressVideo(UTSHarmony.getUIAbilityContext()!, args.src, getQuality(args.quality!)).then((data: CompressorResponse): void => {
            if (data.code == CompressorResponseCode.SUCCESS) {
                _getVideoInfo(data.outputPath).then((res) => {
                    executor.resolve({
                        tempFilePath: data.outputPath,
                        size: res.size
                    } as CompressVideoSuccess);
                });
            }
            else {
                executor.reject(data.message, {
                    errCode: data.code
                } as ApiError);
            }
        }).catch((err: Error) => {
            executor.reject(err.message);
        });
    }, CompressVideoApiProtocol, CompressVideoApiOptions) as CompressVideo;
    const API_REQUEST = 'request';
    const RequestApiProtocol = new Map<string, ProtocolOptions>([
        [
            'url',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'header',
            {
                type: 'object',
                required: false
            }
        ],
        [
            'method',
            {
                type: 'string',
                required: false
            }
        ],
        [
            'dataType',
            {
                type: 'string',
                required: false
            }
        ],
        [
            'responseType',
            {
                type: 'string',
                required: false
            }
        ],
        [
            'timeout',
            {
                type: 'number',
                required: false
            }
        ],
        [
            'sslVerify',
            {
                type: 'boolean',
                required: false
            }
        ],
        [
            'withCredentials',
            {
                type: 'boolean',
                required: false
            }
        ],
        [
            'firstIpv4',
            {
                type: 'boolean',
                required: false
            }
        ]
    ]);
    const RequestApiOptions: ApiOptions<RequestOptions<Object>> = {
        formatArgs: new Map<string, Function>([
            [
                'url',
                (url: string, params: RequestOptions<Object>) => {
                    if (url == null) {
                        throw new Error('url is required');
                    }
                }
            ],
            [
                'method',
                (method: string, params: RequestOptions<Object>) => {
                    params.method = (method || 'GET').toUpperCase() as RequestMethod;
                }
            ],
            [
                'dataType',
                (dataType: string, params: RequestOptions<Object>) => {
                    if (dataType == null) {
                        params.dataType = 'json';
                    }
                }
            ],
            [
                'responseType',
                (responseType: string, params: RequestOptions<Object>) => {
                    if (responseType == null) {
                        params.responseType = 'text';
                    }
                }
            ],
            [
                'timeout',
                (timeout: number, params: RequestOptions<Object>) => {
                    if (timeout == null) {
                        params.timeout = 60000;
                    }
                }
            ],
            [
                'sslVerify',
                (sslVerify: boolean, params: RequestOptions<Object>) => {
                    if (sslVerify == null) {
                        params.sslVerify = true;
                    }
                }
            ],
            [
                'withCredentials',
                (withCredentials: boolean, params: RequestOptions<Object>) => {
                    if (withCredentials == null) {
                        params.withCredentials = false;
                    }
                }
            ],
            [
                'firstIpv4',
                (firstIpv4: boolean, params: RequestOptions<Object>) => {
                    if (firstIpv4 == null) {
                        params.firstIpv4 = false;
                    }
                }
            ]
        ])
    };
    const API_DOWNLOAD_FILE = 'downloadFile';
    const DownloadFileApiProtocol = new Map<string, ProtocolOptions>([
        [
            'url',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'header',
            {
                type: 'object',
                required: false
            }
        ],
        [
            'timeout',
            {
                type: 'number',
                required: false
            }
        ]
    ]);
    const DownloadFileApiOptions: ApiOptions<DownloadFileOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'url',
                (url: string, params: DownloadFileOptions) => {
                    if (url == null) {
                        throw new Error('url is required');
                    }
                }
            ]
        ])
    };
    const API_UPLOAD_FILE = 'uploadFile';
    const UploadFileApiProtocol = new Map<string, ProtocolOptions>([
        [
            'url',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'filePath',
            {
                type: 'string',
                required: false
            }
        ],
        [
            'name',
            {
                type: 'string',
                required: false
            }
        ],
        [
            'header',
            {
                type: 'object',
                required: false
            }
        ],
        [
            'formData',
            {
                type: 'object',
                required: false
            }
        ],
        [
            'timeout',
            {
                type: 'number',
                required: false
            }
        ]
    ]);
    const UploadFileApiOptions: ApiOptions<UploadFileOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'url',
                (url: string, params: UploadFileOptions) => {
                    if (url == null) {
                        throw new Error('url is required');
                    }
                }
            ],
            [
                'name',
                (name: string, params: UploadFileOptions) => {
                    if (name == null) {
                        params.name = 'file';
                    }
                }
            ]
        ])
    };
    const API_CONFIG_MTLS = 'configMTLS';
    const ConfigMTLSApiProtocol = new Map<string, ProtocolOptions>([
        [
            'certificates',
            {
                type: 'array',
                required: true
            }
        ]
    ]);
    const ConfigMTLSApiOptions: ApiOptions<ConfigMTLSOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'certificates',
                (certificates: (Certificate[]) | null = null) => {
                    if (!certificates || certificates.some((item) => typeof item.host !== 'string')) {
                        return '参数 certificates 配置错误，请确认后重试';
                    }
                    return undefined;
                }
            ]
        ])
    };
    const needsEncoding = (str: string) => {
        const decoded = decodeURIComponent(str);
        if (decoded !== str) {
            if (encodeURIComponent(decoded) === str) {
                return false;
            }
        }
        return encodeURIComponent(decoded) !== decoded;
    };
    const parseUrl = (url: string) => {
        try {
            const urlObj = harmonyUrl.URL.parseURL(url);
            urlObj.params.forEach((value, key) => {
                if (needsEncoding(value)) {
                    urlObj.params.set(key, value);
                }
            });
            return urlObj.toString();
        }
        catch (error) {
            return url;
        }
    };
    const certificates: Certificate[] = [];
    const getCertType = (certPath: string): http.CertType => {
        const certExt = certPath.split('.').pop();
        switch (certExt) {
            case 'p12':
                return http.CertType.P12;
            case 'pem':
                return http.CertType.PEM;
            default:
                return http.CertType.PEM;
        }
    };
    const getClientCertificate = (url: string): http.ClientCert | undefined => {
        if (certificates.length === 0)
            return undefined;
        const urlObj = harmonyUrl.URL.parseURL(url);
        const cert = certificates.find((certificate) => certificate.host === urlObj.host);
        if (cert) {
            return {
                certType: getCertType(cert.client!),
                certPath: getRealPath__6(cert.client!),
                keyPath: cert.keyPath ?? '',
                keyPassword: cert.clientPassword
            } as http.ClientCert;
        }
        return undefined;
    };
    const getCookieSync = (url: string): string => {
        return webview.WebCookieManager.fetchCookieSync(url);
    };
    const setCookieSync = (url: string, cookies: string[]): void => {
        cookies.forEach((cookie) => {
            try {
                webview.WebCookieManager.configCookieSync(url, cookie);
            }
            catch (error) { }
        });
        webview.WebCookieManager.saveCookieAsync();
    };
    class RequestTask__1 implements RequestTask {
        __v_skip: boolean = true;
        private _requestTask: IRequestTask;
        private _requestOnChunkReceiveCallbackId: number = 0;
        private _requestOnChunkReceiveCallbacks: Map<number, RequestTaskOnChunkReceivedCallback> = new Map();
        private _requestOnHeadersReceiveCallbackId: number = 0;
        private _requestOnHeadersReceiveCallbacks: Map<number, RequestTaskOnHeadersReceivedCallback> = new Map();
        constructor(requestTask: IRequestTask) {
            this._requestTask = requestTask;
        }
        abort() {
            this._requestTask.abort();
        }
        onChunkReceived(callback: RequestTaskOnChunkReceivedCallback) {
            this._requestTask.onChunkReceived(callback);
            this._requestOnChunkReceiveCallbackId++;
            this._requestOnChunkReceiveCallbacks.set(this._requestOnChunkReceiveCallbackId, callback);
            return this._requestOnChunkReceiveCallbackId;
        }
        offChunkReceived(callbackId: RequestTaskOnChunkReceivedCallback | number | null = null) {
            if (callbackId === undefined || callbackId === null) {
                this._requestTask.offChunkReceived();
                this._requestOnChunkReceiveCallbacks.clear();
                return;
            }
            if (typeof callbackId === 'function') {
                this._requestOnChunkReceiveCallbacks.forEach((callback, id) => {
                    if (callback === callbackId) {
                        this._requestOnChunkReceiveCallbacks.delete(id);
                        this._requestTask.offChunkReceived(callback);
                        return;
                    }
                });
                return;
            }
            const callback = this._requestOnChunkReceiveCallbacks.get(callbackId);
            if (!callback) {
                return;
            }
            this._requestOnChunkReceiveCallbacks.delete(callbackId);
            this._requestTask.offChunkReceived(callback);
        }
        onHeadersReceived(callback: RequestTaskOnHeadersReceivedCallback) {
            this._requestTask.onHeadersReceived(callback);
            this._requestOnHeadersReceiveCallbackId++;
            this._requestOnHeadersReceiveCallbacks.set(this._requestOnHeadersReceiveCallbackId, callback);
            return this._requestOnHeadersReceiveCallbackId;
        }
        offHeadersReceived(callbackId: RequestTaskOnHeadersReceivedCallback | number | null = null) {
            if (callbackId === undefined || callbackId === null) {
                this._requestTask.offHeadersReceived();
                this._requestOnHeadersReceiveCallbacks.clear();
                return;
            }
            if (typeof callbackId === 'function') {
                this._requestOnHeadersReceiveCallbacks.forEach((callback, id) => {
                    if (callback === callbackId) {
                        this._requestOnHeadersReceiveCallbacks.delete(id);
                        this._requestTask.offHeadersReceived(callback);
                        return;
                    }
                });
                return;
            }
            const callback = this._requestOnHeadersReceiveCallbacks.get(callbackId);
            if (!callback) {
                return;
            }
            this._requestOnHeadersReceiveCallbacks.delete(callbackId);
            this._requestTask.offHeadersReceived(callback);
        }
    }
    const stringifyQuery = (url: string, data: UTSJSONObject): string => {
        let newUrl = url;
        let str = url.split('#');
        let hash = '';
        if (str.length > 1) {
            hash = str[1];
        }
        str = str[0].split('?');
        let query = '';
        if (str.length > 1) {
            query = str[1];
        }
        newUrl = str[0];
        const queryObj = new UTSJSONObject({});
        if (query.length > 0) {
            const pairs = query.split('&');
            pairs.forEach((item, _) => {
                const temp = item.split('=');
                if (temp.length > 1) {
                    queryObj[temp[0]] = temp[1];
                }
            });
        }
        const dataKeys = Object.keys(data);
        dataKeys.forEach((key) => {
            let value: object = data[key];
            let encodeKey = encodeURIComponent(key)!;
            if (value instanceof UTSJSONObject || value instanceof Array) {
                queryObj[encodeKey] = encodeURIComponent(JSON.stringify(value))!;
            }
            else {
                queryObj[encodeKey] = encodeURIComponent("" + value)!;
            }
        });
        let queryStr = "";
        const queryKeys = Object.keys(queryObj);
        queryKeys.forEach((key, index) => {
            if (index > 0) {
                queryStr += "&";
            }
            queryStr += key + "=" + queryObj[key];
        });
        if (queryStr.length > 0) {
            newUrl += "?" + queryStr;
        }
        if (hash.length > 0) {
            newUrl += "#" + hash;
        }
        return newUrl;
    };
    const request = defineTaskApi<RequestOptions<Object>, RequestSuccess<Object>, RequestTask>(API_REQUEST, (args: RequestOptions<Object>, exec: ApiExecutor<RequestSuccess<Object>>) => {
        let header = args.header, method = args.method, dataType = args.dataType, timeout = args.timeout, url = args.url, responseType = args.responseType;
        let data: any = args.data;
        header = header || {} as any;
        if (!header!['Cookie'] && !header!['cookie']) {
            header!['Cookie'] = getCookieSync(url);
        }
        let contentType = '';
        const headers = {} as Record<string, Object>;
        const headerRecord = header as Object as Record<string, string>;
        const headerKeys = Object.keys(headerRecord);
        for (let i = 0; i < headerKeys.length; i++) {
            const name = headerKeys[i];
            if (name.toLowerCase() === 'content-type') {
                contentType = headerRecord[name] as string;
            }
            headers[name.toLowerCase()] = headerRecord[name];
        }
        if (!contentType && method === 'POST') {
            headers['Content-Type'] = 'application/json';
            contentType = 'application/json';
        }
        if (method === 'GET' && data && typeof data === 'object') {
            url = stringifyQuery(url, data);
            data = null;
        }
        else if (method !== 'GET' && contentType && contentType.indexOf('application/json') === 0 && data && typeof data !== 'string') {
            data = JSON.stringify(data);
        }
        else if (method !== 'GET' && contentType && contentType.indexOf('application/x-www-form-urlencoded') === 0 && data && typeof data === 'object') {
            const dataRecord = data as Record<string, Object>;
            data = Object.keys(dataRecord).map((key) => {
                return (encodeURIComponent(key) + '=' + encodeURIComponent(dataRecord[key] as number | string | boolean));
            }).join('&');
        }
        const httpRequest = http__1.createHttp();
        const mp = getCurrentMP__2();
        const userAgent = mp.userAgent.fullUserAgent;
        if (userAgent && headers && !headers!['User-Agent'] && !headers!['user-agent']) {
            headers!['User-Agent'] = userAgent;
        }
        const emitter = new Emitter__2() as IUniRequestEmitter;
        const requestTask: IRequestTask = {
            abort() {
                emitter.off('headersReceive');
                httpRequest.destroy();
                exec.reject('request:fail abort');
            },
            onHeadersReceived(callback: RequestTaskOnHeadersReceivedCallback) {
                emitter.on('headersReceive', callback);
            },
            offHeadersReceived(callback: RequestTaskOnHeadersReceivedCallback | null = null) {
                emitter.off('headersReceive', callback || undefined);
            },
            onChunkReceived(callback: RequestTaskOnChunkReceivedCallback) {
                emitter.on('dataReceive', callback);
            },
            offChunkReceived(callback: RequestTaskOnChunkReceivedCallback | null = null) {
                emitter.off('dataReceive', callback || undefined);
            }
        };
        const realRequestTask = new RequestTask__1(requestTask);
        const destroy = () => {
            emitter.off('headersReceive');
            httpRequest.destroy();
        };
        mp.on('beforeClose', destroy);
        let latestHeaders: Object | null = null;
        let lastUrl = url;
        httpRequest.on('headersReceive', (headers: Object) => {
            latestHeaders = headers;
            const realHeaders = headers as Record<string, string | string[]>;
            const setCookieHeader = realHeaders['set-cookie'] || realHeaders['Set-Cookie'];
            const location = realHeaders['location'] || realHeaders['Location'];
            if (location) {
                lastUrl = location as string;
            }
            if (setCookieHeader) {
                try {
                    setCookieSync(lastUrl, setCookieHeader as string[]);
                }
                catch (error) {
                    console.error('setCookieSync error:', error);
                    console.log('setCookieSync error url:', lastUrl);
                    console.log('setCookieSync error setCookieHeader:', JSON.stringify(setCookieHeader));
                }
            }
        });
        let headersReceiveTriggered = false;
        const bufs = [] as buffer__2.Buffer[];
        httpRequest.on('dataReceive', (data) => {
            if (!headersReceiveTriggered) {
                headersReceiveTriggered = true;
                const headers = new UTSJSONObject({});
                const realHeaders = latestHeaders as Record<string, string | string[]>;
                let cookies = [] as string[];
                if (realHeaders) {
                    const keys = Object.keys(realHeaders);
                    for (let i = 0; i < keys.length; i++) {
                        const key = keys[i];
                        if (key === 'set-cookie' || key === 'Set-Cookie') {
                            const setCookieHeader = realHeaders[key] as string[];
                            for (let i = setCookieHeader.length - 1; i >= 0; i--) {
                                const cookie = setCookieHeader[i];
                                if (setCookieHeader.indexOf(cookie) !== i) {
                                    setCookieHeader.splice(i, 1);
                                }
                            }
                            cookies = setCookieHeader as string[];
                            headers[key] = Array.isArray(setCookieHeader) ? setCookieHeader.join(',') : setCookieHeader;
                        }
                        else {
                            headers[key] = realHeaders[key];
                        }
                    }
                }
                emitter.emit('headersReceive', {
                    header: headers,
                    statusCode: NaN,
                    cookies: cookies
                } as RequestTaskOnHeadersReceivedListenerResult);
            }
            bufs.push(buffer__2.from(data));
            if (args.enableChunked) {
                emitter.emit('dataReceive', {
                    data: data
                } as RequestTaskOnChunkReceivedListenerResult);
            }
        });
        httpRequest.requestInStream(parseUrl(url), {
            header: headers,
            method: (method || 'GET').toUpperCase() as http__1.RequestMethod,
            extraData: data || undefined,
            connectTimeout: timeout ? timeout : undefined,
            readTimeout: timeout ? timeout : undefined,
            clientCert: getClientCertificate(url)
        } as http__1.HttpRequestOptions, (err, statusCode) => {
            if (err) {
                exec.reject(err.message);
            }
            else {
                const responseData = buffer__2.concat(bufs);
                let data: ArrayBuffer | string | object = '';
                if (responseType === 'arraybuffer') {
                    data = responseData.buffer;
                }
                else {
                    data = responseData.toString('utf8');
                    if (dataType === 'json') {
                        try {
                            data = JSON.parse(data as string);
                        }
                        catch (e) { }
                    }
                }
                const headers = latestHeaders as Record<string, string | string[]>;
                const oldCookies = headers ? (headers['Set-Cookie'] || headers['set-cookie'] || []) as string[] : [] as string[];
                let newCookies = oldCookies.join(',');
                if (newCookies) {
                    if (headers['Set-Cookie']) {
                        headers['Set-Cookie'] = newCookies;
                    }
                    else {
                        headers['set-cookie'] = newCookies;
                    }
                }
                exec.resolve({
                    data,
                    statusCode,
                    header: latestHeaders!,
                    cookies: oldCookies
                } as RequestSuccess<Object>);
            }
            httpRequest.off('headersReceive');
            httpRequest.off('dataReceive');
            realRequestTask.offChunkReceived();
            realRequestTask.offHeadersReceived();
            httpRequest.destroy();
            mp.off('beforeClose', destroy);
        });
        return realRequestTask;
    }, RequestApiProtocol, RequestApiOptions) as Request<Object>;
    const lookupExt = (contentType: string): string | undefined => {
        const rawContentType = contentType.split(';')[0].trim().toLowerCase();
        return (UTSHarmony.getExtensionFromMimeType(rawContentType) as string | null) || undefined;
    };
    const lookupContentTypeWithUri = (uri: string): string | undefined => {
        const uriArr = uri.split('.');
        if (uriArr.length <= 1) {
            return undefined;
        }
        const ext = uriArr.pop() as string;
        return (UTSHarmony.getMimeTypeFromExtension(ext) as string | null) || undefined;
    };
    class UploadTask__1 implements UploadTask {
        __v_skip: boolean = true;
        private _uploadTask: IUploadTask;
        constructor(uploadTask: IUploadTask) {
            this._uploadTask = uploadTask;
        }
        abort() {
            this._uploadTask.abort();
        }
        onProgressUpdate(callback: Function) {
            this._uploadTask.onProgressUpdate(callback);
        }
        offProgressUpdate(callback: Function | null = null) {
            this._uploadTask.offProgressUpdate(callback);
        }
        onHeadersReceived(callback: Function) {
            this._uploadTask.onHeadersReceived(callback);
        }
        offHeadersReceived(callback: Function | null = null) {
            this._uploadTask.offHeadersReceived(callback);
        }
    }
    const readFile = (filePath: string): ArrayBuffer => {
        const readFilePath = getRealPath__7(filePath) as string;
        const file = fs__7.openSync(readFilePath, fs__7.OpenMode.READ_ONLY);
        const stat = fs__7.statSync(file.fd);
        const data = new ArrayBuffer(stat.size);
        fs__7.readSync(file.fd, data);
        fs__7.closeSync(file.fd);
        return data;
    };
    const uploadFile = defineTaskApi<UploadFileOptions, UploadFileSuccess, UploadTask>(API_UPLOAD_FILE, (args: UploadFileOptions, exec: ApiExecutor<UploadFileSuccess>) => {
        let url = args.url, timeout = args.timeout, header = args.header, formData = args.formData, files = args.files, filePath = args.filePath, name = args.name;
        header = header || {} as any;
        if (!header!['Cookie'] && !header!['cookie']) {
            header!['Cookie'] = getCookieSync(url);
        }
        const headers = {} as Record<string, Object>;
        if (header) {
            const headerRecord = header as Object as Record<string, string>;
            const headerKeys = Object.keys(headerRecord);
            for (let i = 0; i < headerKeys.length; i++) {
                const name = headerKeys[i];
                headers[name.toLowerCase()] = headerRecord[name];
            }
        }
        headers['Content-Type'] = 'multipart/form-data';
        const multiFormDataList = [] as Array<http__2.MultiFormData>;
        if (formData) {
            const formDataRecord = formData as Object as Record<string, Object>;
            const formDataKeys = Object.keys(formDataRecord);
            for (let i = 0; i < formDataKeys.length; i++) {
                const name = formDataKeys[i];
                multiFormDataList.push({
                    name,
                    contentType: 'text/plain',
                    data: String(formDataRecord[name])
                } as http__2.MultiFormData);
            }
        }
        try {
            if (files && files.length) {
                for (let i = 0; i < files.length; i++) {
                    const _files_i = files[i], name = _files_i.name, uri = _files_i.uri;
                    multiFormDataList.push({
                        name: name || 'file',
                        contentType: lookupContentTypeWithUri(uri) || 'application/octet-stream',
                        remoteFileName: uri.split('/').pop() || 'no-name',
                        data: readFile(uri!)
                    } as http__2.MultiFormData);
                }
            }
            else if (filePath) {
                multiFormDataList.push({
                    name: name || 'file',
                    contentType: lookupContentTypeWithUri(filePath!) || 'application/octet-stream',
                    remoteFileName: filePath.split('/').pop() || 'no-name',
                    data: readFile(filePath!)
                } as http__2.MultiFormData);
            }
        }
        catch (error) {
            exec.reject((error as Error).message);
            return new UploadTask__1({
                abort: () => { },
                onHeadersReceived: (callback: Function) => { },
                offHeadersReceived: (callback: Function) => { },
                onProgressUpdate: (callback: Function) => { },
                offProgressUpdate: (callback: Function) => { }
            } as IUploadTask);
        }
        const httpRequest = http__2.createHttp();
        const mp = getCurrentMP__3();
        const userAgent = mp.userAgent.fullUserAgent;
        if (userAgent && !headers['User-Agent'] && !headers['user-agent']) {
            headers['User-Agent'] = userAgent;
        }
        const emitter = new Emitter__3() as IUniUploadFileEmitter;
        const uploadTask: IUploadTask = {
            abort() {
                emitter.off('headersReceive');
                emitter.off('progress');
                httpRequest.destroy();
            },
            onHeadersReceived(callback: Function) {
                emitter.on('headersReceive', callback);
            },
            offHeadersReceived(callback: Function | null = null) {
                emitter.off('headersReceive', callback);
            },
            onProgressUpdate(callback: Function) {
                emitter.on('progress', callback);
            },
            offProgressUpdate(callback: Function | null = null) {
                emitter.off('progress', callback);
            }
        };
        const destroy = () => {
            emitter.off('headersReceive');
            emitter.off('progress');
            httpRequest.destroy();
        };
        mp.on('beforeClose', destroy);
        let lastUrl = url;
        httpRequest.on('headersReceive', (headers: Object) => {
            const realHeaders = headers as Record<string, string | string[]>;
            const setCookieHeader = realHeaders['set-cookie'] || realHeaders['Set-Cookie'];
            if (setCookieHeader) {
                setCookieSync(lastUrl, setCookieHeader as string[]);
            }
            const location = realHeaders['location'] || realHeaders['Location'];
            if (location) {
                lastUrl = location as string;
            }
        });
        httpRequest.on('dataSendProgress', (ref) => {
            let sendSize = ref.sendSize, totalSize = ref.totalSize;
            emitter.emit('progress', {
                progress: Math.floor((sendSize / totalSize) * 100),
                totalBytesSent: sendSize,
                totalBytesExpectedToSend: totalSize
            } as OnProgressUpdateResult);
        });
        const bufs = [] as buffer__3.Buffer[];
        httpRequest.on('dataReceive', (data) => {
            bufs.push(buffer__3.from(data));
        });
        httpRequest.requestInStream(parseUrl(url), {
            header: headers,
            method: http__2.RequestMethod.POST,
            connectTimeout: timeout ? timeout : undefined,
            readTimeout: timeout ? timeout : undefined,
            multiFormDataList,
            expectDataType: http__2.HttpDataType.STRING,
            clientCert: getClientCertificate(url)
        } as http__2.HttpRequestOptions, (err, statusCode) => {
            if (err) {
                exec.reject(err.message);
            }
            else {
                const responseData = buffer__3.concat(bufs);
                exec.resolve({
                    data: responseData.toString('utf8'),
                    statusCode
                } as UploadFileSuccess);
            }
            httpRequest.off('headersReceive');
            httpRequest.off('dataReceive');
            uploadTask.offHeadersReceived();
            uploadTask.offProgressUpdate();
            httpRequest.destroy();
            mp.off('beforeClose', destroy);
        });
        return new UploadTask__1(uploadTask);
    }, UploadFileApiProtocol, UploadFileApiOptions) as UploadFile;
    const getContentFileName = (contentDisposition: string): string => {
        const contentDispositionFileNameMatches = contentDisposition.match(/filename=['"]?(.*?)(['"]|$)/);
        const contentDispositionFileName = contentDispositionFileNameMatches ? contentDispositionFileNameMatches[1] : '';
        return contentDispositionFileName || '';
    };
    const fileExists__1 = (filePath: string): boolean => {
        try {
            fs__8.statSync(filePath);
            return true;
        }
        catch (error) {
            return false;
        }
    };
    const getDownloadFilePath = (options: GetDownloadFilePathOptions): string => {
        const dirName = options.dirName, fileName = options.fileName, contentType = options.contentType, contentDisposition = options.contentDisposition, url = options.url, downloadPath = options.downloadPath;
        if (dirName && fileName) {
            const realFilePath = dirName + '/' + fileName;
            if (fileExists__1(realFilePath)) {
                fs__8.unlinkSync(realFilePath);
            }
            if (!fileExists__1(dirName)) {
                fs__8.mkdirSync(dirName, true);
            }
            return realFilePath;
        }
        let realDirName = dirName || downloadPath;
        const contentDispositionFileName = getContentFileName(contentDisposition);
        const urlFileName = harmonyUrl__1.URL.parseURL(url).pathname.split('/').pop();
        let realFileName: string = contentDispositionFileName || urlFileName || '';
        if (!realFileName) {
            const ext = lookupExt(contentType) || '';
            const now = Date.now();
            realFileName = ext ? '' + now + '.' + ext : '' + now;
        }
        const lastIndexOfDot = realFileName.lastIndexOf('.');
        const realFileNameExt = realFileName.substring(lastIndexOfDot + 1);
        const realFileNameWithoutExt = realFileName.substring(0, lastIndexOfDot);
        let realFilePath: string = realDirName + '/' + realFileName;
        let number = 1;
        while (fileExists__1(realFilePath)) {
            realFilePath = realDirName + '/' + realFileNameWithoutExt + '(' + number + ').' + realFileNameExt;
            number++;
        }
        if (!fileExists__1(realDirName)) {
            fs__8.mkdirSync(realDirName, true);
        }
        return decodeURIComponent(realFilePath);
    };
    class DownloadTask__1 implements DownloadTask {
        __v_skip: boolean = true;
        private _downloadTask: IDownloadTask;
        constructor(downloadTask: IDownloadTask) {
            this._downloadTask = downloadTask;
        }
        abort() {
            this._downloadTask.abort();
        }
        onProgressUpdate(callback: Function) {
            this._downloadTask.onProgressUpdate(callback);
        }
        offProgressUpdate(callback: Function | null = null) {
            this._downloadTask.offProgressUpdate(callback);
        }
        onHeadersReceived(callback: Function) {
            this._downloadTask.onHeadersReceived(callback);
        }
        offHeadersReceived(callback: Function | null = null) {
            this._downloadTask.offHeadersReceived(callback);
        }
    }
    const downloadFile = defineTaskApi<DownloadFileOptions, DownloadFileSuccess, DownloadTask>(API_DOWNLOAD_FILE, (args: DownloadFileOptions, exec: ApiExecutor<DownloadFileSuccess>) => {
        let url = args.url, timeout = args.timeout, header = args.header, filePath = args.filePath;
        let dirName = '';
        let fileName = '';
        if (filePath) {
            const realPath = getRealPath__8(filePath) as string;
            if (filePath.endsWith('/')) {
                dirName = realPath.endsWith('/') ? realPath.slice(0, -1) : realPath;
            }
            else {
                dirName = realPath.substring(0, realPath.lastIndexOf('/'));
                fileName = realPath.substring(realPath.lastIndexOf('/') + 1);
            }
        }
        header = header || {} as any;
        if (!header!['Cookie'] && !header!['cookie']) {
            header!['Cookie'] = getCookieSync(url);
        }
        const httpRequest = http__3.createHttp();
        const mp = getCurrentMP__4();
        const userAgent = mp.userAgent.fullUserAgent;
        if (userAgent && !header!['User-Agent'] && !header!['user-agent']) {
            header!['User-Agent'] = userAgent;
        }
        const emitter = new Emitter__4() as IUniDownloadFileEmitter;
        const downloadTask: IDownloadTask = {
            abort() {
                emitter.off('headersReceive');
                emitter.off('progress');
                httpRequest.destroy();
            },
            onHeadersReceived(callback: Function) {
                emitter.on('headersReceive', callback);
            },
            offHeadersReceived(callback: Function | null = null) {
                emitter.off('headersReceive', callback);
            },
            onProgressUpdate(callback: Function) {
                emitter.on('progress', callback);
            },
            offProgressUpdate(callback: Function | null = null) {
                emitter.off('progress', callback);
            }
        };
        const destroy = () => {
            downloadTask.abort();
        };
        mp.on('beforeClose', destroy);
        let responseContentType = '';
        let responseContentDisposition = '';
        let lastUrl = url;
        httpRequest.on('headersReceive', (headers: Object) => {
            const realHeaders = headers as Record<string, string | string[]>;
            responseContentType = realHeaders['content-type'] as string || realHeaders['Content-Type'] as string || '';
            responseContentDisposition = realHeaders['content-disposition'] as string || realHeaders['Content-Disposition'] as string || '';
            const setCookieHeader = realHeaders['set-cookie'] || realHeaders['Set-Cookie'];
            if (setCookieHeader) {
                setCookieSync(lastUrl, setCookieHeader as string[]);
            }
            const location = realHeaders['location'] || realHeaders['Location'];
            if (location) {
                lastUrl = location as string;
            }
        });
        httpRequest.on('dataReceiveProgress', (ref) => {
            let receiveSize = ref.receiveSize, totalSize = ref.totalSize;
            emitter.emit('progress', {
                progress: Math.floor((receiveSize / totalSize) * 100),
                totalBytesWritten: receiveSize,
                totalBytesExpectedToWrite: totalSize
            } as OnProgressDownloadResult);
        });
        const CACHE_PATH = getEnv__6().CACHE_PATH as string;
        const downloadPath = CACHE_PATH + '/uni-download';
        if (!fs__8.accessSync(downloadPath)) {
            fs__8.mkdirSync(downloadPath, true);
        }
        let stream: fs__8.Stream;
        let tempFilePath = '';
        let writePromise = Promise.resolve(0);
        const queueWrite = async (data: ArrayBuffer): Promise<number> => {
            writePromise = writePromise.then(async (total) => {
                const length = await stream.write(data);
                return total + length;
            });
            return writePromise;
        };
        httpRequest.on('dataReceive', (data) => {
            if (!stream) {
                tempFilePath = getDownloadFilePath({
                    dirName,
                    fileName,
                    contentType: responseContentType,
                    contentDisposition: responseContentDisposition,
                    url,
                    downloadPath
                } as GetDownloadFilePathOptions);
                try {
                    stream = fs__8.createStreamSync(tempFilePath, 'w+');
                }
                catch (error) {
                    exec.reject((error as BusinessError__12).message);
                }
            }
            queueWrite(data);
        });
        httpRequest.requestInStream(parseUrl(url), {
            header: header ? header : {} as any,
            method: http__3.RequestMethod.GET,
            connectTimeout: timeout ? timeout : undefined,
            readTimeout: timeout ? timeout : undefined,
            clientCert: getClientCertificate(url)
        } as http__3.HttpRequestOptions, (err, statusCode) => {
            let finishPromise: Promise<void> = Promise.resolve();
            if (err) {
                exec.reject(err.message);
            }
            else {
                finishPromise = writePromise.then(async () => {
                    await stream.flush();
                    await stream.close();
                    exec.resolve({
                        tempFilePath,
                        statusCode
                    } as DownloadFileSuccess);
                }).catch((err: Error) => {
                    exec.reject(err.message);
                });
            }
            finishPromise.then(() => {
                httpRequest.off('headersReceive');
                httpRequest.off('dataReceive');
                downloadTask.offHeadersReceived();
                downloadTask.offProgressUpdate();
                httpRequest.destroy();
                mp.off('beforeClose', destroy);
            });
        });
        return new DownloadTask__1(downloadTask);
    }, DownloadFileApiProtocol, DownloadFileApiOptions) as DownloadFile;
    const configMTLS: ConfigMTLS = defineAsyncApi<ConfigMTLSOptions, ConfigMTLSSuccess>(API_CONFIG_MTLS, (args: ConfigMTLSOptions, executor: ApiExecutor<ConfigMTLSSuccess>) => {
        try {
            args.certificates.forEach((certificate) => {
                const certHosts = certificates.map((cert) => cert.host);
                const certHostIndex = certHosts.indexOf(certificate.host);
                if (certHostIndex > -1) {
                    certificates.splice(certHostIndex, 1);
                }
                certificates.push(certificate);
            });
            executor.resolve();
        }
        catch (error) {
            executor.reject((error as BusinessError__13).message);
        }
    }, ConfigMTLSApiProtocol, ConfigMTLSApiOptions) as ConfigMTLS;
    const API_LOGIN = 'login';
    const LoginApiProtocol = new Map<string, ProtocolOptions>([
        [
            'provider',
            {
                type: 'string'
            }
        ],
        [
            'timeout',
            {
                type: 'number'
            }
        ]
    ]);
    const API_GET_USER_INFO = 'getUserInfo';
    const GetUserInfoApiProtocol = new Map<string, ProtocolOptions>([
        [
            'provider',
            {
                type: 'string'
            }
        ],
        [
            'timeout',
            {
                type: 'number'
            }
        ]
    ]);
    const SERVICE = 'oauth';
    const PROVIDER = 'huawei';
    const login: Login = defineAsyncApi<LoginOptions, LoginSuccess>(API_LOGIN, (args: LoginOptions, executor: ApiExecutor<LoginSuccess>) => {
        const provider = getUniProvider<UniOAuthProvider>(SERVICE, args.provider ?? PROVIDER);
        if (!provider) {
            executor.reject('Provider not found.');
            return;
        }
        provider.login({
            provider: args.provider,
            scopes: args.scopes,
            timeout: args.timeout,
            onlyAuthorize: args.onlyAuthorize,
            success(res) {
                executor.resolve(res);
            },
            fail(err) {
                executor.reject(err.errMsg);
            }
        } as LoginOptions);
    }, LoginApiProtocol) as Login;
    const getUserInfo: GetUserInfo = defineAsyncApi<GetUserInfoOptions, GetUserInfoSuccess>(API_GET_USER_INFO, (args: GetUserInfoOptions, executor: ApiExecutor<GetUserInfoSuccess>) => {
        const provider = getUniProvider<UniOAuthProvider>(SERVICE, args.provider ?? PROVIDER);
        if (!provider) {
            executor.reject('Provider not found.');
            return;
        }
        provider.getUserInfo({
            provider: args.provider,
            withCredentials: args.withCredentials,
            timeout: args.timeout,
            lang: args.lang,
            success(res) {
                executor.resolve(res);
            },
            fail(err) {
                executor.reject(err.errMsg);
            }
        } as GetUserInfoOptions);
    }, GetUserInfoApiProtocol) as GetUserInfo;
    const API_OPEN_APP_AUTHORIZE_SETTING = 'openAppAuthorizeSetting';
    const openAppAuthorizeSetting: OpenAppAuthorizeSetting = defineAsyncApi<OpenAppAuthorizeSettingOptions, OpenAppAuthorizeSettingSuccess>(API_OPEN_APP_AUTHORIZE_SETTING, (options: OpenAppAuthorizeSettingOptions, exec: ApiExecutor<OpenAppAuthorizeSettingSuccess>) => {
        const want: Want = {
            bundleName: 'com.huawei.hmos.settings',
            abilityName: 'com.huawei.hmos.settings.MainAbility',
            uri: 'application_info_entry',
            parameters: {
                pushParams: bundleManager__2.getBundleInfoForSelfSync(bundleManager__2.BundleFlag.GET_BUNDLE_INFO_DEFAULT).name
            }
        } as Want;
        const context = UTSHarmony.getUIAbilityContext() as common__1.UIAbilityContext;
        context.startAbility(want).then(() => {
            exec.resolve({
                errMsg: ''
            } as OpenAppAuthorizeSettingSuccess);
        }, (err: Error) => {
            exec.reject(err.message);
        });
    }) as OpenAppAuthorizeSetting;
    const API_OPEN_DOCUMENT = 'openDocument';
    const getContentType = (filePath: string, fileType: string | null = null): string | void => {
        const extension = fileType || filePath.split('.').pop();
        if (!extension) {
            return;
        }
        const typeId = uniformTypeDescriptor__1.getUniformDataTypeByFilenameExtension('.' + extension);
        const typeObj = uniformTypeDescriptor__1.getTypeDescriptor(typeId);
        const mimeTypes = typeObj.mimeTypes;
        return mimeTypes[0];
    };
    const fileExists__2 = (filePath: string): boolean => {
        try {
            fs__9.statSync(filePath);
            return true;
        }
        catch (error) {
            return false;
        }
    };
    class ErrorWithCode extends Error {
        code: number;
        constructor(message: string, code: number) {
            super(message);
            this.name = 'ErrorWithCode';
            this.code = code;
        }
    }
    const _openDocument = async (options: OpenDocumentOptions): Promise<OpenDocumentSuccess> => {
        const filePath = options.filePath;
        let realPath = UTSHarmony.convert2AbsFullPath(filePath);
        let fileContentType: string | undefined = undefined;
        if (options.fileType) {
            fileContentType = (getContentType(filePath, options.fileType) || undefined) as string | undefined;
            if (!fileContentType) {
                throw new ErrorWithCode('file type not supported', 1300603);
            }
        }
        if (realPath.indexOf('/') === 0) {
            if (!fileExists__2(realPath)) {
                throw new ErrorWithCode('file not exists', 1300602);
            }
        }
        const fileName = filePath.split('/').pop();
        const resourceDir = getContext().resourceDir;
        if (realPath.indexOf(resourceDir + '/') > -1) {
            const saveMediaCachePath = getEnv__7().TEMP_PATH + '/openDocumentCache';
            if (!fileExists__2(saveMediaCachePath)) {
                fs__9.mkdirSync(saveMediaCachePath, true);
            }
            const cachedFileName = saveMediaCachePath + '/' + fileName;
            const srcFile = await fs__9.open(realPath, fs__9.OpenMode.READ_ONLY);
            if (fileExists__2(cachedFileName)) {
                await fs__9.unlink(cachedFileName);
            }
            const destFile = await fs__9.open(saveMediaCachePath + '/' + fileName, fs__9.OpenMode.WRITE_ONLY | fs__9.OpenMode.CREATE);
            await fs__9.copyFile(srcFile.fd, destFile.fd);
            await fs__9.close(srcFile);
            await fs__9.close(destFile);
            realPath = cachedFileName;
        }
        const uri = fileUri__2.getUriFromPath(realPath);
        const want: Want__1 = {
            flags: wantConstant.Flags.FLAG_AUTH_WRITE_URI_PERMISSION | wantConstant.Flags.FLAG_AUTH_READ_URI_PERMISSION | wantConstant.Flags.FLAG_AUTH_PERSISTABLE_URI_PERMISSION,
            action: 'ohos.want.action.viewData',
            uri: uri,
            type: fileContentType
        };
        const abilityContext = UTSHarmony.getUIAbilityContext() as common__2.UIAbilityContext;
        await abilityContext.startAbility(want);
        return {} as OpenDocumentSuccess;
    };
    const openDocument: OpenDocument = defineAsyncApi<OpenDocumentOptions, OpenDocumentSuccess>(API_OPEN_DOCUMENT, (options: OpenDocumentOptions, exec: ApiExecutor<OpenDocumentSuccess>) => {
        _openDocument(options).then(() => {
            exec.resolve({} as OpenDocumentSuccess);
        }, (err: Error) => {
            exec.reject(err.message, {
                errCode: err instanceof ErrorWithCode ? err.code : 1300604
            } as ApiError);
        });
    }) as OpenDocument;
    const RequestPaymentUniErrors: Map<RequestPaymentErrorCode, string> = new Map([
        [
            700600,
            'The payment result is unknown (it may have been successfully paid). Please check the payment status of the order in the merchant order list.'
        ],
        [
            701100,
            'Order payment failure.'
        ],
        [
            701110,
            'Repeat the request.'
        ],
        [
            700601,
            'The user canceled midway.'
        ],
        [
            700602,
            'Network connection error.'
        ],
        [
            700603,
            'Payment result unknown (may have been successfully paid), please check the payment status of the order in the merchant order list.'
        ],
        [
            700607,
            'Payment not completed.'
        ],
        [
            700608,
            'Parameter error.'
        ],
        [
            700000,
            'Other payment errors.'
        ],
        [
            700604,
            'Wechat is not installed.'
        ],
        [
            700605,
            'Failed to get provider.'
        ],
        [
            700800,
            'URL Scheme is not configured.'
        ],
        [
            700801,
            'Universal Link is not configured.'
        ]
    ]);
    const API_REQUEST_PAYMENT = 'requestPayment';
    const requestPayment: RequestPayment = defineAsyncApi<RequestPaymentOptions, RequestPaymentSuccess>(API_REQUEST_PAYMENT, (options: RequestPaymentOptions, exec: ApiExecutor<RequestPaymentSuccess>): void => {
        const provider = getUniProvider<UniPaymentProvider>('payment', options.provider);
        if (!provider) {
            exec.reject('Provider not found.');
            return;
        }
        provider.requestPayment({
            orderInfo: options.orderInfo,
            success: (result: RequestPaymentSuccess) => {
                exec.resolve(result);
            },
            fail: (error: RequestPaymentFail) => {
                const errMsg = RequestPaymentUniErrors.get(error.errCode) ?? "";
                exec.reject(errMsg, {
                    errCode: error.errCode
                } as ApiError);
            }
        } as RequestPaymentOptions);
    }) as RequestPayment;
    const API_SHOW_TOAST = 'showToast';
    const ShowToastProtocol = new Map<string, ProtocolOptions>([
        [
            'title',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'duration',
            {
                type: 'number'
            }
        ]
    ]);
    const ShowToastApiOptions: ApiOptions<ShowToastOptions> = {
        formatArgs: new Map<string, Function | string | number>([
            [
                "title",
                ""
            ],
            [
                "duration",
                1500
            ]
        ])
    };
    const API_HIDE_TOAST = 'hideToast';
    const PRIMARY_COLOR = '#007aff';
    const API_SHOW_MODAL = 'showModal';
    const ShowModalProtocol = new Map<string, ProtocolOptions>([
        [
            "title",
            {
                type: "string"
            }
        ],
        [
            "content",
            {
                type: "string"
            }
        ],
        [
            "showCancel",
            {
                type: "boolean"
            }
        ],
        [
            "cancelText",
            {
                type: "string"
            }
        ],
        [
            "cancelColor",
            {
                type: "string"
            }
        ],
        [
            "confirmText",
            {
                type: "string"
            }
        ],
        [
            "confirmColor",
            {
                type: "string"
            }
        ]
    ]);
    const ShowModalApiOptions: ApiOptions<ShowModalOptions> = {
        formatArgs: new Map<string, Function | string | boolean>([
            [
                "title",
                ""
            ],
            [
                "content",
                ""
            ],
            [
                "placeholderText",
                ""
            ],
            [
                "showCancel",
                true
            ],
            [
                "editable",
                false
            ],
            [
                "cancelColor",
                "#000000"
            ],
            [
                "confirmColor",
                PRIMARY_COLOR
            ]
        ])
    };
    const API_SHOW_ACTION_SHEET = 'showActionSheet';
    const ShowActionSheetProtocol = new Map<string, ProtocolOptions>([
        [
            "title",
            {
                type: "string"
            }
        ],
        [
            "itemList",
            {
                type: "array",
                required: true
            }
        ],
        [
            "itemColor",
            {
                type: "string"
            }
        ]
    ]);
    const ShowActionSheetApiOptions: ApiOptions<ShowActionSheetOptions> = {
        formatArgs: new Map<string, string>([
            [
                "itemColor",
                "#000000"
            ]
        ])
    };
    const API_SHOW_LOADING = 'showLoading';
    const ShowLoadingProtocol = new Map<string, ProtocolOptions>([
        [
            'title',
            {
                type: 'string'
            }
        ],
        [
            'mask',
            {
                type: 'boolean'
            }
        ]
    ]);
    const ShowLoadingApiOptions: ApiOptions<ShowLoadingOptions> = {
        formatArgs: new Map<string, Function | string | boolean>([
            [
                "title",
                ""
            ],
            [
                "mask",
                false
            ]
        ])
    };
    const API_HIDE_LOADING = 'hideLoading';
    const showToast: ShowToast = defineAsyncApi<ShowToastOptions, ShowToastSuccess>(API_SHOW_TOAST, (options: ShowToastOptions, res: ApiExecutor<ShowToastSuccess>) => {
        try {
            const showToastOptions: promptAction__1.ShowToastOptions = {
                message: options.title,
                duration: options.duration!,
                alignment: Alignment.Center
            };
            if (options.position) {
                switch (options.position) {
                    case 'top':
                        showToastOptions.alignment = Alignment.Top;
                        break;
                    case 'bottom':
                        showToastOptions.alignment = Alignment.Bottom;
                        break;
                }
            }
            const window = UTSHarmony.getCurrentWindow();
            window.getUIContext().getPromptAction().showToast(showToastOptions);
            res.resolve({} as ShowToastSuccess);
        }
        catch (error) {
            let message = (error as BusinessError__14).message;
            res.reject(message);
        }
    }, ShowToastProtocol, ShowToastApiOptions) as ShowToast;
    const hideToast: HideToast = defineAsyncApi(API_HIDE_TOAST, (_, res: ApiExecutor<Object>) => { }) as HideToast;
    const showModal: ShowModal = defineAsyncApi<ShowModalOptions, ShowModalSuccess>(API_SHOW_MODAL, async (args: ShowModalOptions, res: ApiExecutor<ShowModalSuccess>) => {
        const modalRes = await new Promise<ShowModalSuccess>((resolve, reject) => {
            const confirmButton: AlertDialogButtonOptions = {
                value: args.confirmText ?? '确定',
                fontColor: args.confirmColor! as string,
                action: () => {
                    resolve({
                        "confirm": true
                    } as ShowModalSuccess);
                }
            };
            const cancelButton: AlertDialogButtonOptions = {
                value: args.cancelText ?? '取消',
                fontColor: (args.cancelColor ?? '#000000') as string,
                action: () => {
                    resolve({
                        "cancel": true
                    } as ShowModalSuccess);
                }
            };
            const buttons: Array<AlertDialogButtonOptions> = [];
            if (args.showCancel) {
                buttons.push(cancelButton);
            }
            buttons.push(confirmButton);
            const window = UTSHarmony.getCurrentWindow();
            window.getUIContext().showAlertDialog({
                title: args.title ?? '',
                message: args.content ?? '',
                autoCancel: false,
                alignment: DialogAlignment.Center,
                buttons,
                cancel: () => {
                    resolve({
                        'cancel': true
                    } as ShowModalSuccess);
                }
            } as AlertDialogParamWithOptions);
        });
        if (modalRes.confirm) {
            modalRes.cancel = false;
        }
        if (modalRes.cancel) {
            modalRes.confirm = false;
        }
        modalRes.content = null;
        res.resolve(modalRes as ShowModalSuccess);
    }, ShowModalProtocol, ShowModalApiOptions) as ShowModal;
    const showActionSheet: ShowActionSheet = defineAsyncApi<ShowActionSheetOptions, ShowActionSheetSuccess>(API_SHOW_ACTION_SHEET, async (options: ShowActionSheetOptions, res: ApiExecutor<ShowActionSheetSuccess>) => {
        const actionItemList = options.itemList.filter(Boolean);
        if (actionItemList.length === 0) {
            return;
        }
        type ActionMenuButtons = [
            promptAction__2.Button,
            promptAction__2.Button?,
            promptAction__2.Button?,
            promptAction__2.Button?,
            promptAction__2.Button?,
            promptAction__2.Button?
        ];
        const actionMenuButtons: ActionMenuButtons = [
            {
                text: actionItemList[0],
                color: options.itemColor!
            }
        ];
        actionItemList.slice(1).forEach((item) => {
            actionMenuButtons.push({
                text: item,
                color: options.itemColor!
            } as promptAction__2.Button);
        });
        const window = UTSHarmony.getCurrentWindow();
        window.getUIContext().getPromptAction().showActionMenu({
            title: options.title,
            buttons: actionMenuButtons
        } as promptAction__2.ActionMenuOptions).then((showACtionSheetRes) => {
            res.resolve({
                tapIndex: showACtionSheetRes.index
            } as ShowActionSheetSuccess);
        }).catch((e: Error) => {
            if (e.message === 'cancel') {
                res.reject('cancel');
                return;
            }
            res.reject(e.message);
        });
    }, ShowActionSheetProtocol, ShowActionSheetApiOptions) as ShowActionSheet;
    const showLoading: ShowLoading = defineAsyncApi<ShowLoadingOptions, ShowLoadingSuccess>(API_SHOW_LOADING, async (options: ShowLoadingOptions, exec: ApiExecutor<ShowLoadingSuccess>) => {
        const window = UTSHarmony.getCurrentWindow();
        const uiContext = window.getUIContext();
        showLoadingNative(uiContext, {
            title: options.title,
            mask: options.mask
        } as ShowLoadingOptionsNative);
        exec.resolve({} as ShowLoadingSuccess);
    }, ShowLoadingProtocol, ShowLoadingApiOptions) as ShowLoading;
    const hideLoading: HideLoading = defineAsyncApi<IHideLoadingOptions, IHideLoadingSuccess>(API_HIDE_LOADING, (options: IHideLoadingOptions, exec: ApiExecutor<IHideLoadingSuccess>) => {
        const window = UTSHarmony.getCurrentWindow();
        const uiContext = window.getUIContext();
        hideLoadingNative(uiContext);
        exec.resolve({} as IHideLoadingSuccess);
    }) as HideLoading;
    const API_START_PULL_DOWN_REFRESH = 'startPullDownRefresh';
    const API_STOP_PULL_DOWN_REFRESH = 'stopPullDownRefresh';
    const startPullDownRefresh = defineAsyncApi<StartPullDownRefreshOptions, StartPullDownRefreshSuccess>(API_START_PULL_DOWN_REFRESH, (_, res) => {
        internalStartPullDownRefresh();
        res.resolve();
    }) as StartPullDownRefresh;
    const stopPullDownRefresh = defineSyncApi<void>(API_STOP_PULL_DOWN_REFRESH, () => {
        internalStopPullDownRefresh();
    }) as StopPullDownRefresh;
    const API_GET_RECORDER_MANAGER = 'getRecorderManager';
    const callbacks: Callbacks = {
        pause: undefined,
        resume: undefined,
        start: undefined,
        stop: undefined,
        error: undefined,
        frameRecorded: undefined,
        interruptionBegin: undefined,
        interruptionEnd: undefined
    };
    const setRecordStateCallback = (state: RecorderState, cb: Function | ErrorCb) => {
        switch (state) {
            case 'pause':
                callbacks.pause = cb;
                break;
            case 'resume':
                callbacks.resume = cb;
                break;
            case 'start':
                callbacks.start = cb;
                break;
            case 'stop':
                callbacks.stop = cb;
                break;
            case 'error':
                callbacks.error = cb as ErrorCb;
                break;
            case 'frameRecorded':
                callbacks.frameRecorded = cb;
                break;
            case 'interruptionBegin':
                callbacks.interruptionBegin = cb;
                break;
            case 'interruptionEnd':
                callbacks.interruptionEnd = cb;
                break;
        }
    };
    const onRecorderStateChange = (state: RecorderState, res: StateChangeRes | IRecorderManagerFail | null = null): void => {
        switch (state) {
            case 'pause':
                return callbacks.pause?.(res);
            case 'resume':
                return callbacks.resume?.(res);
            case 'start':
                return callbacks.start?.(res);
            case 'stop':
                return callbacks.stop?.(res);
            case 'error':
                return callbacks.error?.(res as IRecorderManagerFail);
            case 'frameRecorded':
                return callbacks.frameRecorded?.(res);
            case 'interruptionBegin':
                return callbacks.interruptionBegin?.(res);
            case 'interruptionEnd':
                return callbacks.interruptionEnd?.(res);
        }
    };
    const createFile = (supportFormats: string[], format: string, defaultExt: string) => {
        const TEMP_PATH = getEnv__8().TEMP_PATH as string;
        const filePath = `${TEMP_PATH}/uni-recorder/`;
        if (!fileIo__4.accessSync(filePath)) {
            fileIo__4.mkdirSync(filePath, true);
        }
        const fileName = `${Date.now()}.${supportFormats.includes(format ?? '') ? format?.toLocaleLowerCase() : defaultExt}`;
        const file: fileIo__4.File = fileIo__4.openSync(`${filePath}${fileName}`, fileIo__4.OpenMode.READ_WRITE | fileIo__4.OpenMode.CREATE);
        return file;
    };
    const transformErrorCode__3 = (errCode: number): RecorderManagerErrorCode => {
        switch (errCode) {
            case 201:
                return 1107601;
            case 401:
                return 1107606;
            case 5400106:
                return 1107605;
            case 5400107:
                return 1107607;
        }
        return errCode as RecorderManagerErrorCode;
    };
    const RecorderManagerUniErrorSubject = 'uni-recorder';
    const RecorderManagerUniErrors: Map<RecorderManagerErrorCode, string> = new Map([
        [
            1107601,
            'No microphone permissions.'
        ],
        [
            1107602,
            'This sample rate is not supported.'
        ],
        [
            1107603,
            'The sample rate does not match the encoding bitrate.'
        ],
        [
            1107604,
            'Failed to start.'
        ],
        [
            1107605,
            'This audio format is not supported.'
        ],
        [
            1107606,
            'Other errors.'
        ],
        [
            1107607,
            'Audio interrupted.'
        ],
        [
            1107608,
            'Audio is recording.'
        ]
    ]);
    class RecorderManagerFailImpl extends UniError implements IRecorderManagerFail {
        errCode: RecorderManagerErrorCode;
        constructor(errCode: RecorderManagerErrorCode, errMsg: string = '') {
            super();
            this.errSubject = RecorderManagerUniErrorSubject;
            this.errCode = errCode;
            this.errMsg = errMsg != "" ? errMsg : (RecorderManagerUniErrors.get(errCode) ?? errMsg);
        }
    }
    const supportFormats: Array<SupportFormat> = [
        'aac',
        'mp3',
        'm4a',
        'wav'
    ];
    const getAudioCodec = (format: SupportFormat): media__3.CodecMimeType => {
        switch (format) {
            case 'aac':
                return media__3.CodecMimeType.AUDIO_AAC;
            case 'mp3':
                return media__3.CodecMimeType.AUDIO_MP3;
            case 'm4a':
                return media__3.CodecMimeType.AUDIO_AAC;
            case 'wav':
                return media__3.CodecMimeType.AUDIO_G711MU;
            default:
                return media__3.CodecMimeType.AUDIO_AAC;
        }
    };
    const getFileFormat = (format: SupportFormat): media__3.ContainerFormatType => {
        switch (format) {
            case 'aac':
                return media__3.ContainerFormatType.CFT_MPEG_4A;
            case 'mp3':
                return media__3.ContainerFormatType.CFT_MP3;
            case 'm4a':
                return media__3.ContainerFormatType.CFT_MPEG_4A;
            case 'wav':
                return media__3.ContainerFormatType.CFT_WAV;
            default:
                return media__3.ContainerFormatType.CFT_MPEG_4A;
        }
    };
    class AVRecorder implements RecorderManager {
        private avRecorder?: media__3.AVRecorder;
        private isFirstStart: boolean = true;
        constructor() { }
        private onStateChange(file: fileIo__5.File) {
            if (this.avRecorder) {
                this.avRecorder.on('stateChange', async (state, reason) => {
                    switch (state) {
                        case 'idle':
                            this.isFirstStart = true;
                            break;
                        case 'started':
                            if (this.isFirstStart) {
                                this.isFirstStart = false;
                                onRecorderStateChange('start');
                            }
                            else {
                                if (reason === media__3.StateChangeReason.BACKGROUND) {
                                    onRecorderStateChange('interruptionEnd');
                                }
                                onRecorderStateChange('resume');
                            }
                            break;
                        case 'paused':
                            if (reason === media__3.StateChangeReason.BACKGROUND) {
                                onRecorderStateChange('interruptionBegin');
                            }
                            onRecorderStateChange('pause');
                            break;
                        case 'stopped':
                            onRecorderStateChange('stop', {
                                tempFilePath: file.path
                            } as StateChangeRes);
                            fileIo__5.closeSync(file);
                            break;
                    }
                });
                this.avRecorder.on('error', (err: BusinessError__15) => {
                    onRecorderStateChange('error', new RecorderManagerFailImpl(transformErrorCode__3(err.code), err.message) as IRecorderManagerFail);
                });
            }
        }
        private async release() {
            if (this.avRecorder !== undefined) {
                await this.avRecorder.reset();
                await this.avRecorder.release();
                this.avRecorder = undefined;
            }
        }
        async start(options: RecorderManagerStartOptions): Promise<void> {
            if (this.avRecorder !== undefined) {
                await this.release();
            }
            this.avRecorder = await media__3.createAVRecorder();
            const _options_sampleRate = options.sampleRate, sampleRate = _options_sampleRate == null ? 8000 : _options_sampleRate, _options_numberOfChannels = options.numberOfChannels, numberOfChannels = _options_numberOfChannels == null ? 2 : _options_numberOfChannels, _options_encodeBitRate = options.encodeBitRate, encodeBitRate = _options_encodeBitRate == null ? 48000 : _options_encodeBitRate, _options_duration = options.duration, duration = _options_duration == null ? 60000 : _options_duration, _options_format = options.format, format = _options_format == null ? 'aac' : _options_format;
            const file = createFile(supportFormats, format!, 'aac');
            this.onStateChange(file);
            const audioProfile: media__3.AVRecorderProfile = {
                audioBitrate: format === 'wav' ? 64000 : encodeBitRate!,
                audioChannels: format === 'wav' ? 1 : numberOfChannels!,
                audioCodec: getAudioCodec(format! as SupportFormat),
                audioSampleRate: format === 'wav' ? 8000 : sampleRate!,
                fileFormat: getFileFormat(format! as SupportFormat)
            };
            const audioConfig: media__3.AVRecorderConfig = {
                audioSourceType: media__3.AudioSourceType.AUDIO_SOURCE_TYPE_MIC,
                profile: audioProfile,
                url: 'fd://' + file.fd
            };
            return new Promise((resolve, reject) => {
                UTSHarmony.requestSystemPermission([
                    'ohos.permission.MICROPHONE'
                ], async (allRight: boolean) => {
                    if (allRight) {
                        await this.avRecorder?.prepare(audioConfig);
                        await this.avRecorder?.start();
                        if (duration) {
                            setTimeout(async () => {
                                await this.avRecorder?.stop();
                            }, duration);
                        }
                        resolve();
                    }
                    else {
                        onRecorderStateChange('error', new RecorderManagerFailImpl(1107601) as IRecorderManagerFail);
                        reject();
                    }
                }, (doNotAskAgain: boolean) => {
                    onRecorderStateChange('error', new RecorderManagerFailImpl(1107601) as IRecorderManagerFail);
                    reject();
                });
            });
        }
        async pause(): Promise<void> {
            if (this.avRecorder !== undefined && this.avRecorder.state === 'started') {
                await this.avRecorder.pause();
            }
        }
        async resume(): Promise<void> {
            if (this.avRecorder !== undefined && this.avRecorder.state === 'paused') {
                await this.avRecorder.resume();
            }
        }
        async stop(): Promise<void> {
            if (this.avRecorder !== undefined && (this.avRecorder.state === 'started' || this.avRecorder.state === 'paused')) {
                await this.avRecorder.stop();
                await this.release();
                this.isFirstStart = true;
            }
        }
        onStart(options: (result: Object) => void): void {
            setRecordStateCallback('start', options);
        }
        onPause(options: (result: Object) => void): void {
            setRecordStateCallback('pause', options);
        }
        onStop(options: (result: RecorderManagerOnStopResult) => void): void {
            setRecordStateCallback('stop', options);
        }
        onFrameRecorded(options: (result: Object) => void): void {
            setRecordStateCallback('frameRecorded', options);
        }
        onError(options: (result: IRecorderManagerFail) => void): void {
            setRecordStateCallback('error', options);
        }
        onResume(options: (result: Object) => void): void {
            setRecordStateCallback('resume', options);
        }
        onInterruptionBegin(options: (result: Object) => void): void {
            setRecordStateCallback('interruptionBegin', options);
        }
        onInterruptionEnd(options: (result: Object) => void): void {
            setRecordStateCallback('interruptionEnd', options);
        }
    }
    let RECORDER_MANAGER: AVRecorder | null = null;
    const DEFAULT_FORMAT = 'aac';
    class RecorderManagerImpl implements RecorderManager {
        __v_skip: boolean = true;
        start(options: RecorderManagerStartOptions | null = null): void {
            if (options == null)
                options = {} as RecorderManagerStartOptions;
            if (!options.format)
                options.format = DEFAULT_FORMAT;
            if (supportFormats.includes((options.format ?? '') as SupportFormat)) {
                RECORDER_MANAGER = new AVRecorder();
            }
            if (RECORDER_MANAGER) {
                RECORDER_MANAGER.start(options);
            }
            else {
                onRecorderStateChange('error', new RecorderManagerFailImpl(1107605));
            }
        }
        pause(): void {
            if (RECORDER_MANAGER)
                RECORDER_MANAGER.pause();
        }
        resume(): void {
            if (RECORDER_MANAGER)
                RECORDER_MANAGER.resume();
        }
        async stop() {
            if (RECORDER_MANAGER) {
                try {
                    await RECORDER_MANAGER.stop();
                }
                catch (error) { }
                RECORDER_MANAGER = null;
            }
        }
        onStart(options: (result: Object) => void): void {
            setRecordStateCallback('start', options);
        }
        onPause(options: (result: Object) => void): void {
            setRecordStateCallback('pause', options);
        }
        onStop(options: (result: RecorderManagerOnStopResult) => void): void {
            setRecordStateCallback('stop', options);
        }
        onFrameRecorded(options: (result: Object) => void): void {
            setRecordStateCallback('frameRecorded', options);
        }
        onError(options: (result: IRecorderManagerFail) => void): void {
            setRecordStateCallback('error', options);
        }
        onResume(options: (result: Object) => void): void {
            setRecordStateCallback('resume', options);
        }
        onInterruptionBegin(options: (result: Object) => void): void {
            setRecordStateCallback('interruptionBegin', options);
        }
        onInterruptionEnd(options: (result: Object) => void): void {
            setRecordStateCallback('interruptionEnd', options);
        }
    }
    let recorderManager: RecorderManager | null = null;
    const getRecorderManager: GetRecorderManager = defineSyncApi<RecorderManager>(API_GET_RECORDER_MANAGER, (): RecorderManager => {
        if (recorderManager)
            return recorderManager;
        else
            recorderManager = new RecorderManagerImpl();
        return recorderManager;
    }) as GetRecorderManager;
    const API_RPX2PX = 'rpx2px';
    const EPS = 1e-4;
    const rpx2px: Rpx2px = defineSyncApi<number>(API_RPX2PX, (number: number): number => {
        const windowStage: harmonyWindow.WindowStage = UTSHarmony.getWindowStage() as harmonyWindow.WindowStage;
        let windowWidthInVp: number = 384;
        let windowWidthInPx: number = 1344;
        if (windowStage) {
            const mainWindow: harmonyWindow.Window = windowStage.getMainWindowSync();
            windowWidthInPx = mainWindow.getWindowProperties().windowRect.width;
            windowWidthInVp = Math.ceil(px2vp(windowWidthInPx));
        }
        let result = (number / 750) * windowWidthInVp;
        if (result < 0) {
            result = -result;
        }
        result = Math.floor(result + EPS);
        if (result == 0) {
            if (windowWidthInPx == windowWidthInVp) {
                result = 1;
            }
            else {
                result = 0.5;
            }
        }
        return number < 0 ? -result : result;
    }) as Rpx2px;
    const API_SCAN_CODE = 'scanCode';
    const isScanCoreSupported = canIUse('SystemCapability.Multimedia.Scan.Core');
    const HarmonyScanTypeMap = isScanCoreSupported ? new Map<UniScanOptionsTypes, scanCore.ScanType[]>([
        [
            'barCode',
            [
                scanCore.ScanType.ONE_D_CODE
            ]
        ],
        [
            'qrCode',
            [
                scanCore.ScanType.TWO_D_CODE
            ]
        ],
        [
            'datamatrix',
            [
                scanCore.ScanType.DATAMATRIX_CODE
            ]
        ],
        [
            'pdf417',
            [
                scanCore.ScanType.PDF417_CODE
            ]
        ]
    ]) : new Map<UniScanOptionsTypes, scanCore.ScanType[]>([]);
    const UniScanTypeMap = isScanCoreSupported ? new Map<HarmonyScanResultTypes, UniScanResultTypes>([
        [
            scanCore.ScanType.AZTEC_CODE,
            'AZTEC'
        ],
        [
            scanCore.ScanType.CODABAR_CODE,
            'CODABAR'
        ],
        [
            scanCore.ScanType.CODE128_CODE,
            'CODE_128'
        ],
        [
            scanCore.ScanType.CODE39_CODE,
            'CODE_39'
        ],
        [
            scanCore.ScanType.CODE93_CODE,
            'CODE_93'
        ],
        [
            scanCore.ScanType.DATAMATRIX_CODE,
            'DATA_MATRIX'
        ],
        [
            scanCore.ScanType.EAN13_CODE,
            'EAN_13'
        ],
        [
            scanCore.ScanType.EAN8_CODE,
            'EAN_8'
        ],
        [
            scanCore.ScanType.ITF14_CODE,
            'ITF'
        ],
        [
            scanCore.ScanType.PDF417_CODE,
            'PDF_417'
        ],
        [
            scanCore.ScanType.QR_CODE,
            'QR_CODE'
        ],
        [
            scanCore.ScanType.UPC_A_CODE,
            'UPC_A'
        ],
        [
            scanCore.ScanType.UPC_E_CODE,
            'UPC_E'
        ]
    ]) : new Map<HarmonyScanResultTypes, UniScanResultTypes>([]);
    const scanCode: ScanCode = defineAsyncApi<ScanCodeOptions, ScanCodeSuccess>(API_SCAN_CODE, (options: ScanCodeOptions, exec: ApiExecutor<ScanCodeSuccess>) => {
        if (!isScanCoreSupported) {
            exec.reject('not support');
            return;
        }
        let scanTypes: scanCore.ScanType[] = [];
        if (options.scanType && Array.isArray(options.scanType) && options.scanType.length > 0) {
            for (let i = 0; i < options.scanType.length; i++) {
                const uniScanType = options.scanType[i];
                const harmonyScanTypes = HarmonyScanTypeMap.get(uniScanType);
                if (!harmonyScanTypes) {
                    continue;
                }
                scanTypes = scanTypes.concat(harmonyScanTypes);
            }
        }
        if (scanTypes.length === 0) {
            scanTypes = [
                scanCore.ScanType.ALL
            ];
        }
        const scanOptions: scanBarcode.ScanOptions = {
            scanTypes,
            enableMultiMode: true,
            enableAlbum: !options.onlyFromCamera
        };
        scanBarcode.startScanForResult(UTSHarmony.getUIAbilityContext()!, scanOptions, (err, data) => {
            if (err) {
                exec.reject(err.message);
                return;
            }
            exec.resolve({
                result: data.originalValue,
                scanType: UniScanTypeMap.get(data.scanType as HarmonyScanResultTypes) || ''
            } as ScanCodeSuccess);
        });
    }) as ScanCode;
    const API_SET_SCREEN_BRIGHTNESS = 'setScreenBrightness';
    const API_GET_SCREEN_BRIGHTNESS = 'getScreenBrightness';
    const API_SET_KEEP_SECREEN_ON = 'setKeepScreenOn';
    const SetScreenBrightnessApiOptions: ApiOptions<SetScreenBrightnessOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'value',
                (value: number, params: SetScreenBrightnessOptions) => {
                    if (value < 0) {
                        params.value = 0;
                    }
                    if (value > 1) {
                        params.value = 1;
                    }
                }
            ]
        ])
    };
    const SetScreenBrightnessApiProtocol = new Map<string, ProtocolOptions>([
        [
            'value',
            {
                type: 'number',
                required: true
            }
        ]
    ]);
    const setScreenBrightness: SetScreenBrightness = defineAsyncApi<SetScreenBrightnessOptions, SetScreenBrightnessSuccess>(API_SET_SCREEN_BRIGHTNESS, (options: SetScreenBrightnessOptions, res: ApiExecutor<SetScreenBrightnessSuccess>) => {
        const windowStage: harmonyWindow__1.WindowStage = UTSHarmony.getWindowStage() as harmonyWindow__1.WindowStage;
        windowStage.getMainWindow((err: BusinessError__16, window) => {
            const errCode: number = err.code;
            if (errCode) {
                res.reject(`setScreenBrightness:fail. code: ${err.code}, message: ${err.message}`);
                return;
            }
            let brightness: number = options.value;
            try {
                window.setWindowBrightness(brightness, (err: BusinessError__16) => {
                    const errCode: number = err.code;
                    if (errCode) {
                        res.reject(`setScreenBrightness:fail. code: ${err.code}, message: ${err.message}`);
                        return;
                    }
                    res.resolve();
                });
            }
            catch (exception) {
                res.reject(`setScreenBrightness:fail. code: ${exception.code}, message: ${exception.message}`);
            }
        });
    }, SetScreenBrightnessApiProtocol, SetScreenBrightnessApiOptions) as SetScreenBrightness;
    const formatOutputForDotNumber = (num: number, n: number): number => {
        if (isNaN(num)) {
            return -1;
        }
        const factor = Math.pow(10, n);
        const rounded = Math.round(num * factor) / factor;
        return rounded;
    };
    const getScreenBrightness: GetScreenBrightness = defineAsyncApi<GetScreenBrightnessOptions, GetScreenBrightnessSuccess>(API_GET_SCREEN_BRIGHTNESS, (_: GetScreenBrightnessOptions, res: ApiExecutor<GetScreenBrightnessSuccess>) => {
        const windowStage: harmonyWindow__1.WindowStage = UTSHarmony.getWindowStage() as harmonyWindow__1.WindowStage;
        windowStage.getMainWindow((err: BusinessError__16, window) => {
            const errCode: number = err.code;
            if (errCode) {
                res.reject(`setScreenBrightness:fail. code: ${err.code}, message: ${err.message}`);
                return;
            }
            try {
                let brightness = window.getWindowProperties().brightness;
                res.resolve({
                    value: formatOutputForDotNumber(brightness, 2)
                } as GetScreenBrightnessSuccess);
            }
            catch (exception) {
                res.reject(`setScreenBrightness:fail. code: ${exception.code}, message: ${exception.message}`);
            }
        });
    }) as GetScreenBrightness;
    const setKeepScreenOn: SetKeepScreenOn = defineAsyncApi<SetKeepScreenOnOptions, SetKeepScreenOnSuccess>(API_SET_KEEP_SECREEN_ON, (option: SetKeepScreenOnOptions, res: ApiExecutor<SetKeepScreenOnSuccess>) => {
        const windowStage: harmonyWindow__1.WindowStage = UTSHarmony.getWindowStage() as harmonyWindow__1.WindowStage;
        windowStage.getMainWindow((err: BusinessError__16, window) => {
            const errCode: number = err.code;
            if (errCode) {
                res.reject(`setKeepScreenOn:fail. code: ${err.code}, message: ${err.message}`);
                return;
            }
            try {
                window.setWindowKeepScreenOn(Boolean(option.keepScreenOn), (err: BusinessError__16) => {
                    const errCode: number = err.code;
                    if (errCode) {
                        res.reject(`setKeepScreenOn:fail. code: ${err.code}, message: ${err.message}`);
                        return;
                    }
                    res.resolve();
                });
            }
            catch (exception) {
                res.reject(`setScreenBrightness:fail. code: ${exception.code}, message: ${exception.message}`);
            }
        });
    }) as SetKeepScreenOn;
    const API_SHARE = 'share';
    const WX_SCENE: ShareScene[] = [
        'WXSceneSession',
        'WXSceneTimeline',
        'WXSceneFavorite'
    ];
    const ShareApiProtocol = new Map<string, ProtocolOptions>([
        [
            'provider',
            {
                type: 'string'
            }
        ],
        [
            'timeout',
            {
                type: 'number'
            }
        ]
    ]);
    const ShareApiOptions: ApiOptions<ShareOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'type',
                (type: number, params: ShareOptions) => {
                    if (typeof params.type !== 'number')
                        params.type = 0;
                    return undefined;
                }
            ],
            [
                'scene',
                (scene: ShareScene, params: ShareOptions) => {
                    const provider = params.provider, openCustomerServiceChat = params.openCustomerServiceChat;
                    if (provider === 'weixin' && openCustomerServiceChat == null && (!scene || !WX_SCENE.includes(scene))) {
                        return `分享到微信时，scene必须为以下其中一个：${WX_SCENE.join('、')}`;
                    }
                    return undefined;
                }
            ],
            [
                'summary',
                (summary: string, params: ShareOptions) => {
                    if (params.type === 1 && !summary) {
                        return '分享纯文本时，summary必填';
                    }
                    return undefined;
                }
            ],
            [
                'href',
                (href: string, params: ShareOptions) => {
                    if (params.type === 0 && !href) {
                        return '分享图文时，href必填';
                    }
                    return undefined;
                }
            ],
            [
                'imageUrl',
                (imageUrl: string, params: ShareOptions) => {
                    if ([
                        0,
                        2,
                        5
                    ].includes(Number(params.type)) && !imageUrl) {
                        return '分享图文、纯图片、小程序时，imageUrl必填，推荐使用小于20Kb的图片';
                    }
                    return undefined;
                }
            ],
            [
                'mediaUrl',
                (mediaUrl: string, params: ShareOptions) => {
                    if ([
                        3,
                        4
                    ].includes(Number(params.type)) && !mediaUrl) {
                        return '分享音乐、视频时，mediaUrl必填';
                    }
                    return undefined;
                }
            ],
            [
                'miniProgram',
                (miniProgram: string, params: ShareOptions) => {
                    if (params.type === 5 && !miniProgram) {
                        return '分享小程序时，miniProgram必填';
                    }
                    return undefined;
                }
            ],
            [
                'corpid',
                (corpid: string, params: ShareOptions) => {
                    if (params.openCustomerServiceChat && !corpid) {
                        return '使用打开客服功能时 corpid 必填';
                    }
                    return undefined;
                }
            ],
            [
                'customerUrl',
                (customerUrl: string, params: ShareOptions) => {
                    if (params.openCustomerServiceChat && !customerUrl) {
                        return '使用打开客服功能时 customerUrl 必填';
                    }
                    return undefined;
                }
            ]
        ])
    };
    const SERVICE__1 = 'share';
    const DEFAULT_PROVIDER: ShareProvider = 'weixin';
    const share: Share = defineAsyncApi<ShareOptions, ShareSuccess>(API_SHARE, (args: ShareOptions, executor: ApiExecutor<ShareSuccess>) => {
        const provider = getUniProvider<UniShareProvider>(SERVICE__1, args.provider ?? DEFAULT_PROVIDER);
        if (!provider) {
            executor.reject('Provider not found.');
            return;
        }
        provider.share({
            type: args.type,
            title: args.title,
            scene: args.scene,
            summary: args.summary,
            href: args.href,
            imageUrl: args.imageUrl,
            mediaUrl: args.mediaUrl,
            miniProgram: args.miniProgram,
            openCustomerServiceChat: args.openCustomerServiceChat,
            corpid: args.corpid,
            customerUrl: args.customerUrl,
            success(res) {
                executor.resolve(res);
            },
            fail(err) {
                executor.reject(err.errMsg, err as ApiError);
            }
        } as ShareOptions);
    }, ShareApiProtocol, ShareApiOptions) as Share;
    const API_SHARE_WITH_SYSTEM = 'shareWithSystem';
    const ShareWithSystemUniErrors: Map<ShareWithSystemErrorCode, string> = new Map([
        [
            1310600,
            'Cancel share'
        ],
        [
            1310601,
            'Shared content can not be empty'
        ],
        [
            1310602,
            'Failed to share'
        ],
        [
            1310603,
            'Failed to load image paths'
        ],
        [
            1310604,
            'Invalid herf'
        ],
        [
            1310605,
            'Invalid video paths'
        ],
        [
            1310606,
            'Invalid file paths'
        ],
        [
            1310607,
            'Invalid audio paths'
        ]
    ]);
    const fileExists__3 = (filePath: string): boolean => {
        try {
            fs__10.statSync(filePath);
            return true;
        }
        catch (error) {
            return false;
        }
    };
    class UniShareWithSystemErrorWithCode extends Error {
        code: ShareWithSystemErrorCode;
        constructor(code: ShareWithSystemErrorCode) {
            super(ShareWithSystemUniErrors.get(code) ?? "");
            this.code = code;
        }
    }
    const processShareFile = async (filePath: string): Promise<string> => {
        filePath = UTSHarmony.getResourcePath(filePath);
        const resourceDir = getContext().resourceDir;
        if (filePath.indexOf(resourceDir + '/') === -1) {
            return filePath.startsWith('/') ? fileUri__3.getUriFromPath(filePath) : filePath;
        }
        const fileName = filePath.split('/').pop();
        const systemShareCachePath = getEnv__9().TEMP_PATH + '/systemShareCache';
        if (!fileExists__3(systemShareCachePath)) {
            fs__10.mkdirSync(systemShareCachePath, true);
        }
        const cachedFileName = systemShareCachePath + '/' + fileName;
        const srcFile = await fs__10.open(filePath, fs__10.OpenMode.READ_ONLY);
        if (fileExists__3(cachedFileName)) {
            await fs__10.unlink(cachedFileName);
        }
        const destFile = await fs__10.open(systemShareCachePath + '/' + fileName, fs__10.OpenMode.WRITE_ONLY | fs__10.OpenMode.CREATE);
        await fs__10.copyFile(srcFile.fd, destFile.fd);
        await fs__10.close(srcFile);
        await fs__10.close(destFile);
        filePath = fileUri__3.getUriFromPath(cachedFileName);
        return filePath;
    };
    const _shareWithSystem = async (args: ShareWithSystemOptions): Promise<void> => {
        const href = args.href;
        const imageUrl = args.imageUrl;
        const summary = args.summary;
        const audioPaths = args.audioPaths;
        const filePaths = args.filePaths;
        const imagePaths = args.imagePaths;
        const videoPaths = args.videoPaths;
        const shareRecords: systemShare.SharedRecord[] = [];
        if (href) {
            shareRecords.push({
                utd: uniformTypeDescriptor__2.UniformDataType.HYPERLINK,
                content: href
            } as systemShare.SharedRecord);
        }
        if (imageUrl) {
            try {
                shareRecords.push({
                    utd: uniformTypeDescriptor__2.UniformDataType.IMAGE,
                    uri: await processShareFile(imageUrl)
                } as systemShare.SharedRecord);
            }
            catch (error) {
                throw new UniShareWithSystemErrorWithCode(1310603);
            }
        }
        if (imagePaths) {
            for (let i = 0; i < imagePaths.length; i++) {
                const imagePath = imagePaths[i];
                try {
                    shareRecords.push({
                        utd: uniformTypeDescriptor__2.UniformDataType.IMAGE,
                        uri: await processShareFile(imagePath)
                    } as systemShare.SharedRecord);
                }
                catch (error) {
                    throw new UniShareWithSystemErrorWithCode(1310603);
                }
            }
        }
        if (videoPaths) {
            for (let i = 0; i < videoPaths.length; i++) {
                const videoPath = videoPaths[i];
                try {
                    shareRecords.push({
                        utd: uniformTypeDescriptor__2.UniformDataType.VIDEO,
                        uri: await processShareFile(videoPath)
                    } as systemShare.SharedRecord);
                }
                catch (error) {
                    throw new UniShareWithSystemErrorWithCode(1310605);
                }
            }
        }
        if (audioPaths) {
            for (let i = 0; i < audioPaths.length; i++) {
                const audioPath = audioPaths[i];
                try {
                    shareRecords.push({
                        utd: uniformTypeDescriptor__2.UniformDataType.AUDIO,
                        uri: await processShareFile(audioPath)
                    } as systemShare.SharedRecord);
                }
                catch (error) {
                    throw new UniShareWithSystemErrorWithCode(1310607);
                }
            }
        }
        if (filePaths) {
            for (let i = 0; i < filePaths.length; i++) {
                const filePath = filePaths[i];
                try {
                    shareRecords.push({
                        utd: uniformTypeDescriptor__2.UniformDataType.FILE,
                        uri: await processShareFile(filePath)
                    } as systemShare.SharedRecord);
                }
                catch (error) {
                    throw new UniShareWithSystemErrorWithCode(1310606);
                }
            }
        }
        if (summary) {
            shareRecords.push({
                utd: uniformTypeDescriptor__2.UniformDataType.TEXT,
                content: summary
            } as systemShare.SharedRecord);
        }
        if (shareRecords.length === 0) {
            throw new UniShareWithSystemErrorWithCode(1310601);
        }
        const shareData = new systemShare.SharedData(shareRecords[0]);
        for (let index = 1; index < shareRecords.length; index++) {
            shareData.addRecord(shareRecords[index]);
        }
        const shareController: systemShare.ShareController = new systemShare.ShareController(shareData);
        shareController.show(UTSHarmony.getUIAbilityContext() as common__3.UIAbilityContext, {
            selectionMode: systemShare.SelectionMode.BATCH,
            previewMode: systemShare.SharePreviewMode.DETAIL
        } as systemShare.ShareControllerOptions);
        return new Promise((resolve) => {
            const onDismiss = () => {
                shareController.off('dismiss', onDismiss);
                resolve();
            };
            shareController.on('dismiss', onDismiss);
        });
    };
    const shareWithSystem = defineAsyncApi<ShareWithSystemOptions, ShareWithSystemSuccess>(API_SHARE_WITH_SYSTEM, (args: ShareWithSystemOptions, exec: ApiExecutor<ShareWithSystemSuccess>) => {
        _shareWithSystem(args).then(() => {
            exec.resolve({} as ShareWithSystemSuccess);
        }, (err: Error) => {
            if (err instanceof UniShareWithSystemErrorWithCode) {
                exec.reject(err.message, {
                    errCode: err.code
                } as ApiError);
                return;
            }
            exec.reject(err.message);
        });
    }) as ShareWithSystem;
    const API_GET_STORAGE = 'getStorage';
    const API_GET_STORAGE_SYNC = 'getStorageSync';
    const API_SET_STORAGE = 'setStorage';
    const API_SET_STORAGE_SYNC = 'setStorageSync';
    const API_REMOVE_STORAGE = 'removeStorage';
    const API_REMOVE_STORAGE_SYNC = 'removeStorageSync';
    const API_CLEAR_STORAGE = 'clearStorage';
    const API_CLEAR_STORAGE_SYNC = 'clearStorageSync';
    const API_GET_STORAGE_INFO = 'getStorageInfo';
    const API_GET_STORAGE_INFO_SYNC = 'getStorageInfoSync';
    const parseStorageValue = (value: string): Object => {
        try {
            return JSON.parse(value).data;
        }
        catch (e) {
            return value;
        }
    };
    const stringifyStorageValue = (value: Object): string => {
        return JSON.stringify({
            type: typeof value,
            data: value
        } as any);
    };
    const stores = new Map<string, dataPreferences.Preferences>();
    const createStore = (): dataPreferences.Preferences => {
        const id = getCurrentMP__5().appId;
        if (stores.has(id)) {
            return stores.get(id)!;
        }
        const store = dataPreferences.getPreferencesSync(UTSHarmony.getUIAbilityContext() as common__4.UIAbilityContext, {
            name: `storage.${id}`
        } as dataPreferences.Options);
        stores.set(id, store);
        return store;
    };
    const getStorageSync = defineSyncApi<Object>(API_GET_STORAGE_SYNC, (key: string) => {
        const storeValue = createStore().getSync(key, '');
        if (!storeValue) {
            return '';
        }
        return parseStorageValue(storeValue as string);
    }) as GetStorageSync;
    const getStorage = defineAsyncApi<GetStorageOptions, GetStorageSuccess>(API_GET_STORAGE, (args: GetStorageOptions, exec: ApiExecutor<GetStorageSuccess>) => {
        createStore().get(args.key, '').then((storeValue) => {
            if (!storeValue) {
                return exec.reject('data not found');
            }
            let value: Object;
            try {
                value = parseStorageValue(storeValue as string);
            }
            catch (error) {
                exec.reject('data parse error');
                return;
            }
            exec.resolve({
                data: value
            } as GetStorageSuccess);
        });
    }) as GetStorage;
    const setStorageSync = defineSyncApi<void>(API_SET_STORAGE_SYNC, (key: string, value: Object) => {
        createStore().putSync(key, stringifyStorageValue(value));
        createStore().flush();
    }) as SetStorageSync;
    const setStorage = defineAsyncApi<SetStorageOptions, SetStorageSuccess>(API_SET_STORAGE, (args: SetStorageOptions, exec: ApiExecutor<SetStorageSuccess>) => {
        try {
            createStore().put(args.key, stringifyStorageValue(args.data)).then(() => {
                createStore().flush();
                exec.resolve({} as any);
            }, (error: Error) => {
                exec.reject(error.message);
            });
        }
        catch (error) {
            exec.reject((error as Error).message);
        }
    }) as SetStorage;
    const removeStorageSync = defineSyncApi<void>(API_REMOVE_STORAGE_SYNC, (key: string) => {
        createStore().deleteSync(key);
        createStore().flush();
    }) as RemoveStorageSync;
    const removeStorage = defineAsyncApi<RemoveStorageOptions, RemoveStorageSuccess>(API_REMOVE_STORAGE, (args: RemoveStorageOptions, exec: ApiExecutor<RemoveStorageSuccess>) => {
        createStore().delete(args.key).then(() => {
            createStore().flush();
            exec.resolve({} as any);
        }, (error: Error) => {
            exec.reject(error.message);
        });
    }) as RemoveStorage;
    const clearStorageSync = defineSyncApi<void>(API_CLEAR_STORAGE_SYNC, () => {
        createStore().clearSync();
        createStore().flush();
    }) as ClearStorageSync;
    const clearStorage = defineAsyncApi<ClearStorageOptions, ClearStorageSuccess>(API_CLEAR_STORAGE, (args: ClearStorageOptions, exec: ApiExecutor<ClearStorageSuccess>) => {
        createStore().clear().then(() => {
            createStore().flush();
            exec.resolve({} as any);
        }, (error: Error) => {
            exec.reject(error.message);
        });
    }) as ClearStorage;
    const getStorageInfoSync = defineSyncApi<GetStorageInfoSuccess>(API_GET_STORAGE_INFO_SYNC, () => {
        const allData = createStore().getAllSync();
        return {
            keys: Object.keys(allData),
            currentSize: 0,
            limitSize: 0
        } as GetStorageInfoSuccess;
    }) as GetStorageInfoSync;
    const getStorageInfo = defineAsyncApi<GetStorageInfoOptions, GetStorageInfoSuccess>(API_GET_STORAGE_INFO, (args: GetStorageInfoOptions, exec: ApiExecutor<GetStorageInfoSuccess>) => {
        createStore().getAll().then((allData) => {
            exec.resolve({
                keys: Object.keys(allData),
                currentSize: 0,
                limitSize: 0
            } as GetStorageInfoSuccess);
        });
    }) as GetStorageInfo;
    const AppThemeUniErrorSubject = 'uni-theme';
    const AppThemeUniErrors: Map<AppThemeErrorCode, string> = new Map([
        [
            702001,
            'invalid parameter'
        ],
        [
            2002000,
            'unknown error'
        ]
    ]);
    class AppThemeFailImpl extends UniError implements IAppThemeFail {
        errCode: AppThemeErrorCode;
        constructor(errCode: AppThemeErrorCode) {
            super();
            this.errSubject = AppThemeUniErrorSubject;
            this.errCode = errCode;
            this.errMsg = AppThemeUniErrors.get(errCode) ?? "";
        }
    }
    const API_SET_APP_THEME = 'setAppTheme';
    const SetAppThemeApiProtocol = new Map<string, ProtocolOptions>([
        [
            'theme',
            {
                type: 'string',
                required: true
            }
        ]
    ]);
    const onOsThemeChange: OnOsThemeChange = (callback: OnOsThemeChangeCallback): number => {
        return UTSHarmony.onOsThemeChange((res: OsThemeChangeResult) => {
            let result = {
                osTheme: res.osTheme
            } as OsThemeChangeResult;
            callback(result);
        });
    };
    const offOsThemeChange: OffOsThemeChange = (id: number) => {
        UTSHarmony.offOsThemeChange(id);
    };
    const setAppTheme: SetAppTheme = defineAsyncApi<SetAppThemeOptions, SetAppThemeSuccessResult>(API_SET_APP_THEME, (options: SetAppThemeOptions, exec: ApiExecutor<SetAppThemeSuccessResult>) => {
        if ([
            'auto',
            'dark',
            'light'
        ].includes(options.theme)) {
            UTSHarmony.setAppTheme(options.theme);
            let result = {
                theme: options.theme
            } as SetAppThemeSuccessResult;
            exec.resolve(result);
        }
        else {
            let error = new AppThemeFailImpl(702001);
            exec.reject(error.message, error as ApiError);
        }
    }, SetAppThemeApiProtocol) as SetAppTheme;
    const onAppThemeChange: OnAppThemeChange = (callback: OnAppThemeChangeCallback): number => {
        return UTSHarmony.onAppThemeChange((res: AppThemeChangeResult) => {
            let result = {
                appTheme: res.appTheme
            } as AppThemeChangeResult;
            callback(result);
        });
    };
    const offAppThemeChange: OffAppThemeChange = (id: number) => {
        UTSHarmony.offAppThemeChange(id);
    };
    const onHostThemeChange: OnHostThemeChange = (callback: OnHostThemeChangeCallback): number => {
        return UTSHarmony.onOsThemeChange((res: OsThemeChangeResult) => {
            const osTheme = res.osTheme;
            let result = {
                hostTheme: osTheme === "dark" ? "dark" : "light"
            } as OnHostThemeChangeCallbackResult;
            callback(result);
        });
    };
    const offHostThemeChange: OffHostThemeChange = (id: number) => {
        UTSHarmony.offOsThemeChange(id);
    };
    const API_CONNECT_SOCKET = 'connectSocket';
    const ConnectSocketApiProtocol = new Map<string, ProtocolOptions>([
        [
            'url',
            {
                type: 'string',
                required: true
            }
        ],
        [
            'header',
            {
                type: 'object',
                required: false
            }
        ],
        [
            'protocols',
            {
                type: 'string[]',
                required: false
            }
        ]
    ]);
    const ConnectSocketApiOptions: ApiOptions<ConnectSocketOptions> = {
        formatArgs: new Map<string, Function>([
            [
                'url',
                (url: string, params: ConnectSocketOptions) => {
                    if (url == null) {
                        throw new Error('url is required');
                    }
                }
            ]
        ])
    };
    const API_SEND_SOCKET_MESSAGE = 'sendSocketMessage';
    const API_CLOSE_SOCKET = 'closeSocket';
    const tryExec = (fn: Function | null | undefined, ...args: Object[]) => {
        if (!fn) {
            return;
        }
        try {
            fn(...args);
        }
        catch (error) {
            console.error(error);
        }
    };
    const GlobalWebsocketEmitter = new Emitter__5() as IUniWebsocketEmitter;
    const destroySocketTaskEmitter = (emitter: IUniWebsocketEmitter) => {
        emitter.off('message');
        emitter.off('open');
        emitter.off('error');
        emitter.off('close');
    };
    class SocketTask__1 implements SocketTask {
        __v_skip: boolean = true;
        _destroy: Function;
        private _ws: webSocket.WebSocket;
        private _emitter: IUniWebsocketEmitter = new Emitter__5() as IUniWebsocketEmitter;
        constructor(ws: webSocket.WebSocket) {
            const mp = getCurrentMP__6();
            this._ws = ws;
            this._ws.on('message', (_, data) => {
                const message = {
                    data
                } as OnSocketMessageCallbackResult;
                this._emitter.emit('message', message);
                if (mp && mp.appId) {
                    const socketTasks = getSocketTasks(mp.appId);
                    if (this === socketTasks[0]) {
                        GlobalWebsocketEmitter.emit('message', message);
                    }
                }
            });
            this._ws.on('open', (_, data) => {
                this._emitter.emit('open', data);
                if (mp && mp.appId) {
                    const socketTasks = getSocketTasks(mp.appId);
                    if (this === socketTasks[0]) {
                        GlobalWebsocketEmitter.emit('open', data);
                    }
                }
            });
            this._ws.on('error', (error) => {
                const message = {
                    errMsg: error.message
                } as OnSocketErrorCallbackResult;
                this._emitter.emit('error', message);
                if (mp && mp.appId) {
                    const socketTasks = getSocketTasks(mp.appId);
                    if (this === socketTasks[0]) {
                        GlobalWebsocketEmitter.emit('error', message);
                    }
                }
            });
            this._ws.on('close', (_, data) => {
                this._emitter.emit('close', data);
                if (mp && mp.appId) {
                    const socketTasks = getSocketTasks(mp.appId);
                    if (this === socketTasks[0]) {
                        GlobalWebsocketEmitter.emit('close', data);
                    }
                    const index = socketTasks.indexOf(this);
                    if (index >= 0) {
                        socketTasks.splice(index, 1);
                    }
                }
            });
            this._destroy = () => {
                destroySocketTaskEmitter(this._emitter);
                this.close();
            };
        }
        send(options: SendSocketMessageOptions) {
            this._ws.send(options.data as string | ArrayBuffer).then((success: boolean) => {
                if (success) {
                    tryExec(options.success, {} as GeneralCallbackResult);
                }
                else {
                    tryExec(options.fail, new UniError('send message failed'));
                }
            }, (err: Error) => {
                tryExec(options.fail, new UniError(err.message));
            });
        }
        close(options: CloseSocketOptions | null = null) {
            this._ws.close({
                code: typeof options?.code === 'number' ? options.code : 1000,
                reason: typeof options?.reason === 'string' ? options.reason : ''
            } as webSocket.WebSocketCloseOptions).then((success: boolean) => {
                if (success) {
                    tryExec(options?.success, {} as GeneralCallbackResult);
                }
                else {
                    tryExec(options?.fail, new UniError('close socket failed'));
                }
            }, (err: Error) => {
                tryExec(options?.fail, new UniError(err.message));
            });
        }
        onMessage(callback: Function) {
            this._emitter.on('message', callback);
        }
        onOpen(callback: Function) {
            this._emitter.on('open', callback);
        }
        onError(callback: Function) {
            this._emitter.on('error', callback);
        }
        onClose(callback: Function) {
            this._emitter.on('close', callback);
        }
    }
    const socketTasksMap: Map<string, SocketTask__1[]> = new Map();
    const addSocketTask = (task: SocketTask__1) => {
        const mp = getCurrentMP__6();
        mp.on('beforeClose', task._destroy);
        task.onClose(() => {
            mp.off('beforeClose', task._destroy);
        });
        const id = mp.appId;
        if (!socketTasksMap.has(id)) {
            socketTasksMap.set(id, []);
        }
        const socketTasks = socketTasksMap.get(id) as SocketTask__1[];
        socketTasks.push(task);
    };
    const getSocketTasks = (id: string | null = null) => {
        if (!id) {
            const mp = getCurrentMP__6();
            id = mp.appId;
        }
        return socketTasksMap.get(id!) || [];
    };
    const connectSocket = defineTaskApi<ConnectSocketOptions, ConnectSocketSuccess, SocketTask>(API_CONNECT_SOCKET, (args: ConnectSocketOptions, exec: ApiExecutor<ConnectSocketSuccess>) => {
        const ws = webSocket.createWebSocket();
        const mp = getCurrentMP__6();
        ws.connect(args.url, {
            header: args.header ? args.header as Object : undefined,
            protocol: args.protocols ? Array.isArray(args.protocols) ? args.protocols.join(',') : args.protocols : ''
        } as webSocket.WebSocketRequestOptions);
        const task = new SocketTask__1(ws);
        mp.on('beforeClose', task._destroy);
        task.onClose(() => {
            mp.off('beforeClose', task._destroy);
        });
        addSocketTask(task);
        exec.resolve({
            errMsg: 'connectSocket:ok'
        } as ConnectSocketSuccess);
        return task;
    }, ConnectSocketApiProtocol, ConnectSocketApiOptions) as ConnectSocket;
    const onSocketMessage: OnSocketMessage = (callback: Function) => {
        GlobalWebsocketEmitter.on('message', callback);
    };
    const onSocketOpen: OnSocketOpen = (callback: Function) => {
        GlobalWebsocketEmitter.on('open', callback);
    };
    const onSocketError: OnSocketError = (callback: Function) => {
        GlobalWebsocketEmitter.on('error', callback);
    };
    const onSocketClose: OnSocketClose = (callback: Function) => {
        GlobalWebsocketEmitter.on('close', callback);
    };
    const sendSocketMessage = defineAsyncApi<SendSocketMessageOptions, GeneralCallbackResult>(API_SEND_SOCKET_MESSAGE, (args: SendSocketMessageOptions, exec: ApiExecutor<GeneralCallbackResult>) => {
        const socketTasks = getSocketTasks();
        const task = socketTasks[0];
        if (task) {
            task.send({
                data: args.data,
                success(res) {
                    exec.resolve(res);
                },
                fail(err) {
                    exec.reject('sendSocketMessage:fail');
                }
            } as SendSocketMessageOptions);
        }
        else {
            exec.reject('WebSocket is not connected');
        }
    }) as SendSocketMessage;
    const closeSocket = defineAsyncApi<CloseSocketOptions, GeneralCallbackResult>(API_CLOSE_SOCKET, (args: CloseSocketOptions, exec: ApiExecutor<GeneralCallbackResult>) => {
        const socketTasks = getSocketTasks();
        const task = socketTasks[0];
        if (task) {
            task.close({
                code: args.code,
                reason: args.reason,
                success(res) {
                    exec.resolve(res);
                },
                fail(err) {
                    exec.reject('closeSocket:fail');
                }
            } as CloseSocketOptions);
        }
        else {
            exec.reject('WebSocket is not connected');
        }
    }) as CloseSocket;
    return {
        addPhoneContact,
        startSoterAuthentication,
        checkIsSupportSoterAuthentication,
        checkIsSoterEnrolledInDevice,
        chooseMedia,
        getClipboardData,
        setClipboardData,
        createInnerAudioContext,
        createWorker,
        $on,
        $once,
        $off,
        $emit,
        exit,
        saveFile,
        getSavedFileList,
        getSavedFileInfo,
        removeSavedFile,
        getFileInfo,
        getFileSystemManager,
        getAppAuthorizeSetting,
        getAppBaseInfo,
        getBackgroundAudioManager,
        getDeviceInfo,
        getNetworkType,
        onNetworkStatusChange,
        offNetworkStatusChange,
        getProvider,
        getProviderSync,
        getSystemInfo,
        getSystemInfoSync,
        getWindowInfo,
        getSystemSetting,
        hideKeyboard,
        getLocation,
        startLocationUpdate,
        stopLocationUpdate,
        onLocationChange,
        offLocationChange,
        startLocationUpdateBackground,
        onLocationChangeError,
        offLocationChangeError,
        makePhoneCall,
        chooseImage,
        previewImage,
        closePreviewImage,
        getImageInfo,
        saveImageToPhotosAlbum,
        compressImage,
        chooseVideo,
        saveVideoToPhotosAlbum,
        getVideoInfo,
        compressVideo,
        chooseFile,
        request,
        uploadFile,
        downloadFile,
        configMTLS,
        login,
        getUserInfo,
        openAppAuthorizeSetting,
        openDocument,
        requestPayment,
        showToast,
        hideToast,
        showLoading,
        hideLoading,
        showModal,
        showActionSheet,
        startPullDownRefresh,
        stopPullDownRefresh,
        getRecorderManager,
        rpx2px,
        scanCode,
        setScreenBrightness,
        getScreenBrightness,
        setKeepScreenOn,
        share,
        shareWithSystem,
        setStorage,
        setStorageSync,
        getStorage,
        getStorageSync,
        getStorageInfo,
        getStorageInfoSync,
        removeStorage,
        removeStorageSync,
        clearStorage,
        clearStorageSync,
        onOsThemeChange,
        offOsThemeChange,
        setAppTheme,
        onAppThemeChange,
        offAppThemeChange,
        onHostThemeChange,
        offHostThemeChange,
        connectSocket,
        sendSocketMessage,
        closeSocket,
        onSocketOpen,
        onSocketMessage,
        onSocketClose,
        onSocketError
    } as UniExtApi;
}
