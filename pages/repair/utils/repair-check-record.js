import { $t } from '@/locale';
import { buildOssDownloadUrl } from '@/utils/attachment.js';
import { formatDateValue } from '@/components/common/date-picker';

/** 验收结论文案（对齐归档 eqtrepaircheckdetail） */
export const getCheckConclusionLabel = conclusion => {
  if (conclusion === 'QUALIFIED') {
    return $t('common.qualified');
  }
  if (conclusion === 'UNQUALIFIED') {
    return $t('common.unqualified');
  }
  return conclusion || '';
};

/**
 * 将详情 taskCheckList 转为展示结构
 * 对齐归档 page-eqt-repair-check-detail.listDisplay
 * 按验收时间升序排列（用例：按验收时间排列）
 */
export function mapTaskCheckListForDisplay(taskCheckList) {
  const list = (taskCheckList || []).map((item, index) => {
    const isQualified = item?.checkConclusion === 'QUALIFIED';
    const images = [];
    const audios = [];
    for (const att of item?.attachmentPackage?.attachments || []) {
      const url = buildOssDownloadUrl(att?.no || att?.url);
      if (!url) {
        continue;
      }
      const type = String(att?.type || '').toLowerCase();
      if (type === 'picture' || type === 'image') {
        images.push(url);
      } else if (type === 'audio' || type === 'video') {
        audios.push(url);
      }
    }
    const checkTime = item?.checkDateTime;
    return {
      id: item?.id || `check-${index}`,
      checkerName:
        item?.checkAccount?.personName ||
        item?.checkAccount?.name ||
        item?.checkerName ||
        '',
      conclusionLabel: getCheckConclusionLabel(item?.checkConclusion),
      isQualified,
      checkDateTime: checkTime || 0,
      time:
        formatDateValue(checkTime, 'YYYY/MM/DD HH:mm:ss') ||
        formatDateValue(checkTime, 'YYYY/MM/DD HH:mm') ||
        '',
      suggestion: item?.checkSuggestion || '',
      images,
      audios,
    };
  });
  return list.sort((a, b) => {
    const ta = Number(a.checkDateTime) || 0;
    const tb = Number(b.checkDateTime) || 0;
    return ta - tb;
  });
}
