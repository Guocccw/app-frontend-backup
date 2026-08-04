
import { computed, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { useDictStore } from '@/stores/dict.js';
import {
  buildAttachmentPackage,
  collectChooseImagePaths,
  createLocalImageItem,
  resolveBugReportImageUrl,
  uploadBugReportMedia,
} from '@/pages/hidden-danger-manage/utils/bug-report-attachment.js';
import {
  DEFAULTING_PARTY,
  DEFAULTING_PARTY_DICT,
} from '../utils/illegal-registration-list-constants.js';
import {
  ADD_ILLEGAL_MAX_IMAGE_COUNT,
  ILLEGAL_LIST_REFRESH_KEY,
  ILLEGAL_SOURCE,
  SOURCE_OF_VIOLATION_DICT,
} from '../utils/add-illegal-registration-constants.js';
import {
  buildCreateIllegalPayload,
  createEmptyAddIllegalForm,
  formatAddIllegalDatetime,
  getDefaultersDisplay,
  getDepartmentDisplay,
  getPartyDisplayLabel,
  validateAddIllegalForm,
} from '../utils/add-illegal-registration-form.js';
import { ILLEGAL_REGISTRATION_THEME } from '../utils/illegal-registration-theme.js';

/** 新增违章登记：表单状态、选择器与提交（对齐归档 addbreakrule） */
export function useAddIllegalRegistration() {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const dictStore = useDictStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );
  const userId = computed(
    () => userStore.userInfo?.id || userStore.userInfo?.accountId || ''
  );

  const form = reactive(createEmptyAddIllegalForm());
  const isSubmitting = ref(false);

  const partyPickerShow = ref(false);
  const datetimePickerShow = ref(false);
  const datetimePickerValue = ref(Date.now());
  const deptPickerShow = ref(false);
  const accountPickerShow = ref(false);
  const admissionPickerShow = ref(false);
  const areaPickerShow = ref(false);

  const partyOptions = computed(() => {
    const opts = dictStore.getOptions(DEFAULTING_PARTY_DICT);
    if (opts.length) {
      return opts.map(item => ({
        label: item.label,
        value: item.value || item.item?.key || item.key,
      }));
    }
    return [
      {
        label: t('ehs.illegalPartyInside'),
        value: DEFAULTING_PARTY.INSIDE,
      },
      {
        label: t('ehs.illegalPartyRelated'),
        value: DEFAULTING_PARTY.RELATED,
      },
    ];
  });

  const partyPickerColumns = computed(() => [partyOptions.value]);

  const isInside = computed(
    () => form.defaultingParty === DEFAULTING_PARTY.INSIDE
  );

  const partyLabel = computed(() =>
    getPartyDisplayLabel(form.defaultingParty, (cat, key) =>
      dictStore.getLabel(cat, key, '')
    )
  );

  const departmentLabel = computed(() => getDepartmentDisplay(form, t));

  const defaultersLabel = computed(() => getDefaultersDisplay(form));

  const timeLabel = computed(() => formatAddIllegalDatetime(form.defaultTime));

  const regionLabel = computed(() => form.region?.name || '');

  // 违章来源只读展示：优先字典，缺省为「违章登记」
  const sourceLabel = computed(() => {
    const fromDict = dictStore.getLabel(
      SOURCE_OF_VIOLATION_DICT,
      form.source || ILLEGAL_SOURCE.REGISTRATION,
      ''
    );
    return fromDict || t('ehs.illegalAddSourceRegistration');
  });

  const maxImageCount = ADD_ILLEGAL_MAX_IMAGE_COUNT;

  const deptPickerMode = computed(() =>
    isInside.value ? 'dept' : 'supplier'
  );

  const canSelectDefaulter = computed(
    () => Boolean(form.department || form.supplier)
  );

  const accountDepUuid = computed(() =>
    isInside.value ? form.department?.uuid || '' : ''
  );

  const accountDepId = computed(() =>
    isInside.value ? form.department?.id || '' : ''
  );

  const resolveImageUrl = item => resolveBugReportImageUrl(item);

  const initAddIllegalPage = async () => {
    Object.assign(form, createEmptyAddIllegalForm(orgId.value));
    try {
      await dictStore.ensureLoaded();
    } catch (error) {
      console.warn('[新增违章] 字典加载失败:', error);
    }
  };

  const onSelectParty = () => {
    partyPickerShow.value = true;
  };

  const onPartyConfirm = e => {
    const item = e?.value?.[0];
    const nextValue =
      (item && typeof item === 'object' ? item.value : item) ||
      DEFAULTING_PARTY.INSIDE;
    if (nextValue !== form.defaultingParty) {
      // 切换违约方时清空部门与违约人（对齐归档 clickDefaultingParty）
      form.defaultingParty = nextValue;
      form.department = null;
      form.supplier = null;
      form.defaulters = [];
      form.personAdmissions = [];
    }
    partyPickerShow.value = false;
  };

  const onSelectDepartment = () => {
    deptPickerShow.value = true;
  };

  const onDepartmentConfirm = dept => {
    if (isInside.value) {
      form.department = {
        id: dept.id,
        name: dept.name,
        uuid: dept.uuid || null,
      };
      form.supplier = null;
    } else {
      form.supplier = { id: dept.id, name: dept.name };
      form.department = null;
    }
    form.defaulters = [];
    form.personAdmissions = [];
    deptPickerShow.value = false;
  };

  const onSelectDefaulter = () => {
    if (!canSelectDefaulter.value) {
      showNoticeModal({ title: t('ehs.illegalAddSelectDeptFirst'), icon: 'none' });
      return;
    }
    if (isInside.value) {
      accountPickerShow.value = true;
    } else {
      admissionPickerShow.value = true;
    }
  };

  const onAccountConfirm = users => {
    form.defaulters = (users || [])
      .filter(user => user && user.id)
      .map(user => ({
        id: user.id,
        personName: user.personName || user.name || '',
        name: user.personName || user.name || '',
      }));
    form.personAdmissions = [];
    accountPickerShow.value = false;
  };

  const onAdmissionConfirm = rows => {
    form.personAdmissions = (rows || []).map(item => ({
      id: item.id,
      personName: item.personName || item.name || '',
      name: item.personName || item.name || '',
    }));
    form.defaulters = [];
    admissionPickerShow.value = false;
  };

  const onSelectTime = () => {
    datetimePickerValue.value = form.defaultTime || Date.now();
    datetimePickerShow.value = true;
  };

  const onDatetimeConfirm = e => {
    const ts = e?.value ?? datetimePickerValue.value;
    form.defaultTime = Number(ts) || Date.now();
    datetimePickerShow.value = false;
  };

  const onSelectRegion = () => {
    areaPickerShow.value = true;
  };

  const onRegionConfirm = item => {
    form.region = item ? { id: item.id, name: item.name } : null;
    areaPickerShow.value = false;
  };

  const onAddImage = () => {
    const remain = ADD_ILLEGAL_MAX_IMAGE_COUNT - form.images.length;
    if (remain <= 0) {
      showNoticeModal({
        title: t('ehs.illegalAddImageLimit'),
        icon: 'none',
      });
      return;
    }
    uni.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        const paths = collectChooseImagePaths(res, remain);
        paths.forEach(path => {
          form.images.push(createLocalImageItem(path));
        });
      },
    });
  };

  const onRemoveImage = index => {
    form.images.splice(index, 1);
  };

  const onPreviewImage = index => {
    const urls = form.images
      .map(item => resolveImageUrl(item))
      .filter(Boolean);
    if (!urls.length) return;
    uni.previewImage({
      urls,
      current: urls[index] || urls[0],
    });
  };

  const doSubmit = async () => {
    if (isSubmitting.value) return;
    const errorMsg = validateAddIllegalForm(form, t);
    if (errorMsg) {
      showNoticeModal({ title: errorMsg, icon: 'none' });
      return;
    }
    if (!orgId.value || !userId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return;
    }

    uni.showModal({
      title: t('common.tip'),
      content: t('ehs.illegalAddConfirmSubmit'),
      success: async ({ confirm }) => {
        if (!confirm) return;
        isSubmitting.value = true;
        try {
          // 先上传本地图片，再提交业务数据（对齐归档 afterUpload）
          await uploadBugReportMedia(API.illegalRegistration.uploadIllegalAttachments, {
            images: form.images,
          });
          const payload = buildCreateIllegalPayload(
            form,
            userId.value,
            orgId.value
          );
          // buildCreateIllegalPayload 使用 form.images 的 attachment；上传后需用 package
          payload.scenePicture = buildAttachmentPackage({
            packageId: null,
            orgId: orgId.value,
            images: form.images,
          });
          const res =
            await API.illegalRegistration.createIllegalRegistration(payload);
          if (res?.status && res.status !== 'success') {
            throw new Error(res?.message || res?.errmsg || 'create failed');
          }
          uni.setStorageSync(ILLEGAL_LIST_REFRESH_KEY, '1');
          showNoticeModal({ title: t('common.submitSuccess'), icon: 'success' });
          setTimeout(() => {
            uni.navigateBack();
          }, 500);
        } catch (error) {
          console.error('[新增违章] 提交失败:', error);
          showNoticeModal({
            title: error?.message || t('ehs.illegalAddSubmitFailed'),
            icon: 'none',
          });
        } finally {
          isSubmitting.value = false;
        }
      },
    });
  };

  return {
    theme: ILLEGAL_REGISTRATION_THEME,
    form,
    isSubmitting,
    isInside,
    maxImageCount,
    partyLabel,
    departmentLabel,
    defaultersLabel,
    timeLabel,
    regionLabel,
    sourceLabel,
    canSelectDefaulter,
    deptPickerMode,
    accountDepUuid,
    accountDepId,
    partyPickerShow,
    partyPickerColumns,
    datetimePickerShow,
    datetimePickerValue,
    deptPickerShow,
    accountPickerShow,
    admissionPickerShow,
    areaPickerShow,
    resolveImageUrl,
    initAddIllegalPage,
    onSelectParty,
    onPartyConfirm,
    onSelectDepartment,
    onDepartmentConfirm,
    onSelectDefaulter,
    onAccountConfirm,
    onAdmissionConfirm,
    onSelectTime,
    onDatetimeConfirm,
    onSelectRegion,
    onRegionConfirm,
    onAddImage,
    onRemoveImage,
    onPreviewImage,
    doSubmit,
  };
}
