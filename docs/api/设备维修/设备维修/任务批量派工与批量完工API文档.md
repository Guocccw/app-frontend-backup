# 任务批量派工与批量完工 API 文档

本文档对应 `TaskController` 下两个接口：

- `POST /imom-business-equipment/w/tasks/batchDispatch`（批量派工）
- `POST /imom-business-equipment/w/tasks/batchComplete`（批量完工）

---

## 1. 接口总览

| 接口 | 方法 | 功能 | 入参类型 | 出参类型 |
|---|---|---|---|---|
| `/imom-business-equipment/w/tasks/batchDispatch` | POST | 批量派工，批量推进工作流“派工”按钮 | `TaskBatchDispatchDto` | `RestDTO<String>` |
| `/imom-business-equipment/w/tasks/batchComplete` | POST | 批量完工，批量推进工作流“完工”按钮 | `TaskBatchCompleteDto` | `RestDTO<String>` |

---

## 2. 批量派工接口

### 2.1 基本信息

- URL: `/imom-business-equipment/w/tasks/batchDispatch`
- 方法: `POST`
- Controller 方法: `TaskController.batchDispatch(@Valid @RequestBody TaskBatchDispatchDto dto)`
- Service 方法: `TaskServiceImpl.batchDispatch(TaskBatchDispatchDto dto)`

### 2.2 请求体（TaskBatchDispatchDto）

**类信息**

- 全限定名: `com.kisen.imom.business.equipment.dto.task.TaskBatchDispatchDto`
- 继承: 无（未 `extends` 其他类）

| 字段 | 类型 | 必填 | 校验/注解 | 说明 |
|---|---|---|---|---|
| `ids` | `List<Long>` | 是 | `@NotNull` | 批量派工的工单 ID 列表 |
| `accountList` | `List<BaseAccountDTO>` | 是 | `@NotNull` | 维修人列表 |
| `headOfSecurityAccount` | `BaseAccountDTO` | 否 | 无 | 安全负责人 |
| `cooperateWithStaff` | `String` | 否 | `@Size(max=20)`、`@I18n` | 配合人员，最大 20 字符 |

### 2.3 嵌套对象（BaseAccountDTO，SDK）

`TaskBatchDispatchDto.accountList[]` 与 `headOfSecurityAccount` 的类型为 `BaseAccountDTO`，源码不在当前仓库（来自 `imom-business-sdk`）。  
结合你提供样例与本仓库调用方式，字段解析如下：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `id` | `Long` | 业务必填 | 账号主键。**本接口实际派工校验与入库只强依赖该字段** |
| `uuid` | `String` | 否 | 账号 UUID |
| `loginName` | `String` | 否 | 登录名 |
| `accountName` | `String` | 否 | 账号名 |
| `personName` | `String` | 否 | 人员姓名 |
| `name` | `String` | 否 | 展示名 |
| `areas` | `List<?>` | 否 | 区域集合（样例为空） |
| `dept` | `Object` | 否 | 部门对象（样例为 `null`） |
| `majors` | `List<String>` | 否 | 专业列表（如 `JIXIE`） |
| `posts` | `List<String>` | 否 | 岗位列表（如 `INSPECTION`、`REPAIR`） |
| `jobName` | `String` | 否 | 岗位名（样例为 `null`） |

> 说明：服务层会校验 `accountList[*].id` 与 `headOfSecurityAccount.id` 是否存在于账户表；若不存在会抛业务异常（如“维修人信息不存在”“安全负责人信息不存在”）。

### 2.4 返回体（RestDTO<String>）

| 字段 | 类型 | 说明 |
|---|---|---|
| `status/success` | `String/Boolean` | 成功标识（你提供样例为 `status`） |
| `data` | `String` | 失败工单提示文案；全部成功时通常为 `null` |
| `code` | `String` | 响应码（具体取值由 SDK 定义） |
| `message` | `String` | 响应消息（具体取值由 SDK 定义） |

返回 `data` 规则：

- 存在不符合派工条件的工单时：拼接 `"维修单号xxx、yyy不符合派工条件，本次未执行派工，其他工单均派工成功"`
- 全部符合时：`data = null`

示例（你提供）：

```json
{"status":"success","data":null}
```

### 2.5 业务校验与执行逻辑

1. 当前登录人必须可识别（`CurrentUserBean.accountUuid` 可找到账号）。
2. 每个工单会先校验：
   - 工单存在；
   - 工单状态必须为 `XINJIAN`；
   - 当前用户必须在工作流当前节点处理人中。
