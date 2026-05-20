<template>
	<view class="hdi-page" :class="{ 'hdi-page--footer': showWithdrawBtn, 'hdi-page--audit': pageStatus === 'audit' }">
		<custom-nav-bar title="隐患信息" :show-back="true" bg-color="#ffffff" :blur="false" />

		<view class="hdi-tabs">
			<view v-for="tab in pageTabs" :key="tab.key" class="hdi-tab"
				:class="{ 'hdi-tab--active': activeTabKey === tab.key }" hover-class="hdi-tab--hover" :hover-stay-time="100"
				@click="onTabChange(tab.key)">
				<text class="hdi-tab-txt">{{ tab.label }}</text>
			</view>
		</view>

		<scroll-view v-if="activeTabKey === 'detail'" class="hdi-scroll" scroll-y :show-scrollbar="false">
			<view class="hdi-content">
				<view v-for="section in detailSections" :key="section.key" class="hdi-section">
					<view class="hdi-section-head" hover-class="hdi-section-head--hover" :hover-stay-time="100"
						@click="toggleSection(section.key)">
						<view class="hdi-section-title-wrap">
							<view class="hdi-section-bar" />
							<text class="hdi-section-title">{{ section.title }}</text>
						</view>
						<u-icon :name="section.expanded ? 'arrow-up' : 'arrow-down'" size="28rpx" color="#cccccc" />
					</view>

					<view v-if="section.expanded" class="hdi-section-body">
						<view v-if="section.key === 'info'" class="hdi-stamp" :class="`hdi-stamp--${pageStatus}`">
							<text class="hdi-stamp-txt">{{ statusStampText }}</text>
						</view>

						<view v-for="(field, fIdx) in section.fields" :key="`${section.key}-${fIdx}`" class="hdi-field"
							:class="{ 'hdi-field--block': field.block }">
							<view class="hdi-field-label-row">
								<text v-if="field.required" class="hdi-required">*</text>
								<text class="hdi-field-label">{{ field.label }}</text>
								<view v-if="field.tip" class="hdi-tip-icon" hover-class="hdi-tip-icon--hover" :hover-stay-time="100"
									@click.stop="onFieldTip(field)">
									<u-icon name="question-circle" size="28rpx" color="#cccccc" />
								</view>
							</view>

							<view v-if="field.block" class="hdi-field-block-value">
								<text v-if="field.value" class="hdi-field-value hdi-field-value--multiline">{{ field.value }}</text>
								<text v-else class="hdi-field-value hdi-field-value--empty">—</text>

								<view v-if="field.audio" class="hdi-audio" @click="onAudioTap">
									<view class="hdi-audio-wave">
										<view v-for="n in 5" :key="n" class="hdi-audio-bar" :style="{ height: audioBarHeights[n - 1] }" />
									</view>
									<text class="hdi-audio-duration">{{ field.audio.duration }}</text>
									<view class="hdi-audio-play">
										<u-icon :name="isAudioPlaying ? 'pause' : 'play-right-fill'" size="28rpx" color="#ffffff" />
									</view>
								</view>

								<view v-if="field.images && field.images.length" class="hdi-images">
									<image v-for="(img, imgIdx) in field.images" :key="imgIdx" class="hdi-image" :src="img"
										mode="aspectFill" @click="onPreviewImage(field.images, imgIdx)" />
								</view>
							</view>
							<text v-else class="hdi-field-value" :class="{ 'hdi-field-value--empty': !field.value }">
								{{ field.value || '—' }}
							</text>
						</view>
					</view>
				</view>

				<view class="hdi-scroll-bottom" />
			</view>
		</scroll-view>

		<scroll-view v-else class="hdi-scroll" scroll-y :show-scrollbar="false">
			<view class="hdi-progress">
				<u-empty mode="list" text="执行进度（待接入）" margin-top="120" />
			</view>
		</scroll-view>

		<view v-if="showWithdrawBtn" class="hdi-footer">
			<view class="hdi-footer-btn" hover-class="hdi-footer-btn--active" :hover-stay-time="100" @click="onWithdraw">
				<text class="hdi-footer-btn-txt">撤回</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';

const pageTabs = [
	{ key: 'detail', label: '隐患详情' },
	{ key: 'progress', label: '执行进度' }
];

