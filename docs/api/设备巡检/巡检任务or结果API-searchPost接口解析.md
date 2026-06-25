

## 1.7 运维台账巡检、润滑、备件 获取分页数据（巡检任务列表）

- **Controller**: `PatrolTaskController`
- **接口路径**: `/imom-business-patrol/w/patrolTasks/searchPost`
- **请求方法**: POST
- **接口说明**: 根据 `WebRequest` 的分页与条件树查询巡检任务，返回 `RestPageDTO<PatrolTaskDTO>`。

### 5.1.1 请求入参（原样保留）

```json
{
    "page": {
        "orders": [
            {
                "property": "taskDate",
                "direction": "DESC"
            }
        ],
        "page": 0,
        "size": 10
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
                "property": "equipment.code",
                "value": [
                    "snfm001eqt"
                ],
                "operator": "EQ",
                "connect": "SINGLE",
                "children": null
            },
            {
                "property": "patrolStatus",
                "value": [
                    "PATROLED"
                ],
                "operator": "IN",
                "connect": "SINGLE",
                "children": null
            }
        ]
    }
}
```

### 5.1.2 出参格式（保留标准格式）

```json
{
    "status": "success",
    "data": [
      {
        "...PatrolTaskDTO字段": "..."
      }
    ],
    "page": {
      "page": 0,
      "size": 10,
      "totalElements": 0,
      "totalPages": 0
    }
}
```

---

## 5.2 入参详细解析

> 入参根对象为 `WebRequest`，核心由 `page` + `condition` 构成；本接口还支持可选 `addition` 扩展参数。

### 5.2.1 `WebRequest` 根字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | object | 建议是 | 分页对象。 |
| condition | object | 是 | 条件树根节点。 |
| addition | object/map | 否 | 扩展参数。支持 `item_name`、`item_status`、`forListView`。 |

### 5.2.2 `page`（分页对象）字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| orders | array | 否 | 排序数组，可多字段排序。 |
| orders[].property | string | 否 | 排序字段名，如 `taskDate`。 |
| orders[].direction | string | 否 | 排序方向：`ASC` / `DESC`。 |
| page | integer | 否 | 页码（从 0 开始）。 |
| size | integer | 否 | 每页条数。 |

### 5.2.3 `condition`（条件树）字段

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| property | string | 否 | 当前节点过滤字段；逻辑节点可为空。 |
| value | array | 否 | 当前节点过滤值，通常数组形式。 |
| type | string | 否 | 列类型（本示例未传）。 |
| operator | string | 否 | 运算符，如 `EQ`、`IN`。 |
| connect | string | 是 | 连接关系：`AND` / `OR` / `SINGLE`。 |
| children | array | 否 | 子条件列表。 |

### 5.2.4 你给出的条件含义

| 条件 | 业务含义 |
|------|----------|
| `orgId EQ 604034056782368769` | 仅查询该组织数据。 |
| `isDelete EQ false` | 只查未删除任务。 |
| `equipment.code EQ snfm001eqt` | 限定设备编码。 |
| `patrolStatus IN [PATROLED]` | 限定状态为已巡检。 |

### 5.2.5 `addition` 扩展参数（接口内显式支持）

| 字段 | 类型 | 说明 |
|------|------|------|
| item_name | string | 与 `item_status` 联动：按子表巡检项名称过滤任务。 |
| item_status | array<string> | 巡检项判定列表（用于 `patrolDecide in (...)`）。 |
| forListView | boolean | 为 `true` 时，转换器可能返回“列表轻量视图”（减少明细内容）。 |

---

## 5.3 出参详细解析

> 返回类型：`RestPageDTO<PatrolTaskDTO>`

### 5.3.1 `RestPageDTO` 外层字段

| 字段 | 类型 | 说明 |
|------|------|------|
| status | string | 响应状态，成功为 `success`。 |
| data | array | 业务数据数组，元素为 `PatrolTaskDTO`。 |
| page | object | 分页信息（页码、页大小、总条数、总页数等）。 |
| error | object | 失败时错误对象。 |

### 5.3.2 `PatrolTaskDTO` 字段（含继承字段）

`PatrolTaskDTO` 继承 `PatrolTaskCommonDTO`，`PatrolTaskCommonDTO` 继承 `BaseApproveDTO`。  
以下字段按“本类 + 父类 + 转换器实际回填”整理。

| 字段 | 类型 | 来源类 | 说明 |
|------|------|--------|------|
| id | long/string | BaseDTO体系 | 主键ID。 |
| uuid | string | PatrolTaskDTO | 任务UUID。 |
| code | string | PatrolTaskCommonDTO | 任务编号。 |
| taskDate | datetime | PatrolTaskDTO | 首次任务日期。 |
| taskMode | enum(Mode) | PatrolTaskDTO | 任务模式：`AUTO`/`MANUAL`。 |
| patrolType | enum(PatrolType) | PatrolTaskDTO | 巡检方式：`ONSITE`/`REMOTE`/`DRONE`。 |
| patrolPlan | object(`PatrolPlanITO`) | PatrolTaskDTO | 所属巡检计划。 |
| equipment | object(`BaseEquipmentDTO`) | PatrolTaskCommonDTO | 所属设备。 |
| eqtPatrolScheme | object(`EqtPatrolSchemeITO`) | PatrolTaskCommonDTO | 设备巡检方案。 |
| patrolSchemeName | string | PatrolTaskDTO | 用于前端展示的方案名称（设备方案优先，其次巡检方案）。 |
| patrolScheme | object(`PatrolSchemeITO`) | PatrolTaskDTO | 通用巡检方案。 |
| scheduleStartTime | datetime | PatrolTaskCommonDTO | 预计开始时间。 |
| scheduleEndTime | datetime | PatrolTaskCommonDTO | 预计完成时间。 |
| scheduleWorkHour | number | PatrolTaskCommonDTO | 预计工时。 |
| candidateTeam | array(`BaseTeamDTO`) | PatrolTaskDTO | 候选班组列表。 |
| candidateAccount | array(`BaseAccountDTO`) | PatrolTaskDTO | 候选人员列表。 |
| candidateTeamStr | string | PatrolTaskDTO | 候选班组拼接字符串。 |
| candidateAccountStr | string | PatrolTaskDTO | 候选人员拼接字符串。 |
| patrolResult | enum(PatrolTaskResult) | PatrolTaskCommonDTO | 巡检结果：`EXCEPTION`/`UNKNOW`/`NORMAL`。 |
| patrolStatus | enum(PatrolStatus) | PatrolTaskCommonDTO | 任务状态：`TOPATROL`/`PATROLED`/`LOSS`。 |
| patrolPic | object(`CommonAttachmentPackageDTO`) | PatrolTaskCommonDTO | 巡检图片附件包。 |
| patrolAudio | object(`CommonAttachmentPackageDTO`) | PatrolTaskCommonDTO | 巡检录音附件包。 |
| patrolCamera | object(`CommonAttachmentPackageDTO`) | PatrolTaskCommonDTO | 远程巡检影像附件包。 |
| lossDesc | string | PatrolTaskCommonDTO | 漏检说明。 |
| lossAccount | object(`BaseAccountDTO`) | PatrolTaskCommonDTO | 漏检人员。 |
| lossTime | datetime | PatrolTaskCommonDTO | 漏检时间。 |
| actualAccount | object(`BaseAccountDTO`) | PatrolTaskCommonDTO | 实际巡检人员。 |
| actualEndTime | datetime | PatrolTaskDTO/PatrolTaskCommonDTO | 实际完成时间。 |
| isPatrolSuccess | boolean | PatrolTaskDTO | 巡检提交是否成功（提交接口场景常用）。 |
| isBugSuccess | boolean | PatrolTaskDTO | 异常上报是否成功。 |
| abnormalTaskItemList | array(`PatrolTaskItem`) | PatrolTaskDTO | 异常项目集合（远程巡检场景）。 |
| isTreat | boolean | PatrolTaskDTO | 异常是否已处理。 |
| droneEqtId | long/string | PatrolTaskCommonDTO | 无人机设备ID。 |
| droneEqtName | string | PatrolTaskCommonDTO | 无人机设备名称。 |
| routeId | long/string | PatrolTaskCommonDTO | 航线ID。 |
| routeName | string | PatrolTaskCommonDTO | 航线名称。 |
| routePointId | long/string | PatrolTaskCommonDTO | 航点ID。 |
| routePointName | string | PatrolTaskCommonDTO | 航点名称。 |
| droneTaskId | long/string | PatrolTaskCommonDTO | 航行作业ID。 |
| major | enum(Major) | PatrolTaskCommonDTO | 专业。 |
| taskItemList | array(`PatrolTaskItemDTO`) | PatrolTaskCommonDTO | 任务项目明细。 |
| approveStatus | enum | BaseApproveDTO | 审核状态。 |
| approveBy | long/string | BaseApproveDTO | 审核人ID。 |
| approveByName | string | BaseApproveDTO/convertor | 审核人姓名。 |
| approveDate | long/datetime | BaseApproveDTO | 审核时间。 |
| wfInstanceId | string | BaseApproveDTO体系 | 工作流实例ID。 |
| tenantId | string/long | BaseBizDTO体系 | 租户ID。 |
| orgId | string/long | BaseBizDTO体系 | 组织ID。 |
| remark | string | BaseBizDTO体系 | 备注。 |
| createBy/createTime/updateBy/updateTime | - | BaseAuditDTO体系 | 审计字段（由基类提供）。 |

---

## 5.4 嵌套 DTO/Bean 递归解析

### 5.4.1 `PatrolPlanITO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 巡检计划ID。 |
| code | string | 巡检计划编号。 |
| name | string | 巡检计划名称。 |

### 5.4.2 `PatrolSchemeITO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 巡检方案ID。 |
| code | string | 巡检方案编号。 |
| name | string | 巡检方案名称。 |

### 5.4.3 `EqtPatrolSchemeITO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 设备巡检方案ID。 |
| name | string | 设备巡检方案名称。 |

### 5.4.4 `PatrolTaskItemDTO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 任务项目ID。 |
| uuid | string | 任务项目UUID。 |
| patrolTask | object(`PatrolTaskITO`) | 所属巡检任务（轻量引用）。 |
| patrolItem | object(`PatrolItemDTO`) | 所属巡检项目定义。 |
| position | string | 部位。 |
| sortOrder | integer | 序号。 |
| resultRequired | boolean | 巡检结果是否必填。 |
| factoryObjParam | object(`BaseFactoryObjParamDTO`) | 工厂对象参数。 |
| llAlarm/lAlarm/hAlarm/hhAlarm | number | 阈值告警上下限。 |
| referenceValue | string | 参考值。 |
| guide | string | 巡检指南/标准。 |
| scoreWt | integer | 评分权重。 |
| patrolValue | string | 巡检结果值。 |
| patrolDecide | string | 巡检判定（字典值）。 |
| treatMode | enum(TreatMode) | 处理方式：`SITING`/`FAULT`/`TODO`。 |
| major | enum(Major) | 处理专业。 |
| treatDesc | string | 处理描述/缺陷描述。 |
| submitStatus | enum(SubmitReportStatus) | 上报状态：`TOREPORT`/`REPORTED`/`TREATED`。 |
| bugReportId | long/string | 关联缺陷单ID。 |
| bugReportCode | string | 关联缺陷单编码。 |
| vibra | object(`PatrolVibraDTO`) | 测振数据。 |
| patrolItemPic | object(`CommonAttachmentPackageDTO`) | 巡检项图片附件包。 |
| patrolItemAudio | object(`CommonAttachmentPackageDTO`) | 巡检项音频附件包。 |
| patrolTaskItemTempId | long | 终端临时巡检项ID。 |

### 5.4.5 `PatrolTaskITO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 巡检任务ID。 |
| code | string | 巡检任务编号。 |

### 5.4.6 `PatrolItemDTO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 巡检项目ID。 |
| uuid | string | UUID。 |
| code | string | 项目编码。 |
| name | string | 项目名称。 |
| resultRequired | boolean | 结果必填。 |
| valueMethod | string | 取值方式。 |
| dataType | string | 结果类型。 |
| vibrationType | string | 振动采集方式。 |
| unit | object(`BaseUnitDTO`) | 单位。 |
| llAlarm/lAlarm/hAlarm/hhAlarm | number | 告警阈值。 |
| referenceValue | string | 参考值。 |
| guide | string | 巡检标准。 |
| scoreWt | integer | 评分权重。 |
| method | string | 巡检方法。 |
| itemDList | array(`PatrolItemDDTO`) | 项目明细。 |

### 5.4.7 `PatrolItemDDTO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 项目明细ID。 |
| sortOrder | integer | 序号。 |
| uuid | string | UUID。 |
| patrolItem | object(`PatrolItemDTO`) | 所属巡检项目。 |
| value | string | 取值（字典）。 |
| decide | string | 判定（字典）。 |
| isReference | boolean | 是否参考值。 |

### 5.4.8 `PatrolVibraDTO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 测振记录ID。 |
| uuid | string | UUID。 |
| task | object(`PatrolTaskITO`) | 所属任务。 |
| taskItem | object(`PatrolTaskItemITO`) | 所属任务项。 |
| coef | number | 测振系数。 |
| points | integer | 测振点数。 |
| frequency | number | 测振频率。 |
| data | byte[] | 测振点原始数据。 |

### 5.4.9 `PatrolTaskItemITO`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | long/string | 巡检任务项ID。 |

---

## 5.5 枚举值解析

### 5.5.1 `PatrolStatus`

| 值 | 说明 |
|----|------|
| TOPATROL | 待巡检 |
| PATROLED | 已巡检 |
| LOSS | 漏检 |

### 5.5.2 `PatrolType`

| 值 | 说明 |
|----|------|
| ONSITE | 现场巡检 |
| REMOTE | 远程巡检 |
| DRONE | 无人巡检 |

### 5.5.3 `PatrolTaskResult`

| 值 | 说明 |
|----|------|
| EXCEPTION | 异常 |
| UNKNOW | 未知 |
| NORMAL | 正常 |

### 5.5.4 `Mode`

| 值 | 说明 |
|----|------|
| AUTO | 自动 |
| MANUAL | 手动 |

### 5.5.5 `TreatMode`

| 值 | 说明 |
|----|------|
| SITING | 现场处理 |
| FAULT | 缺陷登记 |
| TODO | 未处理 |

### 5.5.6 `SubmitReportStatus`

| 值 | 说明 |
|----|------|
| TOREPORT | 未上报 |
| REPORTED | 已上报 |
| TREATED | 已处理 |

---

## 5.6 实现补充说明（按代码行为）

- 当 `addition.item_name` 存在时，接口会先按“巡检项名称 + 巡检项判定状态”筛出任务ID，再与主 `condition` 做 `AND` 组合。
- 当 `addition.forListView=true` 时，返回可能是列表轻量视图（通常不携带完整 `taskItemList`）。
- 常见排序字段包括：`taskDate`、`scheduleStartTime`、`scheduleEndTime`、`actualEndTime`。
