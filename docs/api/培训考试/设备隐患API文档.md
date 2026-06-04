# 设备隐患API 文档

---

## 1. BugReportController：`/w/bugReports`

### 1.1 接口说明

- **URL**: `/imom-business-equipment/w/bugReports`
- **方法**: POST
- **功能描述**: 缺陷登记分页查询。
- **Controller 方法**: `BugReportController.search`
- **实现要点**:
  - 可追加工作流条件 `WorkflowQueryUtil.workflowQueryConditition(webRequest)`
  - `Predicate predicate = bugReportService.getPredicateFromConditon(...)`
  - 支持 addition 扩展参数（如 `waitAuditOverTimeFlag`、`inspectPlanAreaFilter`）
  - 返回 `RestPageDTO<BugReportDTO>`

### 1.2 入参（原样保留）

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
                "property": "processTodo",
                "value": [
                    "0"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": {}
}


选状态：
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
                "property": "processTodo",
                "value": [
                    "3"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            },
            {
                "property": "status",
                "value": [
                    "YICHULI",
                    "TUIHUI",
                    "XINJIAN",
                    "YISHENHE",
                    "DAISHENHE",
                    "YIYANSHOU"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": {

    }
}




```

### 1.3 入参字段详解（WebRequest）

| 字段名 | 类型 | 描述 |
|--------|------|------|
| page | Page | 分页与排序 |
| condition | Condition | 条件树 |
| addition | Map<String,Object> | 扩展参数（本示例为空对象） |

`page`：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| orders | List<Order> | 排序条件列表 |
| page | Integer | 页码（从0开始） |
| size | Integer | 每页条数 |

`orders` 元素：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| property | String | 排序字段（示例 `code`） |
| direction | String | 排序方向（示例 `DESC`） |

`condition`：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| connect | String | 条件连接方式（示例 `AND`） |
| children | List<ConditionNode> | 子条件列表 |

`children` 节点字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| property | String | 查询属性（示例 `orgId`/`isDelete`/`processTodo`） |
| value | List<Object> | 条件值列表 |
| operator | String | 操作符（`EQ`/`IN`） |
| connect | String | 节点连接方式（`SINGLE`） |
| children | List/Null | 子节点（可省略） |

本次条件语义：

- `orgId = 604034056782368769`
- `isDelete = false`
- `processTodo IN ("0")`

### 1.4 出参结构

该接口返回：

- `RestPageDTO<BugReportDTO>`

顶层常见字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| success | Boolean | 是否成功 |
| code | String | 响应码 |
| message | String | 响应信息 |
| data | Page<BugReportDTO> | 分页数据 |

`data`（Page）字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| content | List<BugReportDTO> | 当前页缺陷列表 |
| totalElements | Long | 总记录数 |
| totalPages | Integer | 总页数 |
| size | Integer | 每页大小 |
| number | Integer | 当前页码 |
| first | Boolean | 是否首页 |
| last | Boolean | 是否末页 |
| numberOfElements | Integer | 当前页记录数 |
| empty | Boolean | 是否为空 |

### 1.5 出参 DTO 详细解析：BugReportDTO

`BugReportDTO` 继承 `BaseApproveDTO`，字段如下（类字段会继续解析）：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | Long | 主键（继承） |
| tenantId/orgId/createdDate/lastModifiedDate/createdBy/lastModifiedBy | 基础字段 | 继承自 BaseApproveDTO/BaseBizDTO |
| uuid | String | UUID |
| code | String | 缺陷登记编码 |
| status | BugReportStatusEnum | 状态 |
| equipment | EquipmentIto | 设备（继续见 3.2） |
| major | MajorEnum | 专业 |
| expectDate | Date | 期望处理时间 |
| findDate | Date | 发现时间 |
| finderAccount | BaseAccountDTO | 发现人（SDK） |
| isStop | boolean | 是否停机 |
| description | String | 缺陷症状 |
| bugSource | BugReportSourceEnum | 缺陷来源 |
| bugSourceCode | String | 缺陷来源单号 |
| processMode | ProcessModeEnum | 处理方式 |
| bugRepairType | BugRepairTypeEnum | 维修类型 |
| leadingAccount | BaseAccountDTO | 维修负责人（SDK） |
| inspectPlan | InspectPlanIto | 检修计划（继续见 3.3） |
| bugType | BugReportTypeEnum | 缺陷类型 |
| suggestion | String | 技术建议 |
| attachmentPackage | CommonAttachmentPackageDTO | 附件包（SDK） |
| remark | String | 备注 |
| faultName | String | 故障信息名字 |
| task | TaskForBugIto | 关联工单（继续见 3.4） |
| submitAccount | BaseAccountDTO | 提交人（SDK） |
| approveByAccount | BaseAccountDTO | 审核人（SDK） |
| bugProcess | BusinessProcessInfoDTO | 流程信息（继续见 3.5） |
| isAuditorCheck | Boolean | 是否做审核校验 |
| faultAuditorList | List<BaseAccountDTO> | 故障审核人列表（SDK） |
| faultList | List<FaultIto> | 下挂故障列表（继续见 3.6） |
| faultPosition | String | 故障部位 |
| findAreaName | String | 发现地点 |
| isBusinessProcess | Boolean | 是否有工作流 |
| wfInstanceId | String | 工作流实例ID |

## 

### 2.1 接口说明

- **URL**: `/imom-business-equipment/w/bugReportWorkFlow/countStateNum`
- **方法**: POST
- **功能描述**: 统计工作流各状态数量。
- **Controller 方法**: `BugReportWorkFlowController.countStateNum`
- **返回类型**: `RestDTO<WorkFlowStatusCountDto>`

### 2.2 入参（原样保留）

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
                "property": "processTodo",
                "value": [
                    "0"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": {}
}
```

