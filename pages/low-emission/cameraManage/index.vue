<template>
  <view class="camera-manage-page">
    <CameraCardGrid
      :tabs="tabs"
      :active-tab-code="activeTabCode"
      :cameras="activeCameras"
      :loading="isLoading"
      :loading-text="LOADING_TEXT"
      :empty-text="EMPTY_TEXT"
      @open-filter="showFilterPopup = true"
      @change-tab="handleTabChange"
      @play-history="handleOpenVideo($event, 'history')"
      @play-live="handleOpenVideo($event, 'live')"
    />

    <CameraFilterPopup
      v-model:show="showFilterPopup"
      :filters="search"
      :status-options="statusOptions"
      @apply="handleFilterApply"
      @reset="handleFilterReset"
    />

    <CameraVideoPopup
      ref="videoPopupRef"
      v-model:show="showVideoPopup"
      :mode="videoMode"
      :camera="selectedCamera"
      :video="selectedVideo"
      @close="handleVideoPopupClose"
    />
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import CameraCardGrid from './components/CameraCardGrid.vue';
import CameraFilterPopup from './components/CameraFilterPopup.vue';
import CameraVideoPopup from './components/CameraVideoPopup.vue';

/**
 * @typedef {Object} CameraFilters
 * @property {string} code
 * @property {string} name
 * @property {string} status
 */

/**
 * @typedef {Object} CameraItem
 * @property {string} id
 * @property {Record<string, any>} camera
 * @property {string} channelNumber
 * @property {'0' | '1'} status
 */

/**
 * @typedef {Object} CameraVideo
 * @property {string=} id
 * @property {string=} code
 * @property {string=} name
 * @property {string=} username
 * @property {string=} userName
 * @property {string=} user
 * @property {string=} password
 * @property {string=} passwd
 * @property {string=} statusUrl
 * @property {string=} url
 * @property {string=} statusApiUrl
 * @property {string=} ip
 * @property {string=} host
 * @property {string=} deviceIp
 * @property {string | number=} port
 * @property {string | number=} devicePort
 */

/**
 * @typedef {Object} CameraTab
 * @property {CameraVideo} video
 * @property {CameraItem[]} cameraList
 */

const LOADING_TEXT = '\u52a0\u8f7d\u4e2d...';
const EMPTY_TEXT = '\u6682\u65e0\u6570\u636e';
const FETCH_ERROR_TEXT = '\u6444\u50cf\u5934\u6570\u636e\u52a0\u8f7d\u5931\u8d25';
const UNSUPPORTED_TEXT =
  '\u5f53\u524d\u7aef\u6682\u4e0d\u652f\u6301\u6d77\u5eb7\u63d2\u4ef6\u64ad\u653e\uff0c\u8bf7\u4f7f\u7528 H5 \u7aef\u67e5\u770b';

/** @type {CameraFilters} */
const DEFAULT_FILTERS = {
  code: '',
  name: '',
  status: '2',
};

const statusOptions = [
  { id: '2', name: '\u5168\u90e8' },
  { id: '1', name: '\u5728\u7ebf' },
  { id: '0', name: '\u79bb\u7ebf' },
];

/** @type {CameraFilters} */
const search = reactive({ ...DEFAULT_FILTERS });
/** @type {import('vue').Ref<CameraTab[]>} */
const tabs = ref([]);
const activeTabCode = ref('');
const isLoading = ref(false);

const showFilterPopup = ref(false);
const showVideoPopup = ref(false);
/** @type {import('vue').Ref<'live' | 'history'>} */
const videoMode = ref('live');
/** @type {import('vue').Ref<Record<string, any>>} */
const selectedCamera = ref({});
/** @type {import('vue').Ref<CameraVideo | Record<string, any>>} */
const selectedVideo = ref({});
const videoPopupRef = ref(null);

const showToast = title => {
  uni.showToast({
    title,
    icon: 'none',
  });
};

const pickFirst = (...values) => {
  for (const value of values) {
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const normalizeString = value => {
  if (value === undefined || value === null) return '';
  return String(value).trim();
};

const normalizeStatus = value => {
  const text = normalizeString(value);
  return text === '1' ? '1' : text === '0' ? '0' : '0';
};

const extractArrayData = data => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.records)) return data.data.records;
  if (Array.isArray(data?.data?.list)) return data.data.list;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.list)) return data.list;
  return [];
};

const getTagValue = (source, tagName) => {
  const match = source.match(new RegExp(`<${tagName}>([\\s\\S]*?)</${tagName}>`));
  return match?.[1] || '';
};

