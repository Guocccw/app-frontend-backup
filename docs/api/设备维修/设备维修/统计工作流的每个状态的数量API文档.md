# 工单工作流状态统计 API 文档

## 1. 接口概览

- **URL**: `/imom-business-equipment/w/tasksWorkFlow/countStateNum`
- **方法**: `POST`
- **功能**: 统计当前登录用户在指定组织、指定工单类型下的工作流状态数量（待我处理 / 我新建的 / 我已处理 / 抄送我的）
- **Controller**: `TaskWorkFlowController.countStateNum`
- **Service**: `TaskWorkFlowServiceImpl.countTheNumberOfEachStateOfTheWorkflow`
- **返回类型**: `RestDTO<WorkFlowStatusCountDto>`

---

## 2. 入参（原样）

```json
{
    "page": {
        "orders": [
            {
                "property": "code",
                "direction": "DESC"
            }
        ],
        "page": 0,
        "size": 15
    },
    "condition": {
        "property": null,
        "value": null,
        "type": null,
        "operator": null,
        "connect": "AND",
        "children": [
            {
                "property": "orgId",
                "value": [
                    "604034056782368769"
                ],
                "operator": "EQ",
                "connect": "SINGLE",
                "children": null
            },
            {
                "property": "isDelete",
                "value": [
                    false
                ],
                "operator": "EQ",
                "connect": "SINGLE",
                "children": null
            },
            {
                "property": "taskType",
                "value": [
                    "WEIXIU"
                ],
                "operator": "EQ",
                "connect": "SINGLE",
                "children": null
            },
            {
                "property": "status",
                "value": [
                    "WEISHENGXIAO"
                ],
                "operator": "NE",
                "connect": "SINGLE"
            },
            {
                "property": "processTodo",
                "value": [
                    "0"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            },
            {
                "property": "status",
                "value": [
                    "XINJIAN"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            },
            {
                "property": null,
                "value": null,
                "type": null,
                "operator": null,
                "connect": "OR",
                "children": [
                    {
                        "property": "equipment.code",
                        "value": [
                            "333"
                        ],
                        "operator": "LIKE",
                        "connect": "SINGLE",
                        "children": null
                    },
                    {
                        "property": "equipment.name",
                        "value": [
                            "333"
                        ],
                        "operator": "LIKE",
                        "connect": "SINGLE",
                        "children": null
                    }
                ]
            }
        ]
    },
    "addition": null
}
```

---

## 3. 出参（原样）

```json
{
    "status": "success",
    "data": {
        "waitForMeNum": 0,
        "makeACopyForMeNum": 0,
        "inewlyCreatedNum": 3,
        "ihaveDealtWithNum": 3
    }
}
```

---

## 4. 入参字段详细解析（WebRequest 及嵌套）

> 入参类型为框架类 `WebRequest`（`com.dhc.leapower.base.model.jpa.querydsl.helper.WebRequest`），源码不在当前仓库。以下按请求样例 + 项目用法解析。

### 4.1 WebRequest

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `page` | `Page` | 否 | 分页与排序参数 |
| `condition` | `Condition` | 是 | 条件树；本接口会从其 `children` 中读取关键条件 |
| `addition` | `Object` | 否 | 扩展参数，本接口未使用 |

### 4.2 Page

| 字段 | 类型 | 说明 |
|---|---|---|
| `orders` | `List<Order>` | 排序条件列表 |
| `page` | `Integer` | 页码（从 0 开始） |
| `size` | `Integer` | 每页数量 |

### 4.3 Order（`orders[]` 元素）

| 字段 | 类型 | 说明 |
|---|---|---|
| `property` | `String` | 排序字段（示例：`code`） |
| `direction` | `String` | 排序方向（`ASC` / `DESC`） |

### 4.4 Condition（树节点）

| 字段 | 类型 | 说明 |
|---|---|---|
| `property` | `String` | 字段名，组合节点可为 `null` |
| `value` | `List<Object>` | 条件值，组合节点可为 `null` |
| `type` | `String/Enum` | 字段类型（样例为 `null`） |
| `operator` | `String/Enum` | 操作符（`EQ`/`NE`/`IN`/`LIKE` 等） |
| `connect` | `String/Enum` | 连接关系（`AND`/`OR`/`SINGLE`） |
| `children` | `List<Condition>` | 子节点列表 |

### 4.5 本接口**真实生效**的入参字段

Service 实现中，仅从 `webRequest.condition.children` 读取两项：

| 字段 | 读取方式 | 必填 | 说明 |
|---|---|---|---|
| `orgId` | `property == "orgId"`，取 `value[0]` | 是 | 组织 ID；缺失会抛 `BusinessRuntimeException("400","orgId不能为空")` |
| `taskType` | `property == "taskType"`，取 `value[0]` | 是 | 工单类型；缺失会抛 `BusinessRuntimeException("400","taskType不能为空")` |

### 4.6 当前实现中未参与统计计算的字段

你样例里的这些条件，**本接口当前代码不会读取**：

- `page`（`orders/page/size`）
- `addition`
- `isDelete`
- `status`（`NE WEISHENGXIAO`、`IN XINJIAN`）
- `processTodo`
- `equipment.code LIKE`
- `equipment.name LIKE`

> 说明：虽然这些字段未被 Service 读取，但底层统计 SQL 固定包含 `is_delete=false` 与 `status<>'WEISHENGXIAO'` 过滤。

---

## 5. 出参字段详细解析（RestDTO 与 WorkFlowStatusCountDto）

### 5.1 顶层响应：RestDTO<T>

`RestDTO` 为框架/SKD 返回包装类（源码不在本仓库），本接口可见字段如下：

| 字段 | 类型 | 说明 |
|---|---|---|
| `status` / `success` | `String` / `Boolean` | 成功标识（不同序列化配置展示可能不同） |
| `data` | `WorkFlowStatusCountDto` | 统计结果对象 |
| `code` | `String` | 响应码（可能存在） |
| `message` | `String` | 响应消息（可能存在） |
| `errors` | `Object` | 错误详情（失败时可能存在） |

### 5.2 `data`：WorkFlowStatusCountDto

类：`com.kisen.imom.business.equipment.dto.workflow.WorkFlowStatusCountDto`（无继承，普通 DTO）

| 字段 | 类型 | 说明 |
|---|---|---|
| `waitForMeNum` | `Long` | 待我处理数量 |
| `iNewlyCreatedNum` | `Long` | 我新建的数量 |
| `iHaveDealtWithNum` | `Long` | 我已处理的数量 |
| `makeACopyForMeNum` | `Long` | 抄送我的数量 |

> 你给的样例中是 `inewlyCreatedNum`、`ihaveDealtWithNum`（小写 i 开头）；
> Java 字段名是 `iNewlyCreatedNum`、`iHaveDealtWithNum`。返回 JSON 具体键名受序列化器命名策略影响。

---

## 6. 统计口径（Repository SQL 级别）

本接口统计基于 `eqt_task` 与工作流扩展表联查，参数来源：

- `workflowAssignee`：当前登录用户 `accountId`
- `createBy`：当前登录用户 `accountUuid`
- `orgId`：从 `condition.children` 提取
- `taskType`：从 `condition.children` 提取

### 6.1 待我处理（`waitForMeNum`）

- 表：`eqt_task` + `workflow_business_extend`
- 条件：`assignee = workflowAssignee`
- 且：`org_id = orgId`、`task_type = taskType`、`status <> 'WEISHENGXIAO'`、`is_delete = false`

### 6.2 我新建的（`iNewlyCreatedNum`）

- 表：`eqt_task`
- 条件：`created_by = createBy`
- 且：`org_id = orgId`、`task_type = taskType`、`status <> 'WEISHENGXIAO'`、`is_delete = false`

### 6.3 我已处理的（`iHaveDealtWithNum`）

- 表：`eqt_task` + `workflow_business_extend_his`
- 条件：`assignee = workflowAssignee` 且 `is_copy = '0'`
- 且：`org_id = orgId`、`task_type = taskType`、`status <> 'WEISHENGXIAO'`、`is_delete = false`

### 6.4 抄送我的（`makeACopyForMeNum`）

- 表：`eqt_task` + `workflow_business_extend_his`
- 条件：`assignee = workflowAssignee` 且 `is_copy = '1'`
- 且：`org_id = orgId`、`task_type = taskType`、`status <> 'WEISHENGXIAO'`、`is_delete = false`

---

## 7. DTO/Bean 详细解析（含继承）

> 按“本接口涉及实体”展开。对于源码不在本仓库的类，标注为外部框架类。

### 7.1 DTO：WorkFlowStatusCountDto

- 包名：`com.kisen.imom.business.equipment.dto.workflow`
- 继承：无
- 字段：`waitForMeNum`、`iNewlyCreatedNum`、`iHaveDealtWithNum`、`makeACopyForMeNum`

### 7.2 DTO：WebRequest（外部框架）

- 全限定名：`com.dhc.leapower.base.model.jpa.querydsl.helper.WebRequest`
- 继承：源码不在仓库
- 字段（按接口样例与框架用法）：`page`、`condition`、`addition`

#### 7.2.1 嵌套 DTO：Page（外部框架）

- 字段：`orders`、`page`、`size`

#### 7.2.2 嵌套 DTO：Order（外部框架）

- 字段：`property`、`direction`

#### 7.2.3 嵌套 DTO：Condition（外部框架）

- 字段：`property`、`value`、`type`、`operator`、`connect`、`children`

### 7.3 DTO：RestDTO<T>（外部框架）

- 全限定名：`com.dhc.leapower.base.web.dto.result.RestDTO`
- 继承：源码不在仓库
- 常见字段：`status/success`、`data`、`code`、`message`、`errors`

### 7.4 Bean：Task

- 包名：`com.kisen.imom.business.equipment.model.task`
- 表：`eqt_task`
- 继承：`extends WorkflowModel implements ISubsidiary<InspectPlan>, Serializable`
- 字段全量（本类定义）：

| 字段 | 类型 | 说明 |
|---|---|---|
| `uuid` | `String` | UUID |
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
| `scheduleStartDate` | `Date` | 计划开始 |
| `scheduleEndDate` | `Date` | 计划结束 |
| `maintTaskStartDate` | `Date` | 实际开始 |
| `maintTaskEndDate` | `Date` | 实际结束 |
| `leaderAccount` | `BaseAccount` | 负责人 |
| `team` | `BaseTeam` | 班组 |
| `entrustType` | `EntrustTypeEnum` | 委托单位类型 |
| `department` | `BaseDepartment` | 部门 |
| `supplier` | `BaseSupplier` | 供应商 |
| `actualExecutorAccount` | `BaseAccount` | 实际执行人 |
| `needStop` | `Boolean` | 是否停机 |
| `stopHour` | `BigDecimal` | 停机时长 |
| `attachmentPackage` | `CommonAttachmentPackage` | 附件包 |
| `checkConclusion` | `CheckConclusionEnum` | 验收结论 |
| `maintSendMessage` | `Boolean` | 保养消息标记（瞬态） |
| `bugSendMessage` | `Boolean` | 缺陷消息标记（瞬态） |
| `inspectSendMessage` | `Boolean` | 检修消息标记（瞬态） |
| `inspectCompleteSendMessage` | `Boolean` | 检修完工消息标记（瞬态） |
| `isSubmission` | `Boolean` | 派工标识（瞬态） |
| `taskItemList` | `List<TaskItem>` | 工单项目列表 |
| `taskEmployeeList` | `List<TaskEmployee>` | 执行人列表 |
| `taskCheckList` | `List<TaskCheck>` | 验收列表 |
| `riskList` | `List<TaskRiskManagement>` | 风险措施列表 |
| `manHourList` | `List<TaskManHourReport>` | 工时列表 |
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

> `Task` 继承的 `WorkflowModel` 字段（如 `id`、`orgId`、`isDelete`、`instanceId`、`createdBy` 等）定义在外部基础框架中，不在本仓库源码。

### 7.5 Bean：WorkflowTaskExtend

- 包名：`com.kisen.imom.business.equipment.model.workflowextend`
- 表：`workflow_business_extend`
- 继承：`extends WorkflowBusinessModel implements Serializable`
- 本类字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `task` | `Task` | 按 `instance_id` 关联工单 |

> 其父类 `WorkflowBusinessModel`（外部工作流 SDK）字段在本仓库不可见；结合 SQL 可确认包含 `instance_id`、`assignee` 等工作流处理字段。

### 7.6 Bean：WorkflowTaskExtendHis

- 包名：`com.kisen.imom.business.equipment.model.workflowextend`
- 表：`workflow_business_extend_his`
- 继承：`extends WorkflowBusinessHisModel`
- 本类字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `task` | `Task` | 按 `instance_id` 关联工单 |

> 父类 `WorkflowBusinessHisModel` 字段在本仓库不可见；结合 SQL 可确认包含 `instance_id`、`assignee`、`is_copy` 等历史处理字段。

---

## 8. 调用注意事项

1. `condition.children` 中必须包含 `orgId`、`taskType` 节点，且 `value[0]` 可解析。
2. 即使传了复杂条件树（状态、模糊搜索、分页），本接口目前也只按 `orgId + taskType + 当前登录人` 统计。
3. 出参中的两个字段键名大小写（`iNewlyCreatedNum` vs `inewlyCreatedNum`）可能因序列化配置出现差异，前端建议按实际返回做兼容映射。
4. 若要让 `equipment.code/name`、`status` 等条件生效，需要改造 `TaskWorkFlowServiceImpl.countTheNumberOfEachStateOfTheWorkflow` 与对应 Repository SQL。

