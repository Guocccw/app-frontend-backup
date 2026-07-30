/** 从维修模块接口 failure 响应中提取首条 errmsg */
export function resolveRepairApiErrorMessage(payload, fallback = '') {
  if (!payload) {
    return fallback;
  }
  if (typeof payload === 'string') {
    return payload;
  }
  if (payload instanceof Error && payload.message) {
    return payload.message;
  }
  const errmsg =
    payload?.errors?.[0]?.errmsg ||
    payload?.data?.errors?.[0]?.errmsg ||
    payload?.response?.data?.errors?.[0]?.errmsg;
  if (errmsg) {
    return errmsg;
  }
  return payload?.message || payload?.msg || payload?.errMsg || fallback;
}
