# Imom-AppFunction 原生插件

对齐 `Util.getAppFunction({ type })` 与 `app-operation` 中 `WebBrowserPresenter` 的测温 / 测振 / 热成像能力。

## JS 调用

```js
const plugin = uni.requireNativePlugin('Imom-AppFunction');
plugin.getAppFunction({ type: 'get_tmp' }, res => {
  // res: 温度字符串 或 测振 VibraDTO JSON 字符串
});
```

支持的 `type`（与一致）：

| type                            | 含义                        |
| ------------------------------- | --------------------------- |
| `get_tmp` / `get_tmp_quick`     | 蓝牙测温                    |
| `get_acc` / `get_acc_quick`     | 加速度测振                  |
| `get_speed` / `get_speed_quick` | 速度测振                    |
| `thermal`                       | 热成像测温（仅 S60）        |
| `is_s60`                        | `Build.MODEL.equals("S60")` |

业务层已封装在：

- `pages/inspection-task/utils/app-function-bridge.js`
- `pages/inspection-task/utils/inspection-measure.js`

## 自定义基座要求

本插件通过**反射**调用 app-operation 中的类，自定义基座 / 离线打包必须打入：

- `com.kisen.ppm.v4.activity.BluetoothMeasureActivity`
- `com.kisen.ppm.v4.activity.WaveformsActivity`（测振 JSON）
- `com.kisen.ppm.v4.util.bluetooth.BleManager`
- `com.flir.flironeexampleapplication.GLPreviewActivity`（热成像，`thermalJZD` 模块）
- 以及上述类依赖的 BLE / FLIR 资源与 so

建议：以 app-operation 为基座源，合并 uni-app 离线打包；或将上述模块依赖进 Android 壳工程后再打自定义调试基座。

## HBuilderX 配置

1. 本目录已在工程 `nativeplugins/Imom-AppFunction`
2. `manifest.json` → App 原生插件配置 → 勾选 **Imom-AppFunction**
3. 制作自定义调试基座后，真机运行验证测温测振

## 说明

- `*_quick`：仅在 BleManager 已连接时尝试快速读；当前实现未连上则返回空，前端会自动走全量 Activity（与一致）。
- 鸿蒙：暂无对等 BLE/热成像插件；`#ifdef APP-HARMONY` 下 `getAppFunction` 返回 null，页面提示不可用。
