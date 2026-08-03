<template>
  <view class="page-container">
    <!-- #ifdef H5 -->
    <view class="mine-dev-status-bar-mock">
      <dev-status-bar-mock />
    </view>
    <!-- #endif -->

    <view class="header-bg"></view>

    <view class="header-section">
      <view class="user-info">
        <image class="avatar" src="/static/image/mine/default-avatar.png" mode="aspectFill"></image>
        <view class="info-text">
          <text class="name">{{ userName }}</text>
          <text class="role">{{ userRole }}</text>
        </view>
      </view>
    </view>

    <view class="banner-section" hover-class="banner-section-active">
      <view class="banner-left">
        <text class="banner-title">{{ t('mine.trainingExam') }}</text>
        <text class="banner-divider">|</text>
        <text class="banner-subtitle">{{ t('mine.trainingSlogan') }}</text>
      </view>
      <view class="banner-right">
        <text class="banner-score">{{ `${t('mine.totalPoints').split('{score}')[0]}${trainingScore}` }}</text>
      </view>
    </view>

    <view class="grid-section">
      <view class="grid-item" v-for="(item, index) in gridList" :key="index" hover-class="grid-item-active"
        @click="tabGrid(item)">


        <image class="grid-icon" :src="item.icon" mode="aspectFit" />
        <text class="grid-text">{{ t(item.nameKey) }}</text>
      </view>
    </view>

    <view class="list-section">
      <view class="list-item" v-for="(item, index) in actionList" :key="index" hover-class="list-item-active"
        @click="handleActionClick(item)">
        <view class="list-left">
          <view class="list-icon-wrapper">
            <image class="list-icon" :src="item.icon"></image>
          </view>
          <text class="list-text">{{ t(item.nameKey) }}</text>
        </view>
        <image class="list-arrow" src="/static/image/mine/arrow-right.png"></image>
      </view>
    </view>

    <view class="footer-section">
      <view class="footer-btn" hover-class="footer-btn-active" @click="handleLogout">{{ $t('mine.logout') }}</view>
    </view>

    <!-- 语言选择弹出层 -->
    <custom-bottom-popup :show="showLanguagePopup" :title="$t('mine.changeLanguage')" header-border
      body-padding="16rpx 0" close-color="#999999" @close="showLanguagePopup = false">
      <view class="language-options">
        <view class="language-item" :class="{ 'language-item-active': currentLanguageId === 'zh_CN' }"
          @click="selectLanguage('zh_CN')">
          <text class="language-text">{{ t('system.localeZhCn') }}</text>
          <uni-icons v-if="currentLanguageId === 'zh_CN'" type="checkmarkempty" size="20" color="#3278EE"></uni-icons>
        </view>
        <view class="language-item" :class="{ 'language-item-active': currentLanguageId === 'en_US' }"
          @click="selectLanguage('en_US')">
          <text class="language-text">{{ t('system.localeEnUs') }}</text>
          <uni-icons v-if="currentLanguageId === 'en_US'" type="checkmarkempty" size="20" color="#3278EE"></uni-icons>
        </view>
      </view>
    </custom-bottom-popup>
    <custom-global-modal />
  </view>
</template>

<script setup>
import {
  ref,
  computed
} from 'vue';
import {
  useI18n
} from 'vue-i18n';
import {
  userInfoStore
} from '@/stores/user.js';
import {
  applyLanguageId,
  getStoredLanguageId
} from '@/locale/index.js';
import {
  showConfirmModal,
} from '@/utils/modal.js';
import { API } from '@/api/index.js';

const {
  t
} = useI18n();
const userStore = userInfoStore();

// 语言选择弹出层
const showLanguagePopup = ref(false);
const currentLanguageId = ref(getStoredLanguageId());
const trainingScore = ref(0);

// 计算属性：从 store 获取用户信息
const userName = computed(() => userStore.userInfo?.personName || t('common.unknownUser'));
const userRole = computed(() => userStore.userInfo?.jobName || '');

const getCurrentAccountId = () => {
  const userInfo = userStore.userInfo || {};
  return (
    userInfo.accountId ||
    userInfo.userId ||
    userInfo.id ||
    userInfo.accountMainId ||
    userInfo.mainAccountId ||
    ''
  );
};