/** 页面状态：决定水印样式、展示区块与底部操作 */
const pageStatus = ref('accepted');

const STATUS_META = {
	audit: {
		stampText: '待审核',
		sectionKeys: ['info'],
		showWithdraw: true,
		equipmentRequired: true
	},
	accepted: {
		stampText: '已验收',
		sectionKeys: ['info', 'audit', 'process'],
		showWithdraw: false,
		equipmentRequired: true
	}
};

const activeTabKey = ref('detail');
const recordId = ref('');
const isAudioPlaying = ref(false);

const audioBarHeights = ['16rpx', '28rpx', '20rpx', '32rpx', '18rpx'];

const sectionExpanded = ref({
	info: true,
	audit: true,
	process: true
});

const detailData = ref({
	equipment: '【2111-AF01】板式喂料机',
	faultPart: '',
	discoverer: '张三',
	discoverTime: '2026-05-06 12:00:00',
	discoverPlace: '石灰石破碎',
	specialty: '机械',
	expectedTime: '2026-05-07 12:00:00',
	symptom: '设备轴承出现松动，需要尽快核查',
	audioDuration: "13'",
	images: [
		'https://picsum.photos/seed/hd1/200/200',
		'https://picsum.photos/seed/hd2/200/200'
	],
	processMethod: '立即处理',
	repairType: '维修',
	auditSpecialty: '机械',
	faultInfo: 'xxxxxx',
	approver: '李四',
	techAdvice: '设备轴承出现松动，需要停机处理',
	maintLeader: 'xxxxxx',
	maintStaff: '王五',
	processTime: '2026-05-08 10:30:00',
	processMeasure: '更换轴承并紧固，试运行正常'
});

const statusStampText = computed(() => STATUS_META[pageStatus.value]?.stampText || '');

const showWithdrawBtn = computed(() => STATUS_META[pageStatus.value]?.showWithdraw === true);

const buildInfoFields = (d, equipmentRequired) => [
	{ label: '设备', value: d.equipment, required: equipmentRequired },
	{ label: '故障部位', value: d.faultPart },
	{ label: '发现人', value: d.discoverer },
	{ label: '发现时间', value: d.discoverTime },
	{ label: '发现地点', value: d.discoverPlace },
	{ label: '专业', value: d.specialty },
	{ label: '期望处理时间', value: d.expectedTime },
	{
		label: '症状',
		value: d.symptom,
		block: true,
		audio: { duration: d.audioDuration },
		images: d.images
	}
];

const allSectionsMap = (d, meta) => ({
	info: {
		key: 'info',
		title: '隐患信息',
		expanded: sectionExpanded.value.info,
		fields: buildInfoFields(d, meta.equipmentRequired)
	},
	audit: {
		key: 'audit',
		title: '隐患审核',
		expanded: sectionExpanded.value.audit,
		fields: [
			{ label: '处理方式', value: d.processMethod, required: true, tip: true },
			{ label: '维修类型', value: d.repairType },
			{ label: '专业', value: d.auditSpecialty },
			{ label: '故障信息', value: d.faultInfo },
			{ label: '审批人', value: d.approver },
			{ label: '技术建议', value: d.techAdvice, block: true }
		]
	},
	process: {
		key: 'process',
		title: '隐患处理',
		expanded: sectionExpanded.value.process,
		fields: [
			{ label: '维修负责人', value: d.maintLeader, required: true },
			{ label: '维修人员', value: d.maintStaff },
			{ label: '处理时间', value: d.processTime },
			{ label: '处理措施', value: d.processMeasure, block: true }
		]
	}
});

const detailSections = computed(() => {
	const meta = STATUS_META[pageStatus.value] || STATUS_META.accepted;
	const d = detailData.value;
	const map = allSectionsMap(d, meta);
	return meta.sectionKeys.map((key) => map[key]);
});

const toggleSection = (key) => {
	sectionExpanded.value = {
		...sectionExpanded.value,
		[key]: !sectionExpanded.value[key]
	};
};

const onTabChange = (key) => {
	activeTabKey.value = key;
};

const onFieldTip = (field) => {
	uni.showToast({ title: `${field.label}说明（待接入）`, icon: 'none' });
};

