import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import { parseBugReportAttachments } from '../utils/bug-report-attachment.js';
import {
  actWorkflowButton,
  fetchBugReportWorkflow,
  getCurrentAccountId,
  getSubmitReportButtonLabel,
  getSubmitReportWorkflowButton,
  shouldShowBugReportSave,
  shouldShowBugReportSubmit,
} from '../utils/bug-report-workflow.js';
import { HIDDEN_DANGER_LIST_REFRESH_KEY } from '../utils/add-hidden-danger-constants.js';
import {
  buildAddHiddenDangerSaveParams,
  normalizeStatusCode,
  parseDatetimeToTimestamp,
  validateAddHiddenDangerForm,
} from '../utils/add-hidden-danger-form.js';
import { useAddHiddenDangerForm } from './use-add-hidden-danger-form.js';

/** 隐患登记页：详情加载、工作流、保存/提交/删除，并组合表单 composable */
export function useAddHiddenDangerPage() {
  const { t: $t } = useI18n();
  const userStore = userInfoStore();
  const userInfo = computed(() => userStore.userInfo || {});

  const orgId = computed(
    () =>
      userInfo.value?.currentOrgId || userInfo.value?.orgUnit?.id || ''
  );

  const formApi = useAddHiddenDangerForm(orgId);

  const isSubmitting = ref(false);
  const recordId = ref('');
  const recordStatus = ref('');
  const workFlowDef = ref(null);
  const attachmentPackageId = ref(null);
  const detailItem = ref({});

  const submitWorkflowButton = computed(() =>
    getSubmitReportWorkflowButton(workFlowDef.value)
  );

  const submitReportButtonLabel = computed(() =>
    getSubmitReportButtonLabel(submitWorkflowButton.value)
  );

  const showSaveBtn = computed(() => shouldShowBugReportSave(workFlowDef.value));

  const showSubmitDelete = computed(() =>
    shouldShowBugReportSubmit(workFlowDef.value, recordId.value)
  );

  const buildWorkflowReport = () => {
    if (detailItem.value?.id || recordId.value) {
      return {
        ...detailItem.value,
        id: recordId.value || detailItem.value.id,
      };
    }
    const accountId = getCurrentAccountId(userInfo.value);
    return {
      wfInstanceId: null,
      taskId: null,
      creator: accountId ? { id: accountId } : null,
      finderAccount: accountId ? { id: accountId } : null,
    };
  };

  const loadWorkflow = async () => {
    if (!orgId.value) {
      workFlowDef.value = null;
      return;
    }
    workFlowDef.value = await fetchBugReportWorkflow({
      report: buildWorkflowReport(),
      orgId: orgId.value,
    });
  };

  const applyDetailToForm = raw => {
    detailItem.value = raw;
    const meta = formApi.applyDetailState(raw);
    recordId.value = meta.recordId;
    recordStatus.value = meta.recordStatus;
    attachmentPackageId.value = meta.attachmentPackageId;
  };

  const loadRecordDetail = async id => {
    if (!id) {
      return;
    }
    uni.showLoading({ title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.469f76'), mask: true });
    try {
      const res = await API.hiddenDanger.getReportsInfo(id);
      if (res?.status !== 'success' || !res?.data) {
        uni.showToast({
          title: res?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.a2294a'),
          icon: 'none',
        });
        return;
      }
      applyDetailToForm(res.data);
      await loadWorkflow();
    } catch (err) {
      console.error('[add-hidden-danger] load detail failed', err);
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.33a097'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
    }
  };

  const resetPageState = () => {
    recordId.value = '';
    recordStatus.value = '';
    workFlowDef.value = null;
    detailItem.value = {};
    attachmentPackageId.value = null;
    formApi.resetFormFields();
  };

  const validateForm = () =>
    validateAddHiddenDangerForm(
      formApi.form,
      formApi.hasEquipmentSelected.value
    );

  const getAttachmentPackage = () =>
    formApi.buildFormAttachmentPackage({
      packageId:
        attachmentPackageId.value ??
        detailItem.value?.attachmentPackage?.id ??
        null,
      orgId: orgId.value,
    });

  const applySaveSuccess = async data => {
    const prevAudioItem = formApi.audioItem.value
      ? {
          url: formApi.audioItem.value.url || formApi.form.audioPath,
          filePath: formApi.audioItem.value.filePath,
          duration:
            formApi.audioItem.value.duration || formApi.form.audioDuration,
          durationSec: formApi.audioItem.value.durationSec,
          attachment: formApi.audioItem.value.attachment
            ? { ...formApi.audioItem.value.attachment }
            : null,
        }
      : null;

    recordId.value = data?.id || '';
    if (data) {
      detailItem.value = { ...detailItem.value, ...data };
      recordStatus.value = normalizeStatusCode(data?.status);
      attachmentPackageId.value =
        data?.attachmentPackage?.id ?? attachmentPackageId.value;
      if (data?.attachmentPackage) {
        const parsed = parseBugReportAttachments(data.attachmentPackage);
        formApi.form.images = parsed.images;
        if (parsed.audioUrl) {
          formApi.syncFormAudio({
            url: parsed.audioUrl,
            duration: parsed.audioDuration,
            attachment: parsed.audioAttachment,
          });
        }
      }
    }
    if (recordId.value) {
      await loadRecordDetail(recordId.value);
      if (!formApi.form.audioPath && prevAudioItem?.attachment?.no) {
        formApi.syncFormAudio(prevAudioItem);
      }
    } else {
      await loadWorkflow();
    }
  };

  const onSave = async () => {
    if (isSubmitting.value) {
      return;
    }
    if (!validateForm()) {
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({ title: $t('ehs.hiddenDanger.saving'), mask: true });
    try {
      await formApi.uploadFormAttachments(
        API.hiddenDanger.uploadBugReportAttachments
      );
      const params = buildAddHiddenDangerSaveParams({
        form: formApi.form,
        selectedEquipment: formApi.selectedEquipment.value,
        orgId: orgId.value,
        userInfo: userInfo.value,
        status: 'XINJIAN',
        attachmentPackage: getAttachmentPackage(),
      });
      const res = recordId.value
        ? await API.hiddenDanger.updateReport({
            ...detailItem.value,
            ...params,
            id: recordId.value,
          })
        : await API.hiddenDanger.createBugReport(params);
      if (res.status === 'success') {
        await applySaveSuccess(res.data);
        uni.showToast({ title: $t('common.saveSuccess'), icon: 'success' });
      } else {
        uni.showToast({
          title: res?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9a5b62'),
          icon: 'none',
        });
      }
    } catch (err) {
      console.error('[add-hidden-danger] save failed', err);
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.9a5b62'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onSubmitReport = async () => {
    if (isSubmitting.value) {
      return;
    }
    const button = submitWorkflowButton.value;
    if (!button) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.cc3b32'),
        icon: 'none',
      });
      return;
    }
    if (!recordId.value) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.663e93'),
        icon: 'none',
      });
      return;
    }
    if (!validateForm()) {
      return;
    }
    if (!workFlowDef.value) {
      uni.showToast({
        title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.169203'),
        icon: 'none',
      });
      return;
    }
    isSubmitting.value = true;
    uni.showLoading({
      title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.61d2c2'),
      mask: true,
    });
    try {
      await formApi.uploadFormAttachments(
        API.hiddenDanger.uploadBugReportAttachments
      );
      const params = {
        ...detailItem.value,
        equipment:
          formApi.selectedEquipment.value || detailItem.value?.equipment,
        description: formApi.form.description,
        expectDate: parseDatetimeToTimestamp(formApi.form.expectDate),
        findDate: parseDatetimeToTimestamp(formApi.form.findDate),
        findAreaName: formApi.form.findAreaName,
        faultPosition: formApi.form.faultPosition,
        major: formApi.form.major,
        attachmentPackage: getAttachmentPackage(),
      };

      const res = await API.hiddenDanger.updateReport(params);
      if (res?.status !== 'success') {
        uni.showToast({
          title: res?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.154f8b'),
          icon: 'none',
        });
        return;
      }

      const updated = res.data || params;
      detailItem.value = { ...detailItem.value, ...updated };

      const wfRes = await actWorkflowButton({
        button,
        workFlowDef: workFlowDef.value,
        report: detailItem.value,
      });
      if (wfRes?.status === 'success') {
        uni.showToast({
          title: button.operateName || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.bff13f'),
          icon: 'success',
        });
        uni.setStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY, true);
        uni.navigateBack({
          fail: () => {
            resetPageState();
          },
        });
      } else {
        uni.showToast({
          title:
            wfRes?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.7e19df'),
          icon: 'none',
        });
      }
    } catch (err) {
      console.error('[add-hidden-danger] submit failed', err);
      uni.showToast({
        title: err?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.154f8b'),
        icon: 'none',
      });
    } finally {
      uni.hideLoading();
      isSubmitting.value = false;
    }
  };

  const onDelete = () => {
    uni.showModal({
      title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.456d65'),
      content: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.b5163c'),
      confirmColor: '#006fff',
      success: async res => {
        if (!res.confirm) {
          return;
        }
        if (recordId.value) {
          uni.showLoading({
            title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.1c6630'),
            mask: true,
          });
          try {
            const deleteRes = await API.hiddenDanger.deleteReport({
              id: recordId.value,
            });
            if (deleteRes?.status !== 'success') {
              uni.showToast({
                title:
                  deleteRes?.message || $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.4acd9f'),
                icon: 'none',
              });
              return;
            }
            uni.showToast({
              title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.6de645'),
              icon: 'success',
            });
            resetPageState();
            uni.setStorageSync(HIDDEN_DANGER_LIST_REFRESH_KEY, true);
            uni.navigateBack({
              fail: () => {
                uni.showToast({
                  title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.286275'),
                  icon: 'none',
                });
              },
            });
          } catch (err) {
            console.error('[add-hidden-danger] delete failed', err);
            uni.showToast({
              title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.4acd9f'),
              icon: 'none',
            });
          } finally {
            uni.hideLoading();
          }
          return;
        }
        resetPageState();
        uni.navigateBack({
          fail: () => {
            uni.showToast({
              title: $t('ehs.hiddenDanger.hiddenDangerManageAddHiddenDanger.64de26'),
              icon: 'none',
            });
          },
        });
      },
    });
  };

  const initAddHiddenDangerPage = options => {
    if (options?.id) {
      loadRecordDetail(options.id);
      loadWorkflow();
    }
  };

  const refreshAddHiddenDangerPage = () => {
    formApi.consumeEquipmentSelection();
  };

  const destroyAddHiddenDangerPage = () => {
    formApi.destroyFormResources();
  };

  return {
    formApi,
    isSubmitting,
    showSaveBtn,
    showSubmitDelete,
    submitWorkflowButton,
    submitReportButtonLabel,
    hasEquipmentSelected: formApi.hasEquipmentSelected,
    initAddHiddenDangerPage,
    refreshAddHiddenDangerPage,
    destroyAddHiddenDangerPage,
    onSave,
    onSubmitReport,
    onDelete,
  };
}
