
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
import { HAZARD_GOV_LIST_REFRESH_KEY } from '../utils/hazard-governance-list-constants.js';
import {
  ADD_HAZARD_GOV_MAX_IMAGE_COUNT,
  HAZARD_ACCEPTANCE_PASS,
  HAZARD_INSPECTION_TYPE_DICT,
  HAZARD_LEVEL_DICT,
} from '../utils/add-hazard-governance-constants.js';
import {
  buildHazardGovSavePayload,
  buildIsDangerOptions,
  createEmptyAddHazardGovForm,
  formatHazardGovDatetime,
  getDictDisplayLabel,
  resolveDefaultDictKey,
  validateAddHazardGovForm,
} from '../utils/add-hazard-governance-form.js';

/** 详情附件列表还原为本地 images 结构 */
function mapAttachmentsToImages(attachments = []) {
  return (attachments || []).map(att => {
    const item = {
      url: '',
      previewUrl: '',
      attachment: {
        id: att.id ?? null,
        name: att.name,
        no: att.no,
        type: att.type || 'picture',
        size: att.size || 0,
        status: att.status || 'success',
      },
    };
    item.url = resolveBugReportImageUrl(item);
    item.previewUrl = item.url;
    return item;
  });
}

/** 新增隐患：表单、选择器与保存/提交（对齐归档 addhidanger） */
export function useAddHazardGovernance() {
  const { t } = useI18n();
  const userStore = userInfoStore();
  const dictStore = useDictStore();

  const orgId = computed(
    () =>
      userStore.userInfo?.currentOrgId || userStore.userInfo?.orgUnit?.id || ''
  );

  const form = reactive(createEmptyAddHazardGovForm());
  const isSubmitting = ref(false);

  const gradePickerShow = ref(false);
  const inspectionPickerShow = ref(false);
  const areaPickerShow = ref(false);
  const categoryPickerShow = ref(false);
  const datetimePickerShow = ref(false);
  const datetimePickerValue = ref(Date.now());
  const datetimePickerField = ref('discoverTime');

  const gradeOptions = computed(() =>
    (dictStore.getOptions(HAZARD_LEVEL_DICT) || []).map(item => ({
      label: item.label,
      value: item.value || item.item?.key || item.key,
    }))
  );
  const inspectionOptions = computed(() =>
    (dictStore.getOptions(HAZARD_INSPECTION_TYPE_DICT) || []).map(item => ({
      label: item.label,
      value: item.value || item.item?.key || item.key,
    }))
  );
  const isDangerOptions = computed(() => buildIsDangerOptions(dictStore, t));

  const gradePickerColumns = computed(() => [gradeOptions.value]);
  const inspectionPickerColumns = computed(() => [inspectionOptions.value]);

  const gradeLabel = computed(() =>
    getDictDisplayLabel(dictStore, HAZARD_LEVEL_DICT, form.grade)
  );
  const inspectionLabel = computed(() =>
    getDictDisplayLabel(
      dictStore,
      HAZARD_INSPECTION_TYPE_DICT,
      form.inspectionType
    )
  );
  const areaLabel = computed(() => form.discoverArea?.name || '');
  const categoryLabel = computed(() => form.dangerCategory?.name || '');
  const discoverTimeLabel = computed(() =>
    formatHazardGovDatetime(form.discoverTime)
  );
  const expectedTimeLabel = computed(() =>
    formatHazardGovDatetime(form.expectedTime)
  );

  const resolveImageUrl = item => resolveBugReportImageUrl(item);

  const initAddHazardGovPage = async options => {
    Object.assign(
      form,
      createEmptyAddHazardGovForm(userStore.userInfo || {}, orgId.value)
    );
    try {
      await dictStore.ensureLoaded();
    } catch (error) {
      console.warn('[新增隐患] 字典加载失败:', error);
    }

    if (!form.grade) {
      form.grade = resolveDefaultDictKey(dictStore, HAZARD_LEVEL_DICT, [
        '一般隐患',
        'COMMONLY',
        'commonly_danger',
      ]);
    }
    if (!form.inspectionType) {
      form.inspectionType = resolveDefaultDictKey(
        dictStore,
        HAZARD_INSPECTION_TYPE_DICT,
        ['日常检查']
      );
    }

    // 编辑态：从列表带 id 进入
    const id = options?.id;
    if (id) {
      await loadDetail(id);
    }
  };

  const loadDetail = async id => {
    try {
      const res = await API.hazardGovernance.getDangerManager(id);
      const data = res?.data;
      if (!data) return;
      Object.assign(form, {
        ...createEmptyAddHazardGovForm(userStore.userInfo || {}, orgId.value),
        ...data,
        images: [],
        handleImages: [],
        preAuditorComment: data.preAuditorComment || '',
        measures: data.measures || '',
        acceptanceComments: data.acceptanceComments || '',
        acceptanceEvaluation:
          data.acceptanceEvaluation || HAZARD_ACCEPTANCE_PASS,
      });
      form.images = mapAttachmentsToImages(
        data.scenePictures?.attachments || []
      );
      form.handleImages = mapAttachmentsToImages(
        data.picture?.attachments || []
      );
    } catch (error) {
      console.error('[新增隐患] 加载详情失败:', error);
      showNoticeModal({ title: t('ehs.hgAddLoadFailed'), icon: 'none' });
    }
  };

  const onSelectGrade = () => {
    gradePickerShow.value = true;
  };
  const onGradeConfirm = e => {
    const item = e?.value?.[0];
    form.grade =
      (item && typeof item === 'object' ? item.value : item) || form.grade;
    gradePickerShow.value = false;
  };

  const onSelectInspection = () => {
    inspectionPickerShow.value = true;
  };
  const onInspectionConfirm = e => {
    const item = e?.value?.[0];
    form.inspectionType =
      (item && typeof item === 'object' ? item.value : item) ||
      form.inspectionType;
    inspectionPickerShow.value = false;
  };

  const onSelectArea = () => {
    areaPickerShow.value = true;
  };
  const onAreaConfirm = item => {
    form.discoverArea = item ? { id: item.id, name: item.name } : null;
    areaPickerShow.value = false;
  };

  const onSelectCategory = () => {
    categoryPickerShow.value = true;
  };
  const onCategoryConfirm = item => {
    form.dangerCategory = item ? { id: item.id, name: item.name } : null;
    categoryPickerShow.value = false;
  };

  const onSelectDatetime = field => {
    datetimePickerField.value = field;
    datetimePickerValue.value =
      form[field] ||
      (field === 'expectedTime'
        ? Date.now() + 24 * 60 * 60 * 1000
        : Date.now());
    datetimePickerShow.value = true;
  };
  const onDatetimeConfirm = e => {
    const ts = e?.value ?? datetimePickerValue.value;
    form[datetimePickerField.value] = Number(ts) || Date.now();
    datetimePickerShow.value = false;
  };

  const onRectificationChange = event => {
    const checked = Boolean(event?.detail?.value);
    form.rectification = checked;
    if (checked) {
      // 对齐归档：勾选后默认「隐患」
      form.isDanger = true;
    } else {
      form.isDanger = null;
      form.preAuditorComment = '';
      form.processingTime = null;
      form.dangerCategory = null;
      form.acceptanceTime = null;
      form.measures = '';
      form.acceptanceComments = '';
      form.acceptanceEvaluation = HAZARD_ACCEPTANCE_PASS;
      form.handleImages = [];
      form.picture = {
        id: null,
        orgId: orgId.value,
        attachments: [],
      };
      form.acceptancePicture = {
        id: null,
        orgId: orgId.value,
        attachments: [],
      };
    }
  };

  const onSelectIsDanger = value => {
    form.isDanger = value;
  };

  const pickImages = (targetList, remain) => {
    if (remain <= 0) {
      showNoticeModal({ title: t('ehs.hgAddImageLimit'), icon: 'none' });
      return;
    }
    uni.chooseImage({
      count: remain,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        collectChooseImagePaths(res, remain).forEach(path => {
          targetList.push(createLocalImageItem(path));
        });
      },
    });
  };

  const onAddImage = () => {
    pickImages(
      form.images,
      ADD_HAZARD_GOV_MAX_IMAGE_COUNT - form.images.length
    );
  };

  const onRemoveImage = index => {
    form.images.splice(index, 1);
  };

  const onPreviewImage = index => {
    const urls = form.images.map(item => resolveImageUrl(item)).filter(Boolean);
    if (!urls.length) return;
    uni.previewImage({ urls, current: urls[index] || urls[0] });
  };

  const onAddHandleImage = () => {
    pickImages(
      form.handleImages,
      ADD_HAZARD_GOV_MAX_IMAGE_COUNT - form.handleImages.length
    );
  };

  const onRemoveHandleImage = index => {
    form.handleImages.splice(index, 1);
  };

  const onPreviewHandleImage = index => {
    const urls = form.handleImages
      .map(item => resolveImageUrl(item))
      .filter(Boolean);
    if (!urls.length) return;
    uni.previewImage({ urls, current: urls[index] || urls[0] });
  };

  const persistForm = async () => {
    const errorMsg = validateAddHazardGovForm(form, t);
    if (errorMsg) {
      showNoticeModal({ title: errorMsg, icon: 'none' });
      return null;
    }
    if (!orgId.value) {
      showNoticeModal({ title: t('common.orgMissing'), icon: 'none' });
      return null;
    }

    // 先上传现场图，再上传处理图（对齐归档 afterUpload → immedCorrect.uploadAtt）
    await uploadBugReportMedia(
      API.hazardGovernance.uploadHazardGovAttachments,
      { images: form.images }
    );
    if (form.rectification) {
      await uploadBugReportMedia(
        API.hazardGovernance.uploadHazardGovAttachments,
        { images: form.handleImages }
      );
    }

    const payload = buildHazardGovSavePayload(form, orgId.value);
    payload.scenePictures = buildAttachmentPackage({
      packageId: form.scenePictures?.id ?? null,
      orgId: orgId.value,
      images: form.images,
    });
    if (form.rectification) {
      payload.picture = buildAttachmentPackage({
        packageId: form.picture?.id ?? null,
        orgId: orgId.value,
        images: form.handleImages,
      });
    }

    let res;
    if (form.id) {
      res = await API.hazardGovernance.updateDangerManager(payload);
    } else {
      payload.status = 'ESTABLISH';
      res = await API.hazardGovernance.createDangerManager(payload);
    }

    if (res?.status && res.status !== 'success') {
      throw new Error(res?.message || res?.errmsg || 'save failed');
    }

    const data = res?.data;
    if (data?.id) {
      form.id = data.id;
      if (data.scenePictures) {
        form.scenePictures = data.scenePictures;
      }
      if (data.picture) {
        form.picture = data.picture;
      }
    }
    uni.setStorageSync(HAZARD_GOV_LIST_REFRESH_KEY, '1');
    return data || payload;
  };

  const doSave = async () => {
    if (isSubmitting.value) return;
    isSubmitting.value = true;
    try {
      await persistForm();
      showNoticeModal({ title: t('common.saveSuccess'), icon: 'success' });
    } catch (error) {
      console.error('[新增隐患] 保存失败:', error);
      showNoticeModal({
        title: error?.message || t('ehs.hgAddSaveFailed'),
        icon: 'none',
      });
    } finally {
      isSubmitting.value = false;
    }
  };

  /**
   * 提交审核：先保存（对齐归档），工作流发起后续接入；
   * 当前保存成功后返回列表，提示在待办继续办理。
   */
  const doSubmit = async () => {
    if (isSubmitting.value) return;
    isSubmitting.value = true;
    try {
      await persistForm();
      showNoticeModal({
        title: t('ehs.hgAddSubmitSavedHint'),
        icon: 'none',
      });
      setTimeout(() => {
        uni.navigateBack();
      }, 600);
    } catch (error) {
      console.error('[新增隐患] 提交失败:', error);
      showNoticeModal({
        title: error?.message || t('ehs.hgAddSubmitFailed'),
        icon: 'none',
      });
    } finally {
      isSubmitting.value = false;
    }
  };

  return {
    form,
    isSubmitting,
    gradeLabel,
    inspectionLabel,
    areaLabel,
    categoryLabel,
    discoverTimeLabel,
    expectedTimeLabel,
    isDangerOptions,
    gradePickerShow,
    gradePickerColumns,
    inspectionPickerShow,
    inspectionPickerColumns,
    areaPickerShow,
    categoryPickerShow,
    datetimePickerShow,
    datetimePickerValue,
    resolveImageUrl,
    initAddHazardGovPage,
    onSelectGrade,
    onGradeConfirm,
    onSelectInspection,
    onInspectionConfirm,
    onSelectArea,
    onAreaConfirm,
    onSelectCategory,
    onCategoryConfirm,
    onSelectDatetime,
    onDatetimeConfirm,
    onRectificationChange,
    onSelectIsDanger,
    onAddImage,
    onRemoveImage,
    onPreviewImage,
    onAddHandleImage,
    onRemoveHandleImage,
    onPreviewHandleImage,
    doSave,
    doSubmit,
  };
}