3. 满足条件的工单会执行工作流“派工”按钮，同时更新工单信息（维修人、安全负责人、配合人员等）。
4. 不满足条件的工单 ID 进入异常集合，最终转换为维修单号文案返回。

---

## 3. 批量完工接口

### 3.1 基本信息

- URL: `/imom-business-equipment/w/tasks/batchComplete`
- 方法: `POST`
- Controller 方法: `TaskController.batchComplete(@Valid @RequestBody TaskBatchCompleteDto dto)`
- Service 方法: `TaskServiceImpl.batchComplete(TaskBatchCompleteDto dto)`

### 3.2 请求体（TaskBatchCompleteDto）

**类信息**

- 全限定名: `com.kisen.imom.business.equipment.dto.task.TaskBatchCompleteDto`
- 继承: 无（未 `extends` 其他类）

| 字段 | 类型 | 必填 | 校验/注解 | 说明 |
|---|---|---|---|---|
| `ids` | `List<Long>` | 代码逻辑要求 | 无注解 | 批量完工工单 ID 列表（服务层直接遍历，传空会导致业务异常风险） |
| `completeDesc` | `String` | 否 | `@Length(max=512)`、`@I18n` | 完工说明，最大 512 字符 |
| `maintTaskStartDate` | `Date` | 是 | `@NotNull` | 实际开始时间 |
| `maintTaskEndDate` | `Date` | 是 | `@NotNull` | 实际结束时间 |

### 3.3 返回体（RestDTO<String>）

与批量派工一致，`data` 规则如下：

- 存在不符合完工条件工单时：`"维修单号xxx、yyy不符合完工条件，本次未执行完工，其他工单均完工成功"`
- 全部符合时：`data = null`

### 3.4 业务校验与执行逻辑

1. 当前登录人必须可识别。
2. 每个工单会先校验：
   - 工单存在；
   - 工单状态必须为 `DAIZHIXING`；
   - 当前用户必须在工作流当前节点处理人中。
3. 对符合条件工单：
   - 写入 `maintTaskStartDate`、`maintTaskEndDate`；
   - 调用工作流“完工”按钮；
   - 成功则写入 `completeDesc` 与状态更新；
   - 失败则回滚时间字段并加入异常集合。

---

## 4. 相关 DTO/Bean 详细解析（含继承）

> 本节列出本接口入参/执行链路中出现的主要实体类（DTO + Bean）。

### 4.1 TaskBatchDispatchDto（DTO）

- 包名: `com.kisen.imom.business.equipment.dto.task`
- 继承: 无
- 字段: `ids`、`accountList`、`headOfSecurityAccount`、`cooperateWithStaff`

### 4.2 TaskBatchCompleteDto（DTO）

- 包名: `com.kisen.imom.business.equipment.dto.task`
- 继承: 无
- 字段: `ids`、`completeDesc`、`maintTaskStartDate`、`maintTaskEndDate`

### 4.3 RestDTO<T>（DTO，SDK）

- 来源: SDK/基础框架返回包装对象
- 继承: 当前仓库无源码
- 常见字段: `status/success`、`data`、`code`、`message`、`errors(部分场景存在)`

### 4.4 BaseAccountDTO（DTO，SDK）

- 来源: `com.kisen.imom.business.sdk.dto.base.BaseAccountDTO`
- 继承: 当前仓库无源码
- 在本接口中的关键字段: `id`（必须可映射到账户）
- 样例可见字段: `id`、`uuid`、`loginName`、`accountName`、`personName`、`name`、`areas`、`dept`、`majors`、`posts`、`jobName`

### 4.5 Task（Bean）

- 包名: `com.kisen.imom.business.equipment.model.task`
- 继承: `extends WorkflowModel implements ISubsidiary<InspectPlan>, Serializable`
- 表名: `eqt_task`

字段逐项解析：

