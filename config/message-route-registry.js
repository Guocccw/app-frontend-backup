export const MESSAGE_MENU_REFRESH_EVENT = 'message-menu-refresh';

const MESSAGE_ROUTE_REGISTRY = Object.freeze({
  qualityProportionRecord: ({ dataId }) =>
    `/pages/quality/quality-match-detail?id=${encodeURIComponent(dataId)}`,
  maintTask: ({ dataId }) =>
    `/pages/maintenance/maintenance-detail?id=${encodeURIComponent(dataId)}`,
  inspectWork: ({ dataId }) =>
    `/pages/repair/repair-info?id=${encodeURIComponent(dataId)}&needWf=1`,
  bugReport: ({ dataId }) =>
    `/pages/hidden-danger-manage/hidden-danger-information?id=${encodeURIComponent(dataId)}`,
  hiddenDangerMgt: ({ dataId }) =>
    `/pages/hidden-danger-manage/hidden-danger-information?id=${encodeURIComponent(dataId)}`,
  illegalRegistration: ({ dataId }) =>
    `/pages/illegal-registration/illegal-registration-detail?id=${encodeURIComponent(dataId)}`,
});

function getMessagePayload(record) {
  return record?.msg ? record : record?.raw?.msg ? record.raw : null;
}

export function getMessageRoute(record) {
  const payload = getMessagePayload(record);
  const menuNo = payload?.msg?.menuNo;
  const dataId = payload?.msg?.dataId;
  const routeBuilder = MESSAGE_ROUTE_REGISTRY[menuNo];

  if (!routeBuilder || dataId === null || dataId === undefined || dataId === '') {
    return '';
  }

  return routeBuilder({ dataId });
}

export function emitMessageMenuRefresh(record) {
  const payload = getMessagePayload(record);
  const menuNo = payload?.msg?.menuNo;
  if (!menuNo) return;

  uni.$emit(MESSAGE_MENU_REFRESH_EVENT, {
    menuNo,
    dataId: payload.msg.dataId,
  });
}

export function navigateMessageByRoute(record) {
  const route = getMessageRoute(record);
  if (!route) return false;

  uni.navigateTo({ url: route });
  return true;
}
