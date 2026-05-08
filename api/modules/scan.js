import { POST, UPLOAD } from '../service.js';

const WORKORDER_UPLOAD_PATH =
  '/file/leapower-oss/upload/leapower-workorder/opTakePicture?';

export const uploadTakePicture = async params =>
  await UPLOAD(WORKORDER_UPLOAD_PATH, params, {
    timeout: 120000,
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

export const createQuickReport = async params =>
  await POST('/leapower-workorder/w/todoPool/v2/create', params, {
    header: {
      'terminal-type': 'OPEX',
      'X-Requested-With': 'XMLHttpRequest',
    },
  });

export const getQuickReportRecords = async (params = {}) => {
  const { page = 0, size = 10, orgId, reporterAccountId } = params;

  return await POST(
    '/leapower-workorder/w/todoPool',
    {
      page: {
        orders: [
          {
            property: 'id',
            direction: 'DESC',
          },
        ],
        page,
        size,
      },
      condition: {
        property: null,
        value: null,
        type: null,
        operator: null,
        connect: 'AND',
        children: [
          {
            property: 'orgId',
            value: [orgId],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
          {
            property: 'isDelete',
            value: [false],
            operator: 'EQ',
            connect: 'SINGLE',
            children: null,
          },
          {
            property: 'reporterAccountId',
            value: [reporterAccountId],
            operator: 'EQ',
            connect: 'SINGLE',
          },
          {
            property: 'sourceType',
            value: ['DANGER_PHOTOS'],
            operator: 'EQ',
            connect: 'SINGLE',
          },
        ],
      },
      addition: null,
    },
    {
      header: {
        'terminal-type': 'OPEX',
        'X-Requested-With': 'XMLHttpRequest',
      },
    }
  );
};