| 字段 | 类型 | 说明 |
|---|---|---|
| `uuid` | `String` | 业务 UUID |
| `sortOrder` | `Integer` | 显示顺序 |
| `code` | `String` | 工单编码 |
| `maintTaskMode` | `ModeEnum` | 任务模式 |
| `major` | `MajorEnum` | 专业 |
| `taskType` | `TaskTypeEnum` | 工单类型 |
| `taskSource` | `TaskSourceEnum` | 工单来源 |
| `maintPlan` | `MaintPlan` | 保养计划 |
| `inspectPlan` | `InspectPlan` | 检修计划 |
| `bugReport` | `BugReport` | 缺陷登记 |
| `finderAccount` | `BaseAccount` | 发现人 |
| `equipment` | `Equipment` | 设备 |
| `maintDesc` | `String` | 保养/维修说明 |
| `completeDesc` | `String` | 完工说明 |
| `status` | `TaskStatusEnum` | 工单状态 |
| `maintenanceCost` | `BigDecimal` | 维护费用 |
| `materialCost` | `BigDecimal` | 物料费用 |
| `artificialCost` | `BigDecimal` | 人工费用 |
| `scheduleStartDate` | `Date` | 计划开始时间 |
| `scheduleEndDate` | `Date` | 计划结束时间 |
| `maintTaskStartDate` | `Date` | 实际开始时间 |
| `maintTaskEndDate` | `Date` | 实际结束时间 |
| `leaderAccount` | `BaseAccount` | 负责人 |
| `team` | `BaseTeam` | 班组 |
| `entrustType` | `EntrustTypeEnum` | 委托单位类型 |
| `department` | `BaseDepartment` | 责任部门 |
| `supplier` | `BaseSupplier` | 供应商 |
| `actualExecutorAccount` | `BaseAccount` | 实际执行人 |
| `needStop` | `Boolean` | 是否停机 |
| `stopHour` | `BigDecimal` | 停机时长 |
| `attachmentPackage` | `CommonAttachmentPackage` | 附件包 |
| `checkConclusion` | `CheckConclusionEnum` | 验收结论 |
| `maintSendMessage` | `Boolean` | 保养消息发送标记（瞬态） |
| `bugSendMessage` | `Boolean` | 缺陷消息发送标记（瞬态） |
| `inspectSendMessage` | `Boolean` | 检修消息发送标记（瞬态） |
| `inspectCompleteSendMessage` | `Boolean` | 检修完工消息发送标记（瞬态） |
| `isSubmission` | `Boolean` | 派工提交标识（瞬态） |
| `taskItemList` | `List<TaskItem>` | 工单项目列表 |
| `taskEmployeeList` | `List<TaskEmployee>` | 工单执行人列表 |
| `taskCheckList` | `List<TaskCheck>` | 验收记录列表 |
| `riskList` | `List<TaskRiskManagement>` | 风险措施列表 |
| `manHourList` | `List<TaskManHourReport>` | 工时记录列表 |
| `workflowExtendList` | `List<WorkflowTaskExtend>` | 工作流扩展列表 |
| `workflowExtendHisList` | `List<WorkflowTaskExtendHis>` | 工作流扩展历史 |
| `headOfSecurityAccount` | `BaseAccount` | 安全负责人 |
| `cooperateWithStaff` | `String` | 配合人员 |
| `delayDate` | `Date` | 延期时间 |
| `delayBy` | `String` | 延期操作人 |
| `delayDescription` | `String` | 延期说明 |
| `maintDataSource` | `MaintDataSourceEnum` | 数据来源 |
| `sourceCompany` | `String` | 来源厂家 |
| `maintainPlanDescription` | `String` | 保养延期说明 |

### 4.6 TaskEmployee（Bean）

- 包名: `com.kisen.imom.business.equipment.model.task`
- 继承: `extends BaseBizModel implements ISubsidiary<Task>`
- 表名: `eqt_task_employee`

| 字段 | 类型 | 说明 |
|---|---|---|
| `uuid` | `String` | 业务 UUID |
| `task` | `Task` | 工单 |
| `account` | `BaseAccount` | 执行人账号 |

---

## 5. 请求与响应示例

### 5.1 批量派工请求示例

```json
{
  "cooperateWithStaff": "333",
  "accountList": [
    {
      "id": "635779757488754689",
      "uuid": "592a5156-6e75-4b61-b2ba-a71d5d353510",
      "loginName": "wangjp",
      "accountName": "wangjp_1629511306398",
      "personName": "王军平",
      "areas": [],
      "dept": null,
      "majors": ["JIXIE"],
      "posts": ["INSPECTION", "REPAIR"],
      "jobName": null,
      "name": "王军平"
    }
  ],
  "ids": ["1253659344977809409", "1253658714368397312"]
}
```

### 5.2 通用成功响应示例

```json
{
  "status": "success",
  "data": null
}
```

---

## 6. 实现注意点（调用方）

- `batchComplete.ids` 在 DTO 层未加 `@NotNull`，但服务层直接使用；调用方应始终传非空数组。
- `accountList` / `headOfSecurityAccount` 推荐至少传 `id`，其余展示字段可按前端需要透传。
- `ids` 建议传数字数组；当前实现会 `distinct` 去重处理。
- 两个接口均可能“部分成功”，成功响应里 `data` 仍可能是失败单号提示文案。