// 海康状态 XML 解析：优先 DOMParser，失败后回退正则，保证多环境下都可用。
const parseCameraStatusXML = xmlText => {
  const statusMap = new Map();
  if (!xmlText || typeof xmlText !== 'string') return statusMap;

  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
      const nodeList = xmlDoc.getElementsByTagName('InputProxyChannelStatus');
      Array.from(nodeList).forEach(node => {
        const id = node.getElementsByTagName('id')[0]?.textContent || '';
        const onlineText =
          node.getElementsByTagName('online')[0]?.textContent || 'false';
        if (id) {
          statusMap.set(String(id), {
            online: onlineText.toLowerCase() === 'true',
          });
        }
      });
      if (statusMap.size > 0) return statusMap;
    } catch (error) {
      console.error('[cameraManage] parse status xml failed:', error);
    }
  }

  const matchedBlocks =
    xmlText.match(/<InputProxyChannelStatus[\s\S]*?<\/InputProxyChannelStatus>/g) ||
    [];
  matchedBlocks.forEach(block => {
    const id = getTagValue(block, 'id');
    const onlineText = getTagValue(block, 'online');
    if (id) {
      statusMap.set(String(id), {
        online: String(onlineText).toLowerCase() === 'true',
      });
    }
  });

  return statusMap;
};

// 查询参数规则：固定 isDelete 条件 + 可选 code/name 条件。
const buildQueryParam = filters => {
  const condition = {
    connect: 'AND',
    children: [
      {
        property: 'isDelete',
        value: [false],
        operator: 'EQ',
        connect: 'SINGLE',
        children: null,
      },
    ],
  };

  const code = normalizeString(filters?.code);
  const name = normalizeString(filters?.name);

  if (code) {
    condition.children.push({
      property: 'camera.code',
      value: [code],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }

  if (name) {
    condition.children.push({
      property: 'camera.name',
      value: [name],
      operator: 'LIKE',
      connect: 'SINGLE',
      children: null,
    });
  }

  return {
    page: {
      orders: [
        {
          property: 'createdDate',
          direction: 'DESC',
        },
      ],
      page: 0,
      size: 1000,
    },
    condition,
  };
};

// 摄像头树归一化：字段优先取后端值，缺失时按约定兜底，保证页面渲染稳定。
const normalizeTabs = source => {
  const list = Array.isArray(source) ? source : [];

  return list
    .map((tab, tabIndex) => {
      const rawVideo = tab?.video || {};
      const videoCode = normalizeString(
        pickFirst(rawVideo.code, rawVideo.id, tab?.videoCode, `video-${tabIndex}`)
      );
      const videoName = normalizeString(
        pickFirst(rawVideo.name, rawVideo.videoName, videoCode, `分组${tabIndex + 1}`)
      );

      const rawCameraList = Array.isArray(tab?.cameraList) ? tab.cameraList : [];
      const cameraList = rawCameraList.map((item, cameraIndex) => {
        const camera = item?.camera || {};
        const cameraId = normalizeString(
          pickFirst(camera.id, item?.id, `${videoCode}-${cameraIndex + 1}`)
        );

        return {
          id: cameraId,
          camera: {
            ...camera,
            id: cameraId,
            name: normalizeString(
              pickFirst(camera.name, item?.name, `摄像头${cameraIndex + 1}`)
            ),
            code: normalizeString(pickFirst(camera.code, item?.code)),
          },
          channelNumber: normalizeString(
            pickFirst(item?.channelNumber, camera?.channelNumber, cameraIndex + 1)
          ),
          status: normalizeStatus(item?.status),
        };
      });

      return {
        video: {
          ...rawVideo,
          code: videoCode,
          name: videoName,
        },
        cameraList,
      };
    })
    .filter(item => item.video.code);
};

const buildStatusParam = video => {
  const username = normalizeString(
    pickFirst(video?.username, video?.userName, video?.user)
  );
  const password = normalizeString(pickFirst(video?.password, video?.passwd));

  if (!username || !password) return null;

  let url = normalizeString(
    pickFirst(video?.statusUrl, video?.url, video?.statusApiUrl)
  );

  if (!url) {
    const ip = normalizeString(pickFirst(video?.ip, video?.host, video?.deviceIp));
    const port = normalizeString(pickFirst(video?.port, video?.devicePort, '80'));
    if (!ip) return null;

    let protocol = 'http';
    if (typeof location !== 'undefined' && location.protocol === 'https:') {
      protocol = 'https';
    }

    const needPort =
      !(protocol === 'http' && port === '80') &&
      !(protocol === 'https' && port === '443');
    url = `${protocol}://${ip}${needPort ? `:${port}` : ''}/ISAPI/ContentMgmt/InputProxy/channels/status`;
  }

  return {
    url,
    username,
    password,
  };
};

const activeTab = computed(() => {
  const found = tabs.value.find(
    item => String(item.video?.code) === String(activeTabCode.value)
  );
  return found || tabs.value[0] || null;
});

const activeCameras = computed(() => {
  const source = Array.isArray(activeTab.value?.cameraList)
    ? activeTab.value.cameraList
    : [];

  const status = normalizeString(search.status || '2');
  const code = normalizeString(search.code).toLowerCase();
  const name = normalizeString(search.name).toLowerCase();

  return source.filter(item => {
    if (status !== '2' && normalizeStatus(item.status) !== status) return false;

    const cameraCode = normalizeString(item.camera?.code).toLowerCase();
    const cameraName = normalizeString(item.camera?.name).toLowerCase();

    if (code && !cameraCode.includes(code)) return false;
    if (name && !cameraName.includes(name)) return false;
    return true;
  });
});

const syncActiveTabCode = () => {
  if (tabs.value.length === 0) {
    activeTabCode.value = '';
    return false;
  }

  const activeExists = tabs.value.some(
    item => String(item.video?.code) === String(activeTabCode.value)
  );
  if (!activeExists) {
    activeTabCode.value = String(tabs.value[0].video?.code || '');
  }

  return Boolean(activeTabCode.value);
};

// 状态回填策略：先按通道号匹配，找不到再按序号兜底。
const applyCameraStatusToActiveTab = statusMap => {
  if (!activeTab.value) return;
  const currentCode = String(activeTab.value.video?.code);

  tabs.value = tabs.value.map(tab => {
    if (String(tab.video?.code) !== currentCode) return tab;

    const updatedList = tab.cameraList.map((item, index) => {
      const byChannel = statusMap.get(String(item.channelNumber));
      const byIndex = statusMap.get(String(index + 1));
      const statusItem = byChannel || byIndex;
      if (!statusItem) return item;

      return {
        ...item,
        status: statusItem.online ? '1' : '0',
      };
    });

    return {
      ...tab,
      cameraList: updatedList,
    };
  });
};

const refreshActiveTabStatus = async () => {
  if (!activeTab.value) return;

  const param = buildStatusParam(activeTab.value.video);
  if (!param) return;

  try {
    const xmlText = await uni.$API.lowEmission.getCameraStatus(param, {
      rawText: true,
    });
    const statusMap = parseCameraStatusXML(xmlText);
    if (statusMap.size > 0) {
      applyCameraStatusToActiveTab(statusMap);
    }
  } catch (error) {
    console.error('[cameraManage] get camera status failed:', error);
  }
};

const fetchCameraTreeData = async () => {
  isLoading.value = true;

  try {
    const res = await uni.$API.lowEmission.getCameraTree(buildQueryParam(search));
    tabs.value = normalizeTabs(extractArrayData(res));

    if (!syncActiveTabCode()) {
      return;
    }

    await refreshActiveTabStatus();
  } catch (error) {
    tabs.value = [];
    activeTabCode.value = '';
    console.error('[cameraManage] get camera tree failed:', error);
    showToast(FETCH_ERROR_TEXT);
  } finally {
    isLoading.value = false;
  }
};

const applySearchAndReload = nextFilters => {
  search.code = normalizeString(nextFilters?.code);
  search.name = normalizeString(nextFilters?.name);
  search.status = normalizeString(nextFilters?.status || '2');
  fetchCameraTreeData();
};

const handleFilterApply = nextFilters => {
  applySearchAndReload(nextFilters);
};

const handleFilterReset = nextFilters => {
  applySearchAndReload(nextFilters);
};

const handleTabChange = async code => {
  if (!code || String(code) === String(activeTabCode.value)) return;
  activeTabCode.value = String(code);
  await refreshActiveTabStatus();
};

// 视频播放前置校验：平台能力 + 当前激活分组视频信息。
const ensureCanOpenVideo = () => {
  let isH5 = false;
  // #ifdef H5
  isH5 = true;
  // #endif

  if (!isH5) {
    showToast(UNSUPPORTED_TEXT);
    return false;
  }

  if (!activeTab.value?.video) {
    showToast(FETCH_ERROR_TEXT);
    return false;
  }

  return true;
};

const handleOpenVideo = (cameraItem, mode) => {
  if (!ensureCanOpenVideo()) return;

  videoMode.value = mode;
  selectedCamera.value = {
    ...cameraItem.camera,
    channelNumber: cameraItem.channelNumber,
  };
  selectedVideo.value = {
    ...activeTab.value.video,
  };
  showVideoPopup.value = true;
};

const handleVideoPopupClose = () => {
  showVideoPopup.value = false;
};

onLoad(() => {
  fetchCameraTreeData();
});

onUnload(() => {
  videoPopupRef.value?.stopAndLogout?.();
});
</script>

<style lang="scss" scoped>
.camera-manage-page {
  min-height: 100vh;
  background: #edf2f8;
  display: flex;
  flex-direction: column;
}
</style>