> 入参结构同 `WebRequest`，字段语义与上文 1.3 一致。

### 2.3 出参（原样保留）

```json
{
    "status": "success",
    "data": {
        "waitForMeNum": 0,
        "makeACopyForMeNum": 0,
        "inewlyCreatedNum": 2,
        "ihaveDealtWithNum": 2
    }
}
```

### 2.4 出参字段详解：WorkFlowStatusCountDto

顶层：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| status | String | 响应状态 |
| data | WorkFlowStatusCountDto | 工作流状态统计对象 |

`data` 字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| waitForMeNum | Long | 待我处理数量 |
| makeACopyForMeNum | Long | 抄送给我数量 |
| inewlyCreatedNum | Long | 我新建的数量 |
| ihaveDealtWithNum | Long | 我已处理的数量 |

---

## 3. 出参类字段继续解析（跨接口）

### 3.1 继承关系

| 类型 | 类名 | 继承/实现 |
|------|------|----------|
| DTO | BugReportDTO | 继承 `BaseApproveDTO` |
| DTO | WorkFlowStatusCountDto | 普通 DTO |
| Bean | BugReport | 继承 `BaseApproveModel`，表 `eqt_bug_report` |
| 嵌套DTO | EquipmentIto / InspectPlanIto / TaskForBugIto / FaultIto / BusinessProcessInfoDTO | 见下 |

### 3.2 EquipmentIto（BugReportDTO.equipment）

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | String | 设备ID |
| uuid | String | UUID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| equipmentModel | EquipmentModelIto | 设备型号 |
| spec | String | 规格 |
| hasEqtItem | Boolean | 是否下挂保养项目 |
| areaId | Long | 区域ID |
| levelCode | String | 层级编码 |
| ZiChanType | ZiChanTypeEnum | 资产类别 |

### 3.3 InspectPlanIto（BugReportDTO.inspectPlan）

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | String | 主键 |
| uuid | String | UUID |
| code | String | 检修计划编码 |
| inspectPlanExplain | String | 检修计划说明 |

### 3.4 TaskForBugIto（BugReportDTO.task）

`TaskForBugIto` 继承 `TaskIto`。

继承字段（TaskIto）：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | String | 工单ID |
| uuid | String | UUID |
| code | String | 工单编码 |
| maintDesc | String | 工单说明 |
| maintTaskEndDate | Date | 实际结束时间 |
| actualExecutorAccount | BaseAccountDTO | 实际执行人 |
| taskType | TaskTypeEnum | 工单类型 |

本类字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| status | TaskStatusEnum | 工单状态 |
| scheduleStartDate | Date | 计划开始 |
| scheduleEndDate | Date | 计划结束 |
| maintTaskStartDate | Date | 实际开始 |
| checkerName | String | 验收人名字 |
| taskCheckList | List<TaskCheckDTO> | 验收列表 |

