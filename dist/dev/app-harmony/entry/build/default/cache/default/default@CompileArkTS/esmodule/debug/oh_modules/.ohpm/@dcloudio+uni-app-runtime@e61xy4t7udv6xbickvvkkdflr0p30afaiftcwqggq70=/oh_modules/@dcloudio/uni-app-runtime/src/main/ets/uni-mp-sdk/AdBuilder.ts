import { defineNativeEmbed } from "@normalized:N&&&@dcloudio/uni-mp-sdk/sdk&1.0.0";
import { NodeRenderType } from "@ohos:arkui.node";
import type { NativeEmbedBuilderOptions } from './types';
import { Ad, setAdServer } from "@normalized:N&&&@dcloudio/uni-mp-sdk/components/Ad&1.0.0";
import type { CustomEvent } from "@normalized:N&&&@dcloudio/uni-mp-sdk/components/Ad&1.0.0";
export { setAdServer };
interface AdBuilderOptions extends NativeEmbedBuilderOptions {
    adpid: string;
    disabled?: boolean;
    click: number;
    on?: Map<'load' | 'close' | 'error' | 'click' | 'adOpen' | 'adClick' | 'resize', (detail?: CustomEvent) => void>;
}
function AdBuilder(options: AdBuilderOptions, parent = null) {
    const __options__ = options;
    (parent ? parent : this).observeComponentCreation2((elmtId, isInitialRender, options = __options__) => {
        __Common__.create();
        __Common__.position({
            x: options.x,
            y: options.y,
        });
        __Common__.width(options.width);
        __Common__.height(options.height ? options.height : 300);
    }, __Common__);
    {
        (parent ? parent : this).observeComponentCreation2((elmtId, isInitialRender, options = __options__) => {
            if (isInitialRender) {
                let componentCall = new Ad(parent ? parent : this, {
                    adpid: options.adpid,
                    onLoad: options.on?.get('load'),
                    onClose: options.on?.get('close'),
                    onError: options.on?.get('error'),
                    onResize: options.on?.get('resize'),
                }, undefined, elmtId, () => { }, { page: "oh_modules/.ohpm/@dcloudio+uni-app-runtime@e61xy4t7udv6xbickvvkkdflr0p30afaiftcwqggq70=/oh_modules/@dcloudio/uni-app-runtime/src/main/ets/uni-mp-sdk/AdBuilder.ets", line: 19, col: 3 });
                ViewPU.create(componentCall);
                let paramsLambda = () => {
                    return {
                        adpid: options.adpid,
                        onLoad: options.on?.get('load'),
                        onClose: options.on?.get('close'),
                        onError: options.on?.get('error'),
                        onResize: options.on?.get('resize')
                    };
                };
                componentCall.paramsGenerator_ = paramsLambda;
            }
            else {
                (parent ? parent : this).updateStateVarsOfChildByElmtId(elmtId, {
                    adpid: options.adpid
                });
            }
        }, { name: "Ad" });
    }
    __Common__.pop();
}
defineNativeEmbed('ad', {
    builder: AdBuilder,
    nodeRenderType: NodeRenderType.RENDER_TYPE_DISPLAY
});
