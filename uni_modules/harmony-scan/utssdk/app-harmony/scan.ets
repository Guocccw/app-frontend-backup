/**
 * =============================================================================
 * harmony-scan embed 原生扫码（ArkTS）
 * =============================================================================
 *
 * 【embed 如何生效 — 四步链路，tag 三处必须一致】
 *
 * 1. 本文件末尾 defineNativeEmbed('harmony-scan-layout', …)
 *    → 向 uni-app 鸿蒙运行时注册「名为 harmony-scan-layout 的原生组件」
 *
 * 2. index.uts import 本文件 + main.js 具名 import ensureHarmonyScanEmbed()
 *    → 让 HBuilderX 把本 UTS 包编入鸿蒙原生工程（否则 Vue 里 <embed> 找不到实现）
 *
 * 3. 业务页 <embed tag="harmony-scan-layout" :options @scanresult>
 *    → uni-app 根据 tag 找到上面的 Builder，把 options/事件传进来
 *
 * 4. ScanLayoutBuilder → ImomHarmonyScanComponent → XComponent 相机预览 + Scan Kit 识别
 *
 * 【关键 import 说明】
 * - defineNativeEmbed：uni-app 提供的注册 API，把 ArkUI Builder 绑定到 Vue <embed> 的 tag
 * - NativeEmbedBuilderOptions：Vue :options 传入的原生侧选项基类（含 width/height/on 等）
 * - NodeRenderType.RENDER_TYPE_TEXTURE：原生节点以纹理方式合成到页面（相机预览常用）
 *
 * 参考：https://ask.dcloud.net.cn/article/42236
 *       https://developer.huawei.com/consumer/cn/doc/harmonyos-references/scan-customscan-api
 */
import abilityAccessCtrl from '@ohos.abilityAccessCtrl'
import type common from '@ohos.app.ability.common'
import { customScan, scanBarcode, scanCore } from '@kit.ScanKit'
import { BusinessError } from '@kit.BasicServicesKit'
// uni-app 鸿蒙运行时：注册 embed 组件，供 Vue <embed tag="..."> 挂载
import { defineNativeEmbed, NativeEmbedBuilderOptions } from '@dcloudio/uni-app-runtime'
import { NodeRenderType } from '@kit.ArkUI'
import hilog from '@ohos.hilog'
const TAG: string = '[harmony-scan]'

interface ScanLayoutBuilderOptions extends NativeEmbedBuilderOptions {
	// 以下字段由 Vue pages/mine/scan/code.vue 的 :options 传入
	enableMultiMode?: boolean
	enableAlbum?: boolean
	embedWidthPx?: number
	embedHeightPx?: number
}
interface ScanResultEventDetail {
	results: Array<scanBarcode.ScanResult>
	text: string
}

interface ScanErrorEventDetail {
	message: string
}

@Component
struct ImomHarmonyScanComponent {
	@Prop enableMultiMode: boolean
	@Prop enableAlbum: boolean
	@Prop embedWidthPx: number
	@Prop embedHeightPx: number
	onScanResult?: Function
	onScanError?: Function
	@State userGrant: boolean = false
	@State surfaceId: string = ''
	private mXComponentController: XComponentController = new XComponentController()
	private scanBusy: boolean = false
	private scanInited: boolean = false
	private scanStarted: boolean = false
	private canUseScan: boolean = canIUse('SystemCapability.Multimedia.Scan.ScanBarcode')

	aboutToAppear(): void {
		this.bootstrap()
	}

	aboutToDisappear(): void {
		this.releaseScan()
	}

	/** 组件挂载：权限 → init；相机 surface 就绪后由 XComponent.onLoad 调 startScanStream */
	async bootstrap(): Promise<void> {
		if (!this.canUseScan) {
			hilog.error(0x0001, TAG, 'ScanBarcode capability not supported')
			this.emitScanError('当前设备不支持扫码能力')
			return
		}

		const granted = await this.requestCameraPermission()
		if (!granted) {
			hilog.error(0x0001, TAG, 'camera permission denied')
			this.emitScanError('未获得相机权限')
			return
		}
		this.userGrant = true
		try {
			customScan.init({
				scanTypes: [scanCore.ScanType.ALL],
				enableMultiMode: this.enableMultiMode ?? false,
				enableAlbum: this.enableAlbum ?? false
			})
			this.scanInited = true
		} catch (error) {
			const err = error as BusinessError
			hilog.error(0x0001, TAG, `init fail code=${err.code} msg=${err.message}`)
			this.emitScanError('扫码初始化失败')
		}
	}

	/** 页面/embed 销毁时释放扫码资源（stop + release），与 init/bootstrap 成对 */
	releaseScan(): void {
		this.scanBusy = false
		if (this.scanStarted) {
			this.scanStarted = false
			try {
				customScan.stop()
			} catch (error) {
				const err = error as BusinessError
				hilog.error(0x0001, TAG, `stop fail ${err.message}`)
			}
		}
		if (this.scanInited) {
			this.scanInited = false
			try {
				customScan.release()
			} catch (error) {
				const err = error as BusinessError
				hilog.error(0x0001, TAG, `release fail ${err.message}`)
			}
		}
	}

