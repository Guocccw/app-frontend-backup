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

const LOADING_TEXT = '加载中...';
const EMPTY_TEXT = '暂无数据';
const FETCH_ERROR_TEXT = '摄像头数据加载失败';
const UNSUPPORTED_TEXT = '当前端暂不支持海康插件播放，请使用 H5 端查看';

const DEFAULT_FILTERS = {
  code: '',
  name: '',
  status: '2',
};

const statusOptions = [
  { id: '2', name: '全部' },
  { id: '1', name: '在线' },
  { id: '0', name: '离线' },
];

const search = reactive({ ...DEFAULT_FILTERS });
const tabs = ref([]);
const activeTabCode = ref('');
const isLoading = ref(false);

const showFilterPopup = ref(false);
const showVideoPopup = ref(false);
const videoMode = ref('live');
const selectedCamera = ref({});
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

    if (tabs.value.length === 0) {
      activeTabCode.value = '';
      return;
    }

    const activeExists = tabs.value.some(
      item => String(item.video?.code) === String(activeTabCode.value)
    );
    if (!activeExists) {
      activeTabCode.value = String(tabs.value[0].video?.code || '');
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

const handleFilterApply = nextFilters => {
  search.code = normalizeString(nextFilters?.code);
  search.name = normalizeString(nextFilters?.name);
  search.status = normalizeString(nextFilters?.status || '2');
  fetchCameraTreeData();
};

const handleFilterReset = nextFilters => {
  search.code = normalizeString(nextFilters?.code);
  search.name = normalizeString(nextFilters?.name);
  search.status = normalizeString(nextFilters?.status || '2');
  fetchCameraTreeData();
};

const handleTabChange = async code => {
  if (!code || String(code) === String(activeTabCode.value)) return;
  activeTabCode.value = String(code);
  await refreshActiveTabStatus();
};

const handleOpenVideo = (cameraItem, mode) => {
  let isH5 = false;
  // #ifdef H5
  isH5 = true;
  // #endif
  if (!isH5) {
    showToast(UNSUPPORTED_TEXT);
    return;
  }

  if (!activeTab.value?.video) {
    showToast(FETCH_ERROR_TEXT);
    return;
  }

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
