import { $t } from '@/locale';
import { createHiddenDangerInfoTabs } from './hidden-danger-info-constants.js';

export { createHiddenDangerInfoTabs as createHiddenDangerProcessingTabs };

export function createProcessMethodTips() {
  return [
    $t('ehs.processMethodTip1'),
    $t('ehs.processMethodTip2'),
    $t('ehs.processMethodTip3'),
    $t('ehs.processMethodTip4'),
  ];
}

/** 工作流同意/发起类 operateVal */
export const PROCESSING_APPROVE_OPERATE_VALS = ['tongyi', 'faqi'];

/** 工作流退回/撤回类 operateVal */
export const PROCESSING_REJECT_OPERATE_VALS = ['tuihui', 'repeal'];

/** 工作流转交 operateVal */
export const PROCESSING_TRANSFER_OPERATE_VAL = 'weipai';