### 3.5 BusinessProcessInfoDTO（BugReportDTO.bugProcess）

继承 `BaseBizDTO`，核心字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id/uuid/businessType/businessId | 基础流程标识字段 | 流程业务信息 |
| isLatestProcess | Boolean | 是否最新流程 |
| businessOperate | BusinessOperateEnum | 操作类型 |
| businessStatus | String | 业务状态 |
| actualHandleAccount | BaseAccountDTO | 实际处理人 |
| actualHandleDate | Date | 处理时间 |
| suggestion | String | 处理意见 |
| remark | String | 备注 |
| nextHandlerList | List<BusinessProcessInfoNextHandlerDTO> | 下一步处理人列表 |
| nextHandlerString | String | 下一步处理人字符串 |

### 3.6 FaultIto（BugReportDTO.faultList 元素）

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | String | 主键 |
| uuid | String | UUID |
| code | String | 故障编码 |
| name | String | 故障名称 |

---

## 4. Bean 详细解析：BugReport（`eqt_bug_report`）

继承 `BaseApproveModel`，关键字段如下：

| 字段名 | 类型 | 数据库列 | 描述 |
|--------|------|----------|------|
| uuid | String | uuid | UUID |
| code | String | code | 缺陷登记编码 |
| status | BugReportStatusEnum | status | 状态 |
| equipment | Equipment | equipment_id | 关联设备 |
| major | MajorEnum | major | 专业 |
| expectDate | Date | expect_date | 期望处理时间 |
| findDate | Date | find_date | 发现时间 |
| finderAccount | BaseAccount | finder_account_id | 发现人 |
| submitAccount | BaseAccount | submit_account_id | 提交人 |
| isStop | Boolean | is_stop | 是否停机 |
| description | String | description | 缺陷症状 |
| bugSource | BugReportSourceEnum | bug_source | 缺陷来源 |
| bugSourceCode | String | bug_source_code | 来源单号 |
| processMode | ProcessModeEnum | process_mode | 处理方式 |
| bugRepairType | BugRepairTypeEnum | bug_repair_type | 维修类型 |
| leadingAccount | BaseAccount | leading_account_id | 维修负责人 |
| inspectPlan | InspectPlan | inspect_plan_id | 检修计划 |
| bugType | BugReportTypeEnum | bug_type | 缺陷类型 |
| suggestion | String | suggestion | 技术建议 |
| attachmentPackage | CommonAttachmentPackage | attachments_id | 附件包 |
| reportFaultList | List<BugReportFault> | - | 下挂故障列表 |
| faultPosition | String | fault_position | 故障部位 |
| findAreaName | String | find_area_name | 发现地点 |

---



## 3. 获取维修任务分页列表

- 接口名称：获取维修任务分页列表
- Controller：`TaskController`
- 方法名：`getRepairTasks`
- 请求路径：`/imom-business-equipment/w/tasks/getRepairTasks`
- 请求方式：`POST`
- Content-Type：`application/json`
- 出参泛型：`RestPageDTO<AppRepairTask>`

---

## 2. 请求参数（保留原始格式）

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
            }
        ]
    },
    "addition": null
}





发起：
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
                    "1"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            },
            {
                "property": "status",
                "value": [
                    "XINJIAN",
                    "DAIZHIXING",
                    "YIZHIXING"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": null
}


待办：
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
                    "XINJIAN",
                    "DAIZHIXING",
                    "YIZHIXING"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": null
}