const loadTrainingScore = async () => {
  const accountId = getCurrentAccountId();
  if (!accountId) {
    trainingScore.value = 0;
    return;
  }

  try {
    // 总积分必须按当前登录账号查询，不能继续使用页面默认值或其他培训接口的局部积分。
    const res = await API.account.getAccountMain(accountId);
    if (res?.status !== 'success') throw new Error('get account main failed');

    const accountData = res.data;
    trainingScore.value =
      typeof accountData === 'number'
        ? accountData
        : accountData?.totalPoints ?? accountData?.points ?? 0;
  } catch (error) {
    console.error('[我的] 获取总积分失败:', error);
    trainingScore.value = 0;
    showNoticeModal({ title: t('common.loadFailed'), icon: 'none' });
  }
};

// 宫格数据
const gridList = ref([
  {
    action: 'onlineCourse',
    nameKey: 'mine.onlineCourse',
    icon: '/static/image/mine/icon-training-onlinecourse.png'
  },
  {
    action: 'learningCenter',
    nameKey: 'mine.learningCenter',
    icon: '/static/image/mine/icon-training-study.png'
  },
  {
    action: 'gradingTask',
    nameKey: 'mine.gradingTask',
    icon: '/static/image/mine/grading-task.png'
  },
  {
    action: 'trainingRecords',
    nameKey: 'mine.trainingArchives',
    icon: '/static/image/mine/icon-training-archives.png'
  },
]);

// 列表数据
const actionList = computed(() => [{
  action: 'changePassword',
  nameKey: 'mine.changePassword',
  icon: '/static/image/mine/change-password.png'
},
{
  action: 'changeLanguage',
  nameKey: 'mine.changeLanguage',
  icon: '/static/image/mine/change-language.png'
},
{
  action: 'deviceCard',
  nameKey: 'mine.deviceCard',
  icon: '/static/image/mine/device-card.png'
},
{
  action: 'about',
  nameKey: 'mine.about',
  icon: '/static/image/mine/about.png'
}
]);

const navigateToScan = () => {
  uni.navigateTo({
    url: '/pages/mine/scan/code'
  });
};

const tabGrid = (item) => {
  console.log(item)
  if (item.action === 'onlineCourse') {
    uni.navigateTo({
      url: '/pages/mine/online-course/online-course'
    })
  } else if (item.action === 'learningCenter') {
    uni.navigateTo({
      url: '/pages/mine/learning-center/learning-center'
    })
  } else if (item.action === 'gradingTask') {
    uni.navigateTo({
      url: '/pages/mine/grading-task/grading-task'
    })
  } else if (item.action === 'trainingRecords') {
    uni.navigateTo({
      url: '/pages/mine/training-records/training-records'
    })
  }
}

const showScanOptions = () => {
  // 显示选择菜单，让用户选择扫码或随手拍
  uni.showActionSheet({
    itemList: [t('mine.scan'), t('mine.quickReport')],
    success: (res) => {
      if (res.tapIndex === 0) {
        // 扫码
        uni.navigateTo({
          url: '/pages/mine/scan/code'
        });
      } else if (res.tapIndex === 1) {
        // 随手拍
        uni.navigateTo({
          url: '/pages/mine/scan/quick-report'
        });
      }
    }
  });
};

const navigateToSettings = () => { };

onShow(() => {
  loadTrainingScore();
});

// 处理列表项点击
const handleActionClick = (item) => {
  if (item.action === 'changePassword') {
    uni.navigateTo({
      url: '/pages/mine/change-password'
    });
  } else if (item.action === 'changeLanguage') {
    showLanguagePopup.value = true;
  } else if (item.action === 'logout') {
    handleLogout();
  } else if (item.action === 'deviceCard') {
    uni.navigateTo({
      url: '/pages/device-card/device-card'
    });
  } else if (item.action === 'about') {
    uni.navigateTo({
      url: '/pages/mine/about'
    });
  }
};

// 选择语言
const selectLanguage = (languageId) => {
  if (languageId === currentLanguageId.value) {
    showLanguagePopup.value = false;
    return;
  }
  currentLanguageId.value = languageId;
  applyLanguageId(languageId);
  showLanguagePopup.value = false;
  const languageName = languageId === 'zh_CN' ? t('system.localeZhCn') : t('system.localeEnUs');
  showNoticeModal({
    title: t('mine.languageSwitchSuccess', { language: languageName }),
    icon: 'success'
  });
};

