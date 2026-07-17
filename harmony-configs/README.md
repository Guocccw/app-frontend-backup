# 鸿蒙 harmony-configs 说明

## 为何会报 `Unable to obtain the module type`

`harmony-configs` 下的文件会在 **HBuilderX 发行 / 运行到鸿蒙** 时 **原样覆盖** 到 `dist/build/app-harmony`（或 `unpackage/dist/dev/app-harmony`）。

若 `entry/src/main/module.json5` **只有** `requestPermissions`、缺少 `type: "entry"`、`abilities` 等字段，就会触发你看到的 hvigor 错误。**与是否 CLI 无直接关系**，而是覆盖了一个不完整的 `module.json5`。

**当前处理**：已删除不完整的 `entry/src/main/module.json5`。请先按下面步骤重新打包，再合并权限。

---

## 正确配置权限的步骤（官方流程）

1. **删除旧产物**（避免沿用坏文件）  
   - 删除 `dist/build/app-harmony`（或整个 `dist/build`）  
   - 如有 `unpackage/dist`，也可删掉后重来  

2. **HBuilderX 先「运行到鸿蒙」一次**（真机或模拟器）  
   - 会生成完整原生工程：`unpackage/dist/dev/app-harmony/entry/src/main/module.json5`  

3. **复制完整配置到 harmony-configs**  
   - 将 `unpackage/dist/dev/app-harmony/entry/src/main/module.json5`  
     复制为 `harmony-configs/entry/src/main/module.json5`  
   - 将同目录下 `resources/base/element/string.json` 与  
     `harmony-configs/entry/src/main/resources/base/element/string.json` **合并**（保留工程原有项，并加入本仓库的 `permission_*_reason`）  

4. **合并权限数组**  
   - 打开 `harmony-configs/entry/src/main/module.json5`  
   - 在 `module.requestPermissions` 中并入 `requestPermissions.fragment.json5` 里的条目（避免与已有项重复）  

5. **再次「发行 → App-Harmony-本地打包」**  

---

## 本仓库已提供的文件

| 文件 | 作用 |
|------|------|
| `entry/src/main/resources/base/element/string.json` | 相机/麦克风授权说明（对齐 iOS 隐私文案） |
| `requestPermissions.fragment.json5` | 待合并的权限列表（**不能单独当 module.json5**） |

震动权限在 `uni_modules/harmony-device/utssdk/app-harmony/module.json5`（`VIBRATE`），勿重复加入主工程。

NFC 读卡权限 `ohos.permission.NFC_TAG` 已在主工程 `requestPermissions` / fragment 中声明（reason 见 `permission_nfc_tag_reason`）；UTS 插件 `harmony-nfc` 内亦有声明以便打包编链。

## 横竖屏（与 `harmony-orientation`）

`EntryAbility.orientation` **不要** 写死 `"portrait"` 或 `"landscape"`。  
Ability 级方向优先级高于 `setPreferredOrientation`，写死竖屏会导致业务里 `lockAppScreenOrientation('landscape-primary')` 无效。

推荐：`"auto_rotation_restricted"`（允许代码动态锁横/竖屏，并受系统「旋转锁定」开关约束）。  
改 `module.json5` 后请删除 `unpackage/dist` 再 **运行到鸿蒙** 全量重编。

## 开发环境 HTTP 网关（内网 `http://192.168.x.x`）

鸿蒙默认禁止明文 HTTP，`uni.request` 会走 `fail` 并提示「接口请求异常」。

`network_config.json` **不是接口路径白名单**，而是 **网络安全配置**：

- `base-config.cleartext-traffic-permitted: true`：允许全局 HTTP 明文（内网调试必需；IMOM 服务器 IP 为登录后动态配置，无法逐 IP 写死）
- `domain-config`：可选，对特定 IP 额外声明（当前示例为 `.env.development` 网关 `192.168.13.103`）

已在 `module.json5` 的 `metadata` 中引用 `$profile:network_config`，**该文件有必要保留**。

改完后请删除 `unpackage/dist` 或 `dist/dev/app-harmony`，再 **运行到鸿蒙** 全量重编。

真机须与电脑在同一内网/VPN，且能访问你在「服务器设置」里配置的 `IP:端口`。

---

## 未在主工程声明的权限

按 [uni-app 鸿蒙 FAQ](https://uniapp.dcloud.net.cn/tutorial/harmony/runbuild.html#permission)：`uni.chooseImage` 走系统 Picker，**一般不需要** `READ_IMAGEVIDEO`（受控 ACL 权限）。