已办：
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
                    "2"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            },
            {
                "property": "status",
                "value": [
                    "XINJIAN",
                    "DAIZHIXING",
                    "YIZHIXING"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": null
}

抄送：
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
                    "3"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            },
            {
                "property": "status",
                "value": [
                    "XINJIAN",
                    "DAIZHIXING",
                    "YIZHIXING"
                ],
                "operator": "IN",
                "connect": "SINGLE"
            }
        ]
    },
    "addition": null
}
```

---

## 3. 响应参数（格式保留）

```json
{
  "success": true,
  "code": "200",
  "message": "success",
  "data": {
    "content": [
      {
        "id": "123",
        "code": "WX202604210001",
        "status": "XINJIAN",
        "scheduleStartDate": "2026-04-21T08:00:00.000+08:00",
        "maintTaskEndDate": null,
        "createdDate": "2026-04-21T07:50:00.000+08:00",
        "maintDesc": "维修任务说明",
        "equipment": {
          "id": "1001",
          "code": "EQT-001",
          "name": "循环泵"
        },
        "bugReport": {
          "id": "2001",
          "description": "设备异响",
          "status": "XINJIAN"
        },
        "checkConclusion": null
      }
    ],
    "totalElements": 1,
    "totalPages": 1,
    "size": 15,
    "number": 0,
    "first": true,
    "last": true
  }
}
```

---

## 4. 处理逻辑说明

1. `TaskController.getRepairTasks` 先调用 `WorkflowQueryUtil.workflowQueryConditition(webRequest)` 生成工作流过滤条件，并追加到 `webRequest.condition.children`。
2. 通过 `taskService.getPredicateFromConditon(webRequest.getCondition())` 将条件树转换为 QueryDSL `Predicate`。
3. 从当前登录用户获取 `BaseAccount`。
4. 如果 `addition.status` 存在，则转为 `TaskStatusEnum` 并参与状态专项过滤。
5. 查询 `taskService.getRepairTasks(predicate, page, currentAccount, statusEnum)`。
6. 将 `Task` Bean 列表转换为 `AppRepairTask` 列表并封装到 `RestPageDTO.success(...)` 返回。

---

## 5. 入参实体与字段详细解析（DTO/Bean）

## 5.1 WebRequest（请求体）

- 包路径：`com.dhc.leapower.base.model.jpa.querydsl.helper.WebRequest`
- 类型归属：框架请求 DTO
- 继承关系：本仓库未包含其源码（外部依赖）；按序列化结构解析如下

| 字段        | 类型                          | 必填 | 说明                            |
| ----------- | ----------------------------- | ---- | ------------------------------- |
| `condition` | `Condition`                   | 是   | 查询条件树，支持嵌套            |
| `page`      | `PageRequestLike`             | 是   | 分页与排序配置                  |
| `addition`  | `Object`/`Map<String,Object>` | 否   | 附加参数，本接口可包含 `status` |

## 5.2 Condition（查询条件节点 Bean）

- 包路径：`com.dhc.leapower.base.model.jpa.querydsl.helper.Condition`
- 继承关系：本仓库未包含其源码（外部依赖）；字段依据请求结构与工具类调用解析

| 字段       | 类型                         | 必填               | 说明                                               |
| ---------- | ---------------------------- | ------------------ | -------------------------------------------------- |
| `property` | `String`                     | 否（组合节点可空） | 条件字段名，如 `orgId`、`taskType`、`status`       |
| `value`    | `Object`（常见为 `List<?>`） | 否（与操作符相关） | 条件值                                             |
| `type`     | `ColumnType`                 | 否                 | 字段类型（工具类可设置，如 STRING/LONG/ENUM/DATE） |
| `operator` | `Ops`                        | 否（组合节点可空） | 运算符，如 `EQ`、`NE`、`IN`                        |
| `connect`  | `Connector`                  | 是                 | 连接方式：`AND`、`OR`、`SINGLE`                    |
| `children` | `List<Condition>`            | 否                 | 子条件列表；组合节点使用                           |

## 5.3 PageRequestLike（分页对象）

- 继承关系：本仓库未包含该外部分页请求体源码；按实际 JSON 结构解析

| 字段     | 类型              | 必填 | 说明              |
| -------- | ----------------- | ---- | ----------------- |
| `page`   | `Integer`         | 是   | 页码，从 `0` 开始 |
| `size`   | `Integer`         | 是   | 每页条数          |
| `orders` | `List<OrderItem>` | 否   | 排序列表          |

## 5.4 OrderItem（排序项）

| 字段        | 类型     | 必填 | 说明                   |
| ----------- | -------- | ---- | ---------------------- |
| `property`  | `String` | 是   | 排序字段，如 `code`    |
| `direction` | `String` | 是   | 排序方向：`ASC`/`DESC` |

## 5.5 addition（附加参数）

| 字段     | 类型             | 必填 | 说明                       |
| -------- | ---------------- | ---- | -------------------------- |
| `status` | `TaskStatusEnum` | 否   | 若传入则触发按状态分支过滤 |

---

## 6. 出参实体与字段详细解析（DTO/Bean）

## 6.1 RestPageDTO<T>

- 包路径：`com.dhc.leapower.base.web.dto.result.RestPageDTO`
- 继承关系：本仓库未包含其源码（外部依赖）；按项目响应约定解析

| 字段      | 类型      | 说明         |
| --------- | --------- | ------------ |
| `success` | `Boolean` | 请求是否成功 |
| `code`    | `String`  | 响应码       |
| `message` | `String`  | 响应消息     |
| `data`    | `Page<T>` | 分页数据体   |

## 6.2 Page<T>（data 节点）

| 字段            | 类型      | 说明                  |
| --------------- | --------- | --------------------- |
| `content`       | `List<T>` | 当前页记录            |
| `totalElements` | `Long`    | 总记录数              |
| `totalPages`    | `Integer` | 总页数                |
| `size`          | `Integer` | 每页条数              |
| `number`        | `Integer` | 当前页码（从 0 开始） |
| `first`         | `Boolean` | 是否首页              |
| `last`          | `Boolean` | 是否尾页              |

## 6.3 AppRepairTask（核心出参 DTO）

- 包路径：`com.kisen.imom.business.equipment.dto.app.AppRepairTask`
- 继承关系：无父类；`implements Serializable`

| 字段                | 类型                    | 说明                             |
| ------------------- | ----------------------- | -------------------------------- |
| `id`                | `String`                | 主键ID（由 `Task.id` 转字符串）  |
| `code`              | `String`                | 工单编码，长度<=30               |
| `status`            | `TaskStatusEnum`        | 工单状态                         |
| `scheduleStartDate` | `Date`                  | 计划开始时间                     |
| `maintTaskEndDate`  | `Date`                  | 实际结束时间                     |
| `createdDate`       | `Date`                  | 单据创建时间                     |
| `maintDesc`         | `String`                | 维修任务说明，长度<=512          |
| `equipment`         | `AppEquipment`          | 设备信息（对象类型，见 6.4）     |
| `bugReport`         | `AppBugReportForRepair` | 缺陷登记信息（对象类型，见 6.5） |
| `checkConclusion`   | `CheckConclusionEnum`   | 验收结论                         |

## 6.4 AppEquipment（嵌套 DTO）

- 包路径：`com.kisen.imom.business.equipment.dto.app.AppEquipment`
- 继承关系：无父类；`implements Serializable`

| 字段   | 类型     | 说明               |
| ------ | -------- | ------------------ |
| `id`   | `String` | 设备主键ID         |
| `code` | `String` | 设备编号，长度<=30 |
| `name` | `String` | 设备名称，长度<=50 |

## 6.5 AppBugReportForRepair（嵌套 DTO）

- 包路径：`com.kisen.imom.business.equipment.dto.app.AppBugReportForRepair`
- 继承关系：无父类；`implements Serializable`

| 字段          | 类型                  | 说明                 |
| ------------- | --------------------- | -------------------- |
| `id`          | `String`              | 缺陷主键ID           |
| `description` | `String`              | 缺陷症状，长度<=1024 |
| `status`      | `BugReportStatusEnum` | 缺陷状态             |

---

## 7. 业务 Bean 详细解析（与本接口直接相关）

## 7.1 Task（业务主 Bean）

- 包路径：`com.kisen.imom.business.equipment.model.task.Task`
- 继承关系：`extends WorkflowModel`
- 实现接口：`ISubsidiary<InspectPlan>`, `Serializable`
- 表名：`eqt_task`

> 说明：以下为 Task 实体中定义字段（含关联字段与业务字段）。本接口最终返回 `AppRepairTask`，其数据由该 Bean 转换而来。

| 字段                         | 类型                          | 说明                              |
| ---------------------------- | ----------------------------- | --------------------------------- |
| `uuid`                       | `String`                      | UUID                              |
| `sortOrder`                  | `Integer`                     | 显示顺序                          |
| `code`                       | `String`                      | 工单编码                          |
| `maintTaskMode`              | `ModeEnum`                    | 任务模式                          |
| `major`                      | `MajorEnum`                   | 专业                              |
| `taskType`                   | `TaskTypeEnum`                | 工单类型                          |
| `taskSource`                 | `TaskSourceEnum`              | 任务来源                          |
| `maintPlan`                  | `MaintPlan`                   | 保养计划                          |
| `inspectPlan`                | `InspectPlan`                 | 检修计划                          |
| `bugReport`                  | `BugReport`                   | 缺陷登记                          |
| `finderAccount`              | `BaseAccount`                 | 发现人                            |
| `equipment`                  | `Equipment`                   | 设备                              |
| `maintDesc`                  | `String`                      | 任务说明                          |
| `completeDesc`               | `String`                      | 完工说明                          |
| `status`                     | `TaskStatusEnum`              | 工单状态                          |
| `maintenanceCost`            | `BigDecimal`                  | 备件费用                          |
| `materialCost`               | `BigDecimal`                  | 材料费用                          |
| `artificialCost`             | `BigDecimal`                  | 人工费用                          |
| `scheduleStartDate`          | `Date`                        | 计划开始时间                      |
| `scheduleEndDate`            | `Date`                        | 计划结束时间                      |
| `maintTaskStartDate`         | `Date`                        | 实际开始时间                      |
| `maintTaskEndDate`           | `Date`                        | 实际结束时间                      |
| `leaderAccount`              | `BaseAccount`                 | 负责人                            |
| `team`                       | `BaseTeam`                    | 班组                              |
| `entrustType`                | `EntrustTypeEnum`             | 委托单位类型                      |
| `department`                 | `BaseDepartment`              | 部门                              |
| `supplier`                   | `BaseSupplier`                | 供应商                            |
| `actualExecutorAccount`      | `BaseAccount`                 | 实际执行人                        |
| `needStop`                   | `Boolean`                     | 是否停机                          |
| `stopHour`                   | `BigDecimal`                  | 停机时长                          |
| `attachmentPackage`          | `CommonAttachmentPackage`     | 附件包                            |
| `checkConclusion`            | `CheckConclusionEnum`         | 验收结论                          |
| `maintSendMessage`           | `Boolean`                     | 保养消息发送标记（Transient）     |
| `bugSendMessage`             | `Boolean`                     | 缺陷消息发送标记（Transient）     |
| `inspectSendMessage`         | `Boolean`                     | 检修消息发送标记（Transient）     |
| `inspectCompleteSendMessage` | `Boolean`                     | 检修完工消息发送标记（Transient） |
| `isSubmission`               | `Boolean`                     | 派工标识（Transient）             |
| `taskItemList`               | `List<TaskItem>`              | 任务项列表                        |
| `taskEmployeeList`           | `List<TaskEmployee>`          | 执行人列表                        |
| `taskCheckList`              | `List<TaskCheck>`             | 验收列表                          |
| `riskList`                   | `List<TaskRiskManagement>`    | 风险控制列表                      |
| `manHourList`                | `List<TaskManHourReport>`     | 工时汇报列表                      |
| `workflowExtendList`         | `List<WorkflowTaskExtend>`    | 工作流扩展列表                    |
| `workflowExtendHisList`      | `List<WorkflowTaskExtendHis>` | 工作流历史扩展列表                |
| `headOfSecurityAccount`      | `BaseAccount`                 | 安全负责人                        |
| `cooperateWithStaff`         | `String`                      | 配合人员                          |
| `delayDate`                  | `Date`                        | 延期操作时间                      |
| `delayBy`                    | `String`                      | 延期操作人                        |
| `delayDescription`           | `String`                      | 延期说明                          |
| `maintDataSource`            | `MaintDataSourceEnum`         | 数据来源                          |
| `sourceCompany`              | `String`                      | 来源厂家                          |
| `maintainPlanDescription`    | `String`                      | 保养延期说明                      |

## 7.2 WorkflowModel（Task父类，外部基类）

- 包路径：`com.dhc.leapower.base.model.jpa.model.WorkflowModel`
- 继承关系：外部依赖，源码不在本仓库
- 通常承载：`id`、`orgId`、`createdDate`、`createdBy`、`lastModifiedDate`、`lastModifiedBy`、`instanceId` 等基础与流程字段

---

## 8. 枚举字段全量解析（本接口用到）

## 8.1 TaskStatusEnum（工单状态）

| 枚举值         | 含义   |
| -------------- | ------ |
| `XINJIAN`      | 新建   |
| `DAIZHIXING`   | 待执行 |
| `YIZHIXING`    | 已执行 |
| `WEISHENGXIAO` | 未生效 |
| `YIYANSHOU`    | 已验收 |
| `YISHENPI`     | 已审批 |

## 8.2 CheckConclusionEnum（验收结论）

| 枚举值        | 含义   |
| ------------- | ------ |
| `QUALIFIED`   | 合格   |
| `UNQUALIFIED` | 不合格 |

## 8.3 BugReportStatusEnum（缺陷状态）

| 枚举值      | 含义                             |
| ----------- | -------------------------------- |
| `XINJIAN`   | 新建                             |
| `DAISHENHE` | 待审核                           |
| `YISHENHE`  | 已审核（业务注释中调整为处理中） |
| `TUIHUI`    | 退回                             |
| `YICHULI`   | 已处理                           |
| `YIYANSHOU` | 已验收                           |

## 8.4 Connector（Condition.connect）

| 枚举值   | 含义       |
| -------- | ---------- |
| `SINGLE` | 单节点条件 |
| `AND`    | 与关系组合 |
| `OR`     | 或关系组合 |

## 8.5 Ops（Condition.operator 常用）

| 枚举值 | 含义     |
| ------ | -------- |
| `EQ`   | 等于     |
| `NE`   | 不等于   |
| `IN`   | 在集合中 |
| `GT`   | 大于     |
| `GOE`  | 大于等于 |
| `LT`   | 小于     |
| `LOE`  | 小于等于 |
| `LIKE` | 模糊匹配 |

---

## 9. 本次给定请求的语义解读

| 条件                          | 解释             |
| ----------------------------- | ---------------- |
| `orgId EQ 604034056782368769` | 仅查该组织数据   |
| `isDelete EQ false`           | 仅查未删除记录   |
| `taskType EQ WEIXIU`          | 仅查维修工单     |
| `status NE WEISHENGXIAO`      | 排除未生效工单   |
| `processTodo IN ["0"]`        | 待办相关流程过滤 |
| `status IN ["XINJIAN"]`       | 仅保留新建状态   |
| `orders: code DESC`           | 按工单编码倒序   |
| `page=0,size=15`              | 第1页，每页15条  |

---

## 10. 代码映射关系（字段来源）

- `AppRepairTask.id` <- `Task.id.toString()`
- `AppRepairTask.code` <- `Task.code`
- `AppRepairTask.status` <- `Task.status`
- `AppRepairTask.scheduleStartDate` <- `Task.scheduleStartDate`
- `AppRepairTask.maintTaskEndDate` <- `Task.maintTaskEndDate`
- `AppRepairTask.createdDate` <- `Task.createdDate`（来自 `WorkflowModel` 基类）
- `AppRepairTask.maintDesc` <- `Task.maintDesc`
- `AppRepairTask.checkConclusion` <- `Task.checkConclusion`
- `AppRepairTask.equipment` <- `new AppEquipment(Task.equipment)`
- `AppRepairTask.bugReport` <- `new AppBugReportForRepair(Task.bugReport)`

---

## 11. 注意事项

1. `addition` 可为 `null`，若传 `status` 必须是 `TaskStatusEnum` 有效值，否则 `valueOf` 会抛异常。
2. 接口内部会追加工作流条件，因此实际查询条件不止客户端传入部分。
3. 当前用户身份会参与权限过滤（负责人、执行人、发现人、创建人等）。
4. `AppRepairTask` 中 `equipment` 和 `bugReport` 为可空字段，源对象为空时不会赋值。





## 5. 总结

- 本文档已按要求解析两个接口，并保留你提供的原始入参/出参格式：
  1. `POST /imom-business-equipment/w/bugReports`
  2. `POST /imom-business-equipment/w/bugReportWorkFlow/countStateNum`
- 对 `BugReportDTO`、`WorkFlowStatusCountDto` 做了详细字段解析，并对出参中的类字段继续向下解析。
- 对应 Bean `BugReport` 的主要数据库字段映射已给出，满足“Bean + DTO 逐字段解析”的要求。

