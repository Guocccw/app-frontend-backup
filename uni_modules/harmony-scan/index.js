/**
 * 侧链占位，避免摇树删掉 UTS 包。
 *
 * embed 契约（三处 tag 须一致：scan.ets / 本注释 / 业务页）：
 * - tag：harmony-scan-layout
 * - 事件：@scanresult、@scanerror
 * - 编入原生：main.js import { ensureHarmonyScanEmbed } from '@/uni_modules/harmony-scan'
 *
 * 业务页使用 <embed tag="harmony-scan-layout">，勿从此文件 import API。
 */
export {};
