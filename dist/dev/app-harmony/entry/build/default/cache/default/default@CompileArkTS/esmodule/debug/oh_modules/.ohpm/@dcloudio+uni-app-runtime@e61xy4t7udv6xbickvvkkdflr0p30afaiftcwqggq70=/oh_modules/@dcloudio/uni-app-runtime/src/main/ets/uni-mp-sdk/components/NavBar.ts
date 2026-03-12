if (!("finalizeConstruction" in ViewPU.prototype)) {
    Reflect.set(ViewPU.prototype, "finalizeConstruction", () => { });
}
interface NavBar_Params {
    onBackClick?: () => void;
    titleNView?: ITitleNView;
    isMain?: boolean;
    titleMargin?;
}
import font from "@ohos:font";
import { UniSystemIcons } from "@normalized:N&&&@dcloudio/uni-mp-sdk/utils/index&1.0.0";
import { SafeAreaOffset } from "@normalized:N&&&@dcloudio/uni-mp-sdk/components/SafeAreaOffset&1.0.0";
export interface ITitleNView {
    titleText?: string;
    backgroundColor?: string;
    titleColor?: string;
    autoBackButton?: boolean;
    loading?: boolean;
}
const FlexRowCenter = (): FlexOptions => {
    return { direction: FlexDirection.Row, alignItems: ItemAlign.Center, justifyContent: FlexAlign.Center };
};
export class NavBar extends ViewPU {
    constructor(parent, params, __localStorage, elmtId = -1, paramsLambda = undefined, extraInfo) {
        super(parent, __localStorage, elmtId, extraInfo);
        if (typeof paramsLambda === "function") {
            this.paramsGenerator_ = paramsLambda;
        }
        this.onBackClick = undefined;
        this.__titleNView = new SynchedPropertyObjectOneWayPU(params.titleNView, this, "titleNView");
        this.__isMain = this.initializeConsume("isMain", "isMain");
        this.titleMargin = this.isMain ? 50 : 100;
        this.setInitiallyProvidedValue(params);
        this.finalizeConstruction();
    }
    setInitiallyProvidedValue(params: NavBar_Params) {
        if (params.onBackClick !== undefined) {
            this.onBackClick = params.onBackClick;
        }
        if (params.titleMargin !== undefined) {
            this.titleMargin = params.titleMargin;
        }
    }
    updateStateVars(params: NavBar_Params) {
        this.__titleNView.reset(params.titleNView);
    }
    purgeVariableDependenciesOnElmtId(rmElmtId) {
        this.__titleNView.purgeDependencyOnElmtId(rmElmtId);
        this.__isMain.purgeDependencyOnElmtId(rmElmtId);
    }
    aboutToBeDeleted() {
        this.__titleNView.aboutToBeDeleted();
        this.__isMain.aboutToBeDeleted();
        SubscriberManager.Get().delete(this.id__());
        this.aboutToBeDeletedInternal();
    }
    private onBackClick?: () => void;
    private __titleNView: SynchedPropertySimpleOneWayPU<ITitleNView>;
    get titleNView() {
        return this.__titleNView.get();
    }
    set titleNView(newValue: ITitleNView) {
        this.__titleNView.set(newValue);
    }
    private __isMain: ObservedPropertyAbstractPU<boolean>;
    get isMain() {
        return this.__isMain.get();
    }
    set isMain(newValue: boolean) {
        this.__isMain.set(newValue);
    }
    private titleMargin;
    aboutToAppear() {
        font.registerFont({
            familyName: UniSystemIcons,
            familySrc: { "id": 0, "type": 30000, params: ['uni-app/iconfont.ttf'], "bundleName": "com.example.test.template", "moduleName": "entry" }
        });
    }
    initialRender() {
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Column.create();
            Column.backgroundColor(this.titleNView.backgroundColor || '#F8F8F8');
            Column.expandSafeArea([SafeAreaType.SYSTEM], [SafeAreaEdge.TOP]);
        }, Column);
        {
            this.observeComponentCreation2((elmtId, isInitialRender) => {
                if (isInitialRender) {
                    let componentCall = new SafeAreaOffset(this, { type: 'top' }, undefined, elmtId, () => { }, { page: "oh_modules/.ohpm/@dcloudio+uni-app-runtime@e61xy4t7udv6xbickvvkkdflr0p30afaiftcwqggq70=/oh_modules/@dcloudio/uni-app-runtime/src/main/ets/uni-mp-sdk/components/NavBar.ets", line: 33, col: 7 });
                    ViewPU.create(componentCall);
                    let paramsLambda = () => {
                        return {
                            type: 'top'
                        };
                    };
                    componentCall.paramsGenerator_ = paramsLambda;
                }
                else {
                    this.updateStateVarsOfChildByElmtId(elmtId, {
                        type: 'top'
                    });
                }
            }, { name: "SafeAreaOffset" });
        }
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create(FlexRowCenter());
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Stack.create({ alignContent: Alignment.Start });
            Stack.height(44);
        }, Stack);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            Flex.create(FlexRowCenter());
            Flex.width('100%');
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            // 使用 Row 在 titleText 过长时 LoadingProgress 会静止
            Flex.create(FlexRowCenter());
            // 使用 Row 在 titleText 过长时 LoadingProgress 会静止
            Flex.margin({ left: this.titleMargin, right: this.titleMargin });
        }, Flex);
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.titleNView.loading) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        LoadingProgress.create();
                        LoadingProgress.width(32);
                        LoadingProgress.margin(4);
                        LoadingProgress.color(this.titleNView.titleColor);
                    }, LoadingProgress);
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            if (this.titleNView.titleText) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create(this.titleNView.titleText);
                        Text.fontSize(20);
                        Text.fontColor(this.titleNView.titleColor);
                        Text.maxLines(1);
                        Text.textOverflow({
                            overflow: TextOverflow.Ellipsis
                        });
                        Text.textAlign(TextAlign.Center);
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
        // 使用 Row 在 titleText 过长时 LoadingProgress 会静止
        Flex.pop();
        Flex.pop();
        this.observeComponentCreation2((elmtId, isInitialRender) => {
            If.create();
            // 按钮在栈顶不影响点击
            if (this.titleNView.autoBackButton) {
                this.ifElseBranchUpdateFunction(0, () => {
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Stack.create();
                        Stack.width(30);
                        Stack.height(30);
                        Stack.margin({ left: 5 });
                        Stack.onClick(() => {
                            this.onBackClick?.();
                        });
                    }, Stack);
                    this.observeComponentCreation2((elmtId, isInitialRender) => {
                        Text.create('\uE601');
                        Text.fontSize(27);
                        Text.fontColor(this.titleNView.titleColor ?? Color.Black);
                        Text.halfLeading(true);
                        Text.fontFamily(UniSystemIcons);
                    }, Text);
                    Text.pop();
                    Stack.pop();
                });
            }
            else {
                this.ifElseBranchUpdateFunction(1, () => {
                });
            }
        }, If);
        If.pop();
        Stack.pop();
        Flex.pop();
        Column.pop();
    }
    rerender() {
        this.updateDirtyElements();
    }
}