	/** 首次进入申请相机权限；已授权时系统直接返回，不会重复弹窗 */
	async requestCameraPermission(): Promise<boolean> {
		const context = this.getUIContext().getHostContext() as common.UIAbilityContext
		const atManager = abilityAccessCtrl.createAtManager()
		try {
			const grantStatus = await atManager.requestPermissionsFromUser(context, ['ohos.permission.CAMERA'])
			const results = grantStatus.authResults
			for (let i = 0; i < results.length; i++) {
				if (results[i] === 0) {
					return true
				}
			}
		} catch (error) {
			const err = error as BusinessError
			hilog.error(0x0001, TAG, `requestPermissions fail ${err.message}`)
		}
		return false
	}

	/** 扫码成功：组装 detail 后回调 Vue @scanresult（e.detail.text / e.detail.results） */
	emitScanResult(result: Array<scanBarcode.ScanResult>): void {
		if (!result || result.length === 0) {
			return
		}
		const text = result[0].originalValue ?? ''
		if (!text || !this.onScanResult) {
			return
		}
		const detail: ScanResultEventDetail = {
			results: result,
			text: text
		}
		this.onScanResult({ detail: detail })
	}

	emitScanError(message: string): void {
		if (!this.onScanError) {
			return
		}
		const detail: ScanErrorEventDetail = {
			message: message
		}
		this.onScanError({ detail: detail })
	}

	getViewWidthVp(): number {
		const px = this.embedWidthPx > 0 ? this.embedWidthPx : 360
		return this.getUIContext().px2vp(px)
	}

	getViewHeightVp(): number {
		const px = this.embedHeightPx > 0 ? this.embedHeightPx : 640
		return this.getUIContext().px2vp(px)
	}

	/**
	 * 在 XComponent surface 上启动一轮 customScan 识别。
	 * 方案 A：识别成功后不 stop，相机预览保持；本轮结束后自动 start 下一轮，对齐 plus.barcode 可持续扫码。
	 * 页面销毁时由 releaseScan 统一 stop + release。
	 */
	startScanStream(): void {
		if (!this.surfaceId || this.scanBusy || !this.scanInited || !this.canUseScan) {
			return
		}
		this.scanBusy = true
		const viewControl: customScan.ViewControl = {
			width: this.getViewWidthVp(),
			height: this.getViewHeightVp(),
			surfaceId: this.surfaceId
		}
		try {
			this.scanStarted = true
			customScan.start(viewControl).then((scanResult: Array<scanBarcode.ScanResult>) => {
				this.scanBusy = false
				if (scanResult && scanResult.length > 0) {
					this.emitScanResult(scanResult)
					// 不调用 customScan.stop()：签名码等由 Vue 拦截后仍可继续扫；普通码跳转离页后 releaseScan 收尾
					if (this.scanInited && this.canUseScan && this.surfaceId) {
						this.startScanStream()
					}
				}
			}).catch((error: BusinessError) => {
				hilog.error(0x0001, TAG, `start fail code=${error.code} msg=${error.message}`)
				this.scanStarted = false
				this.scanBusy = false
			})
		} catch (error) {
			const err = error as BusinessError
			hilog.error(0x0001, TAG, `start throw ${err.message}`)
			this.scanStarted = false
			this.scanBusy = false
		}
	}

	build() {
		if (this.userGrant) {
			XComponent({
				id: 'imomHarmonyScanSurface',
				type: XComponentType.SURFACE,
				controller: this.mXComponentController
			})
				.onLoad(() => {
					this.surfaceId = this.mXComponentController.getXComponentSurfaceId()
					this.startScanStream()
				})
				.width('100%')
				.height('100%')
		}
	}
}

/**
 * embed 挂载入口：uni-app 根据 tag 调用此 Builder，将 Vue 的 options/事件桥接到 ArkTS 组件
 * - options.width/height：embed 占位尺寸（来自 Vue :style）
 * - options.on.get('scanresult')：对应 Vue @scanresult（事件名小写、无 on 前缀）
 */
@Builder
function ScanLayoutBuilder(options: ScanLayoutBuilderOptions) {
	ImomHarmonyScanComponent({
		enableMultiMode: options.enableMultiMode ?? false,
		enableAlbum: options.enableAlbum ?? false,
		embedWidthPx: options.embedWidthPx ?? 0,
		embedHeightPx: options.embedHeightPx ?? 0,
		onScanResult: options?.on?.get?.('scanresult'),
		onScanError: options?.on?.get?.('scanerror')
	})
		.width(options.width)
		.height(options.height)
}

// 注册名 harmony-scan-layout 必须与业务页 <embed tag="harmony-scan-layout"> 完全一致
defineNativeEmbed('harmony-scan-layout', {
	builder: ScanLayoutBuilder,
	nodeRenderType: NodeRenderType.RENDER_TYPE_TEXTURE
})