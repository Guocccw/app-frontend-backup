<template>
	<view class="rpa-page rpa-page--footer">
		<custom-nav-bar :title="$t('device.repairPendingAcceptTitle')" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view v-if="pageLoading" class="rpa-loading">
			<u-loading-icon mode="circle" size="40" />
		</view>

		<repair-pending-accept-audit-panel v-else ref="panelRef" :task-detail="taskDetail" @submit="onAcceptSubmit" />

		<view v-if="!pageLoading" class="rpa-footer">
			<view class="rpa-footer-btn rpa-footer-btn--primary" hover-class="rpa-footer-btn--active" :hover-stay-time="100"
				@click="onSubmitTap">
				<text class="rpa-footer-btn-txt">{{ $t('device.repairPendingAcceptSubmit') }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { useI18n } from 'vue-i18n';
import { API } from '@/api/index.js';
import { userInfoStore } from '@/stores/user';
import RepairPendingAcceptAuditPanel from './components/repair-pending-accept-audit-panel.vue';

const { t: $t } = useI18n();
const userStore = userInfoStore();

const taskId = ref('');
const taskDetail = ref(null);
const pageLoading = ref(true);
const isSubmitting = ref(false);
const panelRef = ref(null);

const fetchDetail = async () => {
	if (!taskId.value) {
		uni.showToast({ title: $t('device.repairTaskIdMissing'), icon: 'none' });
		setTimeout(() => uni.navigateBack(), 1500);
		return;
	}
	pageLoading.value = true;
	try {
		const res = await API.repair.getRepairTaskDetail(taskId.value);
		const data = res?.data ?? res;
		if (!data?.id) {
			throw new Error('empty detail');
		}
		taskDetail.value = data;
	} catch (error) {
		console.error('[维修任务待验收] 加载失败:', error);
		uni.showToast({ title: $t('device.repairTaskLoadDetailFail'), icon: 'none' });
		setTimeout(() => uni.navigateBack(), 1500);
	} finally {
		pageLoading.value = false;
	}
};

/** 提交验收，与旧版 eqtrepaircheck submitCheck 一致 */
const onAcceptSubmit = async (payload) => {
	if (isSubmitting.value) {
		return;
	}
	const userInfo = userStore.userInfo || {};
	const orgId = userInfo.currentOrgId || userInfo.orgUnit?.id || payload.orgId;
	const userId = userInfo.userId || userInfo.id;

	isSubmitting.value = true;
	uni.showLoading({ title: $t('device.repairTaskSaving'), mask: true });
	try {
		const checkData = {
			orgId,
			orgUuid: userInfo.orgUuid || userInfo.orgUnit?.uuid || '',
			checkAccount: { id: userId },
			checkSuggestion: payload.checkSuggestion || '',
			checkConclusion: 'QUALIFIED',
			attachmentPackage: payload.acceptanceAttachmentPackage || {
				id: null,
				orgId,
				attachments: [],
			},
			task: payload,
		};
		const res = await API.repair.submitRepairTaskCheck(checkData);
		if (res?.status === 'success') {
			uni.showToast({ title: $t('device.repairPendingAcceptSuccess'), icon: 'success' });
			setTimeout(() => uni.navigateBack(), 800);
			return;
		}
		throw new Error(res?.message || 'submit failed');
	} catch (error) {
		console.error('[维修任务待验收] 提交失败:', error);
		uni.showToast({
			title: error?.message || error?.msg || $t('device.repairPendingAcceptFail'),
			icon: 'none',
		});
	} finally {
		uni.hideLoading();
		isSubmitting.value = false;
	}
};

const onSubmitTap = () => {
	panelRef.value?.handleSubmitAudit?.();
};

onLoad((options) => {
	taskId.value = options?.id || '';
	fetchDetail();
});
</script>

<style lang="scss" scoped>
.rpa-page {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	background-color: $appBgColor;
	box-sizing: border-box;
}

.rpa-page--footer {
	padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.rpa-loading {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 60vh;
}

.rpa-footer {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 10;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 24rpx;
	padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
	background-color: #ffffff;
	box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.06);
	box-sizing: border-box;
}

.rpa-footer-btn {
	flex: 1;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 12rpx;
	box-sizing: border-box;
}

.rpa-footer-btn--primary {
	background-color: $mainColor;
}

.rpa-footer-btn--active {
	opacity: 0.88;
}

.rpa-footer-btn-txt {
	font-size: 30rpx;
	font-weight: 600;
	color: #ffffff;
	line-height: 42rpx;
}
</style>