// 注销登录
const handleLogout = async () => {
  try {
    const res = await showConfirmModal({
      title: t('common.confirm'),
      content: t('mine.logoutConfirm')
    });

    if (res.confirm) {
      try {
        uni.showLoading({
          title: t('mine.loggingOut')
        });

        // 清除用户状态
        userStore.clearUserData();

        uni.hideLoading();
        showNoticeModal({
          title: t('mine.logoutSuccess'),
          icon: 'success'
        });

        // 跳转到登录页
        setTimeout(() => {
          uni.reLaunch({
            url: '/pages/login/login'
          });
        }, 1500);
      } catch (error) {
        console.error('[退出] 清除数据或跳转失败:', error);
        uni.hideLoading();
        showNoticeModal({
          title: t('mine.logoutFailed'),
          icon: 'none'
        });
      }
    }
  } catch (error) {
    console.error('[退出] showConfirmModal 调用失败:', error);
  }
};
</script>

<style lang="scss" scoped>
.page-container {
  min-height: 100vh;
  background-color: #F4F5F7;
  position: relative;
  box-sizing: border-box;
  padding-bottom: 40rpx;
  // font-family: "PingFang SC", sans-serif;

  .mine-dev-status-bar-mock {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 2;
    height: var(--status-bar-height, 0px);
    overflow: hidden;
    pointer-events: none;
  }

  /* 顶部渐变背景 */
  .header-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 440rpx;
    background: url('/static/image/mine/head_bg.png') no-repeat top center;
    background-size: 100% auto;
    z-index: 0;
  }

  /* 头部信息区 */
  .header-section {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: calc(var(--status-bar-height, 0px) + 60rpx) 24rpx 40rpx;

    /* 上边距预留状态栏高度 */

    .user-info {
      display: flex;
      align-items: center;
      gap: 24rpx;

      .avatar {
        width: 92rpx;
        height: 92rpx;
        border-radius: 50%;
        border: 1rpx solid rgba(255, 255, 255, 0.62);
        background: radial-gradient(50% 50% at 50% 50%, rgba(255, 255, 255, 0.5) 0%, rgba(226, 239, 255, 0.5) 100%);
      }

      .info-text {
        display: flex;
        flex-direction: column;
        justify-content: center;

        .name {
          color: #121e34;
          font-size: 32rpx;
          font-weight: 500;
          letter-spacing: 2rpx;
        }

        .role {
          color: #121e34;
          font-size: 24rpx;
          margin-top: 4rpx;
        }
      }
    }

  }

  /* Banner 区域 */
  .banner-section {
    position: relative;
    z-index: 1;
    margin: 20rpx 24rpx 0;
    height: 118rpx;
    border-radius: 16rpx;
    background: url('/static/image/mine/training-exam-card-bg.png') no-repeat center center / 100% 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 32rpx;
    box-sizing: border-box;
    overflow: hidden;
    transition: opacity 0.2s ease;

    &.banner-section-active {
      opacity: 0.85;
    }

    /* 抽离渐变文字的公共代码 */
    %text-gradient {
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    .banner-left {
      display: flex;
      align-items: center;
      flex: 1;
      min-width: 0;

      .banner-title {
        font-family: "AlimamaShuHeiTi", sans-serif;
        font-size: 32rpx;
        font-weight: bold;
        letter-spacing: 2rpx;
        flex-shrink: 0;
        background: linear-gradient(93deg, #FFE5D2 2.55%, #FFCDA9 61.25%);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }

      .banner-divider {
        color: rgba(255, 255, 255, 0.4);
        margin: 0 16rpx;
        font-size: 24rpx;
      }

      .banner-subtitle {
        font-size: 24rpx;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        background: linear-gradient(93deg, #FFE5D2 2.55%, #FFCDA9 61.25%);
        background-clip: text;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
    }

    .banner-score {
      font-size: 28rpx;
      font-weight: 500;
      flex-shrink: 0;
      background: linear-gradient(93deg, #FFE5D2 2.55%, #FFCDA9 61.25%);
      background-clip: text;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }

  /* 宫格区域 */
  .grid-section {
    position: relative;
    z-index: 1;
    margin: 24rpx 24rpx 0;
    background-color: #FFFFFF;
    border-radius: 24rpx;
    padding: 44rpx 0 12rpx;
    display: flex;
    flex-wrap: wrap;

    .grid-item {
      width: 25%;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 32rpx;
      border-radius: 16rpx;
      transition: background-color 0.2s ease;

      &.grid-item-active {
        background-color: rgba(0, 0, 0, 0.04);
      }

      .grid-icon {
        width: 80rpx;
        height: 80rpx;
        margin-bottom: 10rpx;
      }

      /* 与「全部课程」等 PNG 宫格同尺寸，扁平绿 + 白点缀 */
      .grid-icon--custom {
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .ico-online {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 64rpx;
        height: 48rpx;
      }

      .ico-online__screen {
        width: 100%;
        height: 100%;
        background: #2fc25b;
        border-radius: 12rpx;
        box-shadow: 0 2rpx 8rpx rgba(47, 194, 91, 0.28);
      }

      .ico-online__play {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-40%, -50%);
        width: 0;
        height: 0;
        border-style: solid;
        border-width: 12rpx 0 12rpx 18rpx;
        border-color: transparent transparent transparent #ffffff;
      }

      .ico-learn {
        position: relative;
        width: 56rpx;
        height: 72rpx;
      }

      .ico-learn__head {
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 24rpx;
        height: 24rpx;
        background: #2fc25b;
        border-radius: 50%;
      }

      .ico-learn__body {
        position: absolute;
        top: 26rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 36rpx;
        height: 32rpx;
        background: #2fc25b;
        border-radius: 14rpx 14rpx 10rpx 10rpx;
        z-index: 1;
      }

      .ico-learn__book {
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: 3rpx;
        width: 52rpx;
        height: 22rpx;
        z-index: 2;
      }

      .ico-learn__book-l,
      .ico-learn__book-r {
        width: 22rpx;
        height: 18rpx;
        background: #2fc25b;
        border-radius: 4rpx;
        border: 2rpx solid #ffffff;
        box-sizing: border-box;
      }

      .ico-learn__book-r {
        transform: rotate(6deg);
      }

      .ico-learn__book-l {
        transform: rotate(-6deg);
      }

      .grid-text {
        color: #333333;
        font-size: 24rpx;
        line-height: 34rpx;
        text-align: center;
      }
    }
  }

  /* 列表区域 */
  .list-section {
    position: relative;
    z-index: 1;
    margin: 24rpx 24rpx 0;
    background-color: #FFFFFF;
    border-radius: 24rpx;
    box-sizing: border-box;

    .list-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 12px 8px 12px;
      border-bottom: 1rpx solid #F0F0F0;
      transition: background-color 0.2s ease;

      &:last-child {
        border-bottom: none;
      }

      &.list-item-active {
        background-color: rgba(0, 0, 0, 0.04);
      }

      .list-left {
        display: flex;
        align-items: center;

        .list-icon-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 64rpx;
          height: 64rpx;
          margin-right: 24rpx;

          .list-icon {
            width: 100%;
            height: 100%;
          }
        }

        .list-text {
          color: #333333;
          font-size: 26rpx;
        }
      }

      .list-arrow {
        width: 32rpx;
        height: 32rpx;
        opacity: 0.3;
      }
    }
  }

  .language-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 28rpx 40rpx;
    transition: background-color 0.2s ease;

    &:active {
      background-color: #F5F5F5;
    }

    &.language-item-active {
      .language-text {
        color: #3278EE;
        font-weight: 500;
      }
    }

    .language-text {
      font-size: 30rpx;
      color: #333333;
    }
  }

  /* 底部退出按钮 */
  .footer-section {
    position: relative;
    z-index: 10;
    padding: 40rpx 40rpx 60rpx;

    .footer-btn {
      width: 100%;
      height: 88rpx;
      line-height: 88rpx;
      text-align: center;
      background: linear-gradient(135deg, #FF6B6B 0%, #EE5A5A 100%);
      border-radius: 44rpx;
      color: #FFFFFF;
      font-size: 32rpx;
      font-weight: 500;
      letter-spacing: 2rpx;
      box-shadow: 0 8rpx 24rpx rgba(238, 90, 90, 0.3);
      transition: all 0.3s ease;
      cursor: pointer;

      &.footer-btn-active {
        transform: scale(0.98);
        box-shadow: 0 4rpx 12rpx rgba(238, 90, 90, 0.4);
        opacity: 0.9;
      }
    }
  }
}
</style>
