import { GET } from '../service.js';

/**
 * Web 端授权菜单，用于抽取生产监控 HighTopo 菜单。
 */
export const getAuthorizedMenus = async (params = {}) =>
  await GET(
    '/leapower-user/w/authorizations/getAuthorizedMenus',
    { asWeb: true, ...params },
    {
      hideLoading: true,
      header: {
        'Terminal-Type': 'OPEX',
        Accept: 'application/json, text/javascript, */*; q=0.01',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }
  );
