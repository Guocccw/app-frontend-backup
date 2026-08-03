import { GET } from '../service.js';

const ACCOUNT_MAIN = '/leapower-user/w/accountMains/account';

/** 获取账号详情，响应中的 totalPoints 为个人总积分。 */
export const getAccountMain = async (accountId) =>
  await GET(`${ACCOUNT_MAIN}/${accountId}/get`);
