import { $t } from '@/locale';
import { createHiddenDangerInfoTabs } from './hidden-danger-info-constants.js';

export { createHiddenDangerInfoTabs as createHiddenDangerProcessingTabs };

/** 流程审核弹层：对接人员选择页前使用的占位审核人 */
export const DEFAULT_FLOW_AUDITORS = [
  { id: '1', name: '用户1', dept: '生产部', selected: true },
  { id: '2', name: '用户2', dept: '生产部', selected: false },
];

export const AUDITOR_CANDIDATE_POOL = [
  { id: '3', name: '用户3', dept: '设备部' },
  { id: '4', name: '用户4', dept: '安全部' },
];

export function createProcessMethodTips() {
  return [
    $t('device.hazardManage.processMethodTip1'),
    $t('device.hazardManage.processMethodTip2'),
    $t('device.hazardManage.processMethodTip3'),
    $t('device.hazardManage.processMethodTip4'),
  ];
}

/** 工作流同意/发起类 operateVal */
export const PROCESSING_APPROVE_OPERATE_VALS = ['tongyi', 'faqi'];

/** 工作流退回/撤回类 operateVal */
export const PROCESSING_REJECT_OPERATE_VALS = ['tuihui', 'repeal'];

/** 工作流转交 operateVal */
export const PROCESSING_TRANSFER_OPERATE_VAL = 'weipai';
