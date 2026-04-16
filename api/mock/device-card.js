/**
 * 设备发卡功能 Mock 数据
 * 组织树结构：根组织 > 工厂 > 车间
 * 设备属于末级组织，有发卡状态和巡检方案绑定状态
 * RFID绑定数据属于设备
 */

// 组织树数据
export const mockOrganizations = [
  // 根组织
  { id: 'org-root', name: '组织架构', parentId: null, hasChildren: true },

  // 第一层：工厂
  { id: 'org-1', name: '工厂A', parentId: 'org-root', hasChildren: true },
  { id: 'org-2', name: '工厂B', parentId: 'org-root', hasChildren: true },

  // 第二层：车间（工厂A下属）
  { id: 'org-1-1', name: '车间A-1', parentId: 'org-1', hasChildren: false },
  { id: 'org-1-2', name: '车间A-2', parentId: 'org-1', hasChildren: false },
  { id: 'org-1-3', name: '车间A-3', parentId: 'org-1', hasChildren: false },

  // 第二层：车间（工厂B下属）
  { id: 'org-2-1', name: '车间B-1', parentId: 'org-2', hasChildren: false },
  { id: 'org-2-2', name: '车间B-2', parentId: 'org-2', hasChildren: false },
];

// 设备数据
export const mockDevices = [
  // 车间A-1的设备
  {
    id: 'dev-1-1-1',
    code: 'DEV-A1-001',
    name: '数控机床A1-001',
    orgId: 'org-1-1',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-1-1-2',
    code: 'DEV-A1-002',
    name: '数控机床A1-002',
    orgId: 'org-1-1',
    cardStatus: 'notIssued',
    schemeStatus: 'unbound',
  },
  {
    id: 'dev-1-1-3',
    code: 'DEV-A1-003',
    name: '激光切割机A1-003',
    orgId: 'org-1-1',
    cardStatus: 'issued',
    schemeStatus: 'unbound',
  },
  {
    id: 'dev-1-1-4',
    code: 'DEV-A1-004',
    name: '焊接机器人A1-004',
    orgId: 'org-1-1',
    cardStatus: 'notIssued',
    schemeStatus: 'bound',
  },

  // 车间A-2的设备
  {
    id: 'dev-1-2-1',
    code: 'DEV-A2-001',
    name: '注塑机A2-001',
    orgId: 'org-1-2',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-1-2-2',
    code: 'DEV-A2-002',
    name: '注塑机A2-002',
    orgId: 'org-1-2',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-1-2-3',
    code: 'DEV-A2-003',
    name: '冲压机A2-003',
    orgId: 'org-1-2',
    cardStatus: 'notIssued',
    schemeStatus: 'unbound',
  },

  // 车间A-3的设备
  {
    id: 'dev-1-3-1',
    code: 'DEV-A3-001',
    name: '装配线A3-001',
    orgId: 'org-1-3',
    cardStatus: 'issued',
    schemeStatus: 'unbound',
  },
  {
    id: 'dev-1-3-2',
    code: 'DEV-A3-002',
    name: '包装机A3-002',
    orgId: 'org-1-3',
    cardStatus: 'notIssued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-1-3-3',
    code: 'DEV-A3-003',
    name: '输送带A3-003',
    orgId: 'org-1-3',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-1-3-4',
    code: 'DEV-A3-004',
    name: '码垛机A3-004',
    orgId: 'org-1-3',
    cardStatus: 'notIssued',
    schemeStatus: 'unbound',
  },
  {
    id: 'dev-1-3-5',
    code: 'DEV-A3-005',
    name: '分拣机A3-005',
    orgId: 'org-1-3',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },

  // 车间B-1的设备
  {
    id: 'dev-2-1-1',
    code: 'DEV-B1-001',
    name: '压缩机B1-001',
    orgId: 'org-2-1',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-2-1-2',
    code: 'DEV-B1-002',
    name: '离心机B1-002',
    orgId: 'org-2-1',
    cardStatus: 'notIssued',
    schemeStatus: 'unbound',
  },
  {
    id: 'dev-2-1-3',
    code: 'DEV-B1-003',
    name: '反应釜B1-003',
    orgId: 'org-2-1',
    cardStatus: 'issued',
    schemeStatus: 'unbound',
  },

  // 车间B-2的设备
  {
    id: 'dev-2-2-1',
    code: 'DEV-B2-001',
    name: '检测仪B2-001',
    orgId: 'org-2-2',
    cardStatus: 'notIssued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-2-2-2',
    code: 'DEV-B2-002',
    name: '测试台B2-002',
    orgId: 'org-2-2',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
  {
    id: 'dev-2-2-3',
    code: 'DEV-B2-003',
    name: '校准设备B2-003',
    orgId: 'org-2-2',
    cardStatus: 'notIssued',
    schemeStatus: 'unbound',
  },
  {
    id: 'dev-2-2-4',
    code: 'DEV-B2-004',
    name: '分析仪器B2-004',
    orgId: 'org-2-2',
    cardStatus: 'issued',
    schemeStatus: 'bound',
  },
];

// RFID绑定数据
export const mockRfidBindings = [
  // dev-1-1-1 的绑定
  {
    id: 'rfid-1',
    deviceId: 'dev-1-1-1',
    cardNo: 'RF001-A1-001',
    createdTime: '2025-01-15 09:30:00',
  },
  {
    id: 'rfid-2',
    deviceId: 'dev-1-1-1',
    cardNo: 'RF002-A1-001',
    createdTime: '2025-01-15 09:35:00',
  },

  // dev-1-1-3 的绑定
  {
    id: 'rfid-3',
    deviceId: 'dev-1-1-3',
    cardNo: 'RF003-A1-003',
    createdTime: '2025-01-16 10:00:00',
  },

  // dev-1-2-1 的绑定
  {
    id: 'rfid-4',
    deviceId: 'dev-1-2-1',
    cardNo: 'RF004-A2-001',
    createdTime: '2025-01-17 14:20:00',
  },

  // dev-1-2-2 的绑定
  {
    id: 'rfid-5',
    deviceId: 'dev-1-2-2',
    cardNo: 'RF005-A2-002',
    createdTime: '2025-01-17 15:00:00',
  },

  // dev-1-3-1 的绑定
  {
    id: 'rfid-6',
    deviceId: 'dev-1-3-1',
    cardNo: 'RF006-A3-001',
    createdTime: '2025-01-18 08:45:00',
  },

  // dev-1-3-3 的绑定
  {
    id: 'rfid-7',
    deviceId: 'dev-1-3-3',
    cardNo: 'RF007-A3-003',
    createdTime: '2025-01-18 11:30:00',
  },

  // dev-1-3-5 的绑定
  {
    id: 'rfid-8',
    deviceId: 'dev-1-3-5',
    cardNo: 'RF008-A3-005',
    createdTime: '2025-01-19 09:00:00',
  },
  {
    id: 'rfid-9',
    deviceId: 'dev-1-3-5',
    cardNo: 'RF009-A3-005',
    createdTime: '2025-01-19 09:10:00',
  },

  // dev-2-1-1 的绑定
  {
    id: 'rfid-10',
    deviceId: 'dev-2-1-1',
    cardNo: 'RF010-B1-001',
    createdTime: '2025-01-20 10:15:00',
  },

  // dev-2-1-3 的绑定
  {
    id: 'rfid-11',
    deviceId: 'dev-2-1-3',
    cardNo: 'RF011-B1-003',
    createdTime: '2025-01-20 14:30:00',
  },

  // dev-2-2-2 的绑定
  {
    id: 'rfid-12',
    deviceId: 'dev-2-2-2',
    cardNo: 'RF012-B2-002',
    createdTime: '2025-01-21 08:00:00',
  },

  // dev-2-2-4 的绑定
  {
    id: 'rfid-13',
    deviceId: 'dev-2-2-4',
    cardNo: 'RF013-B2-004',
    createdTime: '2025-01-21 11:45:00',
  },
];

// 生成唯一ID
let bindingIdCounter = 100;
const generateBindingId = () => `rfid-${++bindingIdCounter}`;

/**
 * 模拟网络延迟
 * @param {number} ms - 延迟毫秒数
 */
const sleep = (ms = 300) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * 获取指定父组织的子组织列表
 * @param {string|null} parentId - 父组织ID，null表示获取根组织
 * @returns {Promise<{status: string, data: Array}>}
 */
export async function getChildOrganizations(parentId) {
  await sleep(350);

  const children = mockOrganizations.filter(org => org.parentId === parentId);

  return {
    status: 'success',
    data: children.map(org => ({
      id: org.id,
      name: org.name,
      hasChildren: org.hasChildren,
    })),
  };
}

/**
 * 获取指定组织下的设备列表
 * @param {string} orgId - 组织ID
 * @param {Object} filters - 筛选条件
 * @param {string} filters.search - 搜索关键词（设备编号或名称）
 * @param {string} filters.cardStatus - 发卡状态筛选
 * @param {string} filters.schemeStatus - 巡检方案状态筛选
 * @returns {Promise<{status: string, data: Array}>}
 */
export async function getDevicesByOrg(orgId, filters = {}) {
  await sleep(400);

  let devices = mockDevices.filter(dev => dev.orgId === orgId);

  // 搜索过滤
  if (filters.search) {
    const keyword = filters.search.toLowerCase();
    devices = devices.filter(
      dev =>
        dev.code.toLowerCase().includes(keyword) ||
        dev.name.toLowerCase().includes(keyword)
    );
  }

  // 发卡状态过滤
  if (filters.cardStatus && filters.cardStatus !== 'all') {
    devices = devices.filter(dev => dev.cardStatus === filters.cardStatus);
  }

  // 巡检方案状态过滤
  if (filters.schemeStatus && filters.schemeStatus !== 'all') {
    devices = devices.filter(dev => dev.schemeStatus === filters.schemeStatus);
  }

  return {
    status: 'success',
    data: devices.map(dev => ({
      id: dev.id,
      code: dev.code,
      name: dev.name,
      cardStatus: dev.cardStatus,
      schemeStatus: dev.schemeStatus,
    })),
  };
}

/**
 * 获取设备的RFID绑定列表
 * @param {string} deviceId - 设备ID
 * @returns {Promise<{status: string, data: Array}>}
 */
export async function getRfidsByDevice(deviceId) {
  await sleep(300);

  const bindings = mockRfidBindings.filter(b => b.deviceId === deviceId);

  return {
    status: 'success',
    data: bindings.map(b => ({
      id: b.id,
      deviceId: b.deviceId,
      cardNo: b.cardNo,
      createdTime: b.createdTime,
    })),
  };
}

/**
 * 添加RFID绑定
 * @param {string} deviceId - 设备ID
 * @param {string} cardNo - RFID卡号
 * @returns {Promise<{status: string, data: Object}>}
 */
export async function addRfidBinding(deviceId, cardNo) {
  await sleep(500);

  const newBinding = {
    id: generateBindingId(),
    deviceId,
    cardNo,
    createdTime: new Date()
      .toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
      .replace(/\//g, '-'),
  };

  mockRfidBindings.push(newBinding);

  // 更新设备的发卡状态
  const device = mockDevices.find(d => d.id === deviceId);
  if (device) {
    device.cardStatus = 'issued';
  }

  return {
    status: 'success',
    data: newBinding,
  };
}

/**
 * 删除RFID绑定
 * @param {string} bindingId - 绑定记录ID
 * @returns {Promise<{status: string, data: null}>}
 */
export async function deleteRfidBinding(bindingId) {
  await sleep(400);

  const index = mockRfidBindings.findIndex(b => b.id === bindingId);
  if (index !== -1) {
    const deleted = mockRfidBindings.splice(index, 1)[0];

    // 检查设备是否还有其他绑定，如果没有则更新发卡状态
    const deviceBindings = mockRfidBindings.filter(
      b => b.deviceId === deleted.deviceId
    );
    if (deviceBindings.length === 0) {
      const device = mockDevices.find(d => d.id === deleted.deviceId);
      if (device) {
        device.cardStatus = 'notIssued';
      }
    }
  }

  return {
    status: 'success',
    data: null,
  };
}