const onAudioTap = () => {
	isAudioPlaying.value = !isAudioPlaying.value;
	uni.showToast({
		title: isAudioPlaying.value ? '语音播放（待接入）' : '已暂停',
		icon: 'none'
	});
};

const onPreviewImage = (urls, index) => {
	uni.previewImage({ urls, current: index });
};

const onWithdraw = () => {
	uni.showModal({
		title: '提示',
		content: '确认撤回该隐患记录？',
		success: (res) => {
			if (!res.confirm) {
				return;
			}
			uni.showToast({ title: '撤回（待接入）', icon: 'none' });
		}
	});
};

/** 按状态填充演示数据，后续对接详情接口时替换 */
const applyStatusDemoData = (status) => {
	if (status === 'audit') {
		detailData.value = {
			...detailData.value,
			equipment: '【设备编号】设备名称'
		};
	}
};

onLoad((options) => {
	if (options?.id) {
		recordId.value = options.id;
	}
	const status = options?.status;
	if (status && STATUS_META[status]) {
		pageStatus.value = status;
		applyStatusDemoData(status);
	}
});
</script>

<style lang="scss" scoped>
.hdi-page {
	display: flex;
	flex-direction: column;
	min-height: 100vh;
	background-color: #f5f5f5;
	box-sizing: border-box;
}

.hdi-page--footer {
	padding-bottom: calc(120rpx + env(safe-area-inset-bottom));
}

.hdi-tabs {
	flex-shrink: 0;
	display: flex;
	flex-direction: row;
	background-color: #ffffff;
	border-bottom: 1rpx solid $borderLightColor;
}

.hdi-tab {
	flex: 1;
	height: 88rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
}

.hdi-tab-txt {
	font-size: 30rpx;
	color: $selectColor;
	line-height: 42rpx;
}

.hdi-tab--active .hdi-tab-txt {
	color: $mainColor;
	font-weight: 600;
}

.hdi-tab--active::after {
	content: '';
	position: absolute;
	left: 50%;
	bottom: 0;
	transform: translateX(-50%);
	width: 80rpx;
	height: 6rpx;
	background-color: $mainColor;
	border-radius: 6rpx 6rpx 0 0;
}

.hdi-tab--hover {
	opacity: 0.88;
}

.hdi-scroll {
	flex: 1;
	height: 0;
	min-height: 0;
	box-sizing: border-box;
}

.hdi-content {
	padding: 24rpx 24rpx 0;
	box-sizing: border-box;
}

.hdi-section {
	background-color: #ffffff;
	border-radius: 16rpx;
	margin-bottom: 24rpx;
	overflow: hidden;
}

.hdi-section-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	padding: 28rpx 24rpx;
	box-sizing: border-box;
}

.hdi-section-head--hover {
	opacity: 0.92;
}

.hdi-section-title-wrap {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 12rpx;
}

.hdi-section-bar {
	width: 6rpx;
	height: 28rpx;
	border-radius: 4rpx;
	background-color: $mainColor;
	flex-shrink: 0;
}

.hdi-section-title {
	font-size: 32rpx;
	font-weight: 600;
	color: $textColor;
	line-height: 44rpx;
}

.hdi-section-body {
	position: relative;
	padding: 0 24rpx 8rpx;
	box-sizing: border-box;
}

.hdi-stamp {
	position: absolute;
	top: 0;
	right: 8rpx;
	width: 128rpx;
	height: 128rpx;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	transform: rotate(-18deg);
	pointer-events: none;
	z-index: 2;
}

.hdi-stamp--accepted {
	border: 3rpx solid rgba(140, 140, 140, 0.35);

	.hdi-stamp-txt {
		color: rgba(140, 140, 140, 0.55);
	}
}

.hdi-stamp--audit {
	top: 4rpx;
	right: 20rpx;
	width: 140rpx;
	height: 140rpx;
	border: 3rpx solid rgba($mainColor, 0.28);
	background-color: rgba($mainColor, 0.04);
	box-shadow: inset 0 0 0 8rpx rgba($mainColor, 0.06);
	transform: rotate(-24deg);

	.hdi-stamp-txt {
		color: rgba($mainColor, 0.42);
		font-size: 28rpx;
		letter-spacing: 4rpx;
	}
}

.hdi-stamp-txt {
	font-size: 26rpx;
	font-weight: 600;
	letter-spacing: 2rpx;
}

