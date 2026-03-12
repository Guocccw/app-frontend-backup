if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface Loading_Params {
    title?: string;
}
import type { UIContext } from "@ohos:arkui.UIContext";
import { ComponentContent } from "@ohos:arkui.node";
class Loading extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.__title = new SynchedPropertySimpleOneWayPU(params.title, this, "title");
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: Loading_Params) {
    }
    updateStateVars(params: Loading_Params) {
        this.__title.reset(params.title);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__title.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__title.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private __title: SynchedPropertySimpleOneWayPU<string>;
    get title() {
        return this.__title.get();
    }
    set title(newValue: string) {
        this.__title.set(newValue);
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.alignItems(HorizontalAlign.Center);
            Column.justifyContent(FlexAlign.Center);
            Column.width('120vp');
            Column.height('120vp');
            Column.backgroundColor('#ff4c4c4c');
            Column.borderRadius('5vp');
        }, Column);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            LoadingProgress.create();
            LoadingProgress.width('38vp');
            LoadingProgress.height('38vp');
            LoadingProgress.margin('8vp');
            LoadingProgress.color(Color.White);
        }, LoadingProgress);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.title) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.title);
                        Text.fontColor(Color.White);
                        Text.fontSize('14vp');
                        Text.maxLines(2);
                        Text.textAlign(TextAlign.Center);
                        Text.padding({
                            left: '8vp',
                            right: '8vp'
                        });
                    }, Text);
                    Text.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
interface LoadingOptions {
    title: string;
}
function LoadingBuilder(options: LoadingOptions, parent = null) {
    const __options__ = options;
    {
        (parent ? parent : this).observeComponentCreation2((elmtId, isInitialRender, options = __options__) => {
            if (isInitialRender) {
                let componentCall = new Loading(parent ? parent : this, {
                    title: options.title
                }, undefined, elmtId, () => { }, { page: "oh_modules/.ohpm/@dcloudio+uni-app-runtime@e61xy4t7udv6xbickvvkkdflr0p30afaiftcwqggq70=/oh_modules/@dcloudio/uni-app-runtime/src/main/ets/uni-app-harmony/uni-prompt/utssdk/app-harmony/loading-native.ets", line: 41, col: 5 });
                ViewPU.create(componentCall);
                let paramsLambda = () => {
                    return {
                        title: options.title
                    };
                };
                componentCall.paramsGenerator_ = paramsLambda;
            }
            else {
                (parent ? parent : this).updateStateVarsOfChildByElmtId(elmtId, {
                    title: options.title
                });
            }
        }, { name: "Loading" });
    }
}
const loadings: ComponentContent<Loading>[] = [];
export interface ShowLoadingOptions {
    title?: string;
    mask?: boolean;
}
export function showLoading(uiContext: UIContext, options: ShowLoadingOptions) {
    const promptAction = uiContext.getPromptAction();
    const loading = new ComponentContent(uiContext, wrapBuilder(LoadingBuilder), {
        title: options.title || ''
    } as LoadingOptions);
    loadings.push(loading);
    promptAction.openCustomDialog(loading, {
        alignment: DialogAlignment.Center,
        isModal: options.mask == undefined ? false : options.mask,
        autoCancel: false,
        onWillDismiss: (action: DismissDialogAction) => {
            if (action.reason === DismissReason.PRESS_BACK) {
                promptAction.closeCustomDialog(loading);
            }
            return false;
        }
    });
}
export function hideLoading(uiContext: UIContext) {
    const promptAction = uiContext.getPromptAction();
    loadings.forEach((loading) => {
        promptAction.closeCustomDialog(loading);
    });
}
