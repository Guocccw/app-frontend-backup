# OrgAccountPicker 组织人员选择器

底部弹出的**组织人员选择器**：左侧部门树、右侧人员列表、用户名模糊搜索，支持单选/多选。适用于维修人、安全负责人、隐患处理人等按组织选账号场景。

## 适用场景

- 按组织/部门浏览并选择内部或外部账号
- 维修任务选择维修人（多选）或安全负责人（单选）
- 隐患管理流程中选择处理人、审核人
- 需要「部门侧栏 + 人员列表 + 搜索」的选人交互

## 注册方式

**须显式 import**（业务页推荐直接引用公共组件路径）：

```vue
<script setup>
import OrgAccountPicker from '@/components/org-account-picker/org-account-picker.vue';
</script>

<template>
  <org-account-picker
    :show="pickerShow"
    :title="$t('repair.repairTaskMaintainer')"
    multiple
    :default-user="selectedUsers"
    @close="pickerShow = false"
    @confirm="onPickerConfirm"
  />
</template>
```

历史路径 `pages/repair/components/org-account-picker-popup.vue` 为兼容薄封装，内部转发至本组件。

## 基本用法

```vue
<template>
  <!-- 多选：维修人 -->
  <org-account-picker
    :show="maintainerPickerShow"
    :title="$t('repair.repairTaskMaintainer')"
    multiple
    :default-user="maintainerDefaultUsers"
    @close="maintainerPickerShow = false"
    @confirm="onMaintainerConfirm"
  />

  <!-- 单选：安全负责人 -->
  <org-account-picker
    :show="safetyLeaderPickerShow"
    :default-user="safetyLeaderDefaultUser"
    @close="safetyLeaderPickerShow = false"
    @confirm="onSafetyLeaderConfirm"
  />
</template>

<script setup>
import { ref, computed } from 'vue';
import OrgAccountPicker from '@/components/org-account-picker/org-account-picker.vue';

const maintainerPickerShow = ref(false);
const maintainerList = ref([]);
const maintainerDefaultUsers = computed(() => maintainerList.value.slice());

function onMaintainerConfirm(users) {
  maintainerList.value = (users || []).filter(u => u?.id);
  maintainerPickerShow.value = false;
}
</script>
```

## Props

| 参数        | 说明                                                                             | 类型               | 默认值  |
| ----------- | -------------------------------------------------------------------------------- | ------------------ | ------- |
| show        | 是否显示弹层                                                                     | `Boolean`          | `false` |
| title       | 标题；为空时使用 `repair.orgAccountPickerTitle`（选择人员）                      | `String`           | `''`    |
| multiple    | 是否多选；`false` 时点击人员为单选覆盖                                           | `Boolean`          | `false` |
| defaultUser | 回显已选：单选传对象，多选传数组                                                 | `Object \| Array`  | `null`  |
| depUuid     | 部门 UUID；有值时仅展示/搜索该部门人员（对齐 listMulti `depUuid`）；空则组织全员 | `String`           | `''`    |
| depId       | 部门 ID；无 `depUuid` 时回退按部门节点加载人员                                   | `String \| Number` | `''`    |

## Events

| 事件名  | 说明                       | 回调参数                                         |
| ------- | -------------------------- | ------------------------------------------------ |
| close   | 点击关闭、取消或遮罩关闭时 | —                                                |
| confirm | 点击底部确认               | `User[]` 当前选中人员数组（单选时长度为 0 或 1） |

## 人员对象字段

组件内部与回传均使用账号 DTO，常用字段：

| 字段                  | 说明                          |
| --------------------- | ----------------------------- |
| `id`                  | 账号 ID（必选，用于选中判断） |
| `personName` / `name` | 展示姓名                      |

## 数据与业务说明

- 打开时自动读取当前登录用户 `orgId`，无组织 ID 时 toast 并关闭。
- 左侧第一项为当前组织名称，其余为顶级部门；切换部门调用 `getChildDepartmentAndAccount`。
- 组织根节点加载无部门归属账号（`getAccountsWithoutDept`）。
- 传入 `depUuid`/`depId` 时隐藏左侧部门栏，仅加载该部门人员；搜索同步带 `depUuid` 条件。
- 搜索框 300ms 防抖，走 `getChildAccountsByMainAccIdOrOrgUuid`，`personName LIKE` 模糊匹配。
- **不改变**各业务页的校验规则：例如维修人必选、单选负责人取 `users[0]` 等仍在父页面处理。

## 注意事项

1. 文案依赖 `repair.orgAccountPicker*` 与 `common.loading` 等 i18n 键。
2. 弹层 `close-on-click-overlay` 为 `false`，须通过关闭按钮或取消退出。
3. 与 `custom-selector-popup` 区别：本组件内置组织/部门树与账号 API，适合 IMOM 组织账号选人；简单静态列表请用 `custom-selector-popup`。
4. 与 `MaintenanceExecutorPopup` 区别：保养派工执行人走班组+分页列表，不走本组件。

## 参考实现

- `pages/repair/add-repair.vue` — 维修人 / 安全负责人
- `pages/repair/components/repair-info-form-panel.vue`
- `pages/hidden-danger-manage/hidden-danger-information.vue`
- `pages/hidden-danger-manage/hidden-danger-processing.vue`
- `pages/hidden-danger-manage/hidden-danger-review.vue`
- `pages/repair/repair.vue`、`repair-pending-execution.vue`