.hdi-field {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	justify-content: space-between;
	gap: 24rpx;
	min-height: 96rpx;
	padding: 28rpx 0;
	border-top: 1rpx solid $borderLightColor;
	box-sizing: border-box;
}

/* 待审核：分隔线自标签列右侧起，贴近设计稿 */
.hdi-page--audit .hdi-field {
	position: relative;
	border-top: none;
}

.hdi-page--audit .hdi-field + .hdi-field::before {
	content: '';
	position: absolute;
	top: 0;
	left: 200rpx;
	right: 0;
	height: 1rpx;
	background-color: $borderLightColor;
}

.hdi-field--block {
	flex-direction: column;
	align-items: stretch;
	gap: 16rpx;

	.hdi-field-label-row {
		max-width: none;
	}
}

.hdi-field-label-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	flex-shrink: 0;
	max-width: 240rpx;
}

.hdi-required {
	font-size: 28rpx;
	color: $errorColor;
	line-height: 40rpx;
	margin-right: 4rpx;
}

.hdi-field-label {
	font-size: 28rpx;
	color: $selectColor;
	line-height: 40rpx;
}

.hdi-tip-icon {
	margin-left: 8rpx;
	display: flex;
	align-items: center;
}

.hdi-tip-icon--hover {
	opacity: 0.7;
}

.hdi-field-value {
	flex: 1;
	min-width: 0;
	font-size: 28rpx;
	color: $textColor;
	line-height: 40rpx;
	text-align: right;
	word-break: break-all;
}

.hdi-field-value--empty {
	color: $textLighterColor;
}

.hdi-field-value--multiline {
	text-align: left;
	line-height: 44rpx;
}

.hdi-field-block-value {
	display: flex;
	flex-direction: column;
	gap: 20rpx;
}

.hdi-audio {
	display: flex;
	flex-direction: row;
	align-items: center;
	height: 72rpx;
	padding: 0 20rpx 0 24rpx;
	border-radius: 36rpx;
	background: linear-gradient(90deg, #e8f3ff 0%, #f0f7ff 100%);
	box-sizing: border-box;
}

.hdi-audio-wave {
	display: flex;
	flex-direction: row;
	align-items: flex-end;
	gap: 6rpx;
	flex: 1;
	min-width: 0;
	height: 36rpx;
}

.hdi-audio-bar {
	width: 6rpx;
	border-radius: 4rpx;
	background-color: $mainColor;
	opacity: 0.85;
}

.hdi-audio-duration {
	font-size: 26rpx;
	color: $mainColor;
	margin: 0 16rpx;
	flex-shrink: 0;
}

.hdi-audio-play {
	width: 48rpx;
	height: 48rpx;
	border-radius: 50%;
	background-color: $mainColor;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
}

.hdi-images {
	display: flex;
	flex-direction: row;
	flex-wrap: wrap;
	gap: 16rpx;
}

.hdi-image {
	width: 160rpx;
	height: 160rpx;
	border-radius: 12rpx;
	background-color: #f0f0f0;
}

.hdi-scroll-bottom {
	height: calc(32rpx + env(safe-area-inset-bottom));
}

.hdi-progress {
	min-height: 60vh;
	padding: 24rpx;
	box-sizing: border-box;
}

.hdi-footer {
	position: fixed;
	left: 0;
	right: 0;
	bottom: 0;
	z-index: 100;
	padding: 20rpx 32rpx calc(20rpx + env(safe-area-inset-bottom));
	background-color: #ffffff;
	box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.05);
	box-sizing: border-box;
}

.hdi-page--audit .hdi-footer {
	padding-left: 24rpx;
	padding-right: 24rpx;
}

.hdi-footer-btn {
	height: 88rpx;
	border-radius: 16rpx;
	background-color: $mainColor;
	display: flex;
	align-items: center;
	justify-content: center;
}

.hdi-page--audit .hdi-footer-btn {
	border-radius: 16rpx;
}

.hdi-page--audit .hdi-section-body {
	padding-top: 8rpx;
	min-height: 120rpx;
}

.hdi-footer-btn--active {
	opacity: 0.92;
}

.hdi-footer-btn-txt {
	font-size: 32rpx;
	font-weight: 600;
	color: #ffffff;
	line-height: 44rpx;
}
</style>
