# 设备任务 API 文档

## 1. 接口列表

### 1.1 TaskController 类

| 接口URL | 方法 | 功能描述 |
| :--- | :--- | :--- |
| `/imom-business-equipment/w/tasks` | POST | 获取工单分页数据 |
| `/imom-business-equipment/w/tasks/{id}/get` | GET | 根据ID获取工单详细信息 |
| `/imom-business-equipment/w/tasks/create` | POST | 新建工单 |
| `/imom-business-equipment/w/tasks/batchComplete` | POST | 批量完工 |
| `/imom-business-equipment/w/tasks/batchDispatch` | POST | 批量派工 |
| `/imom-business-equipment/w/tasks/batchDelay` | POST | 批量延期 |
| `/imom-business-equipment/w/tasks/getMaintReminderAndHistory` | POST | 获取保养分析保养提醒和保养记录 |
| `/imom-business-equipment/w/tasks/getMaintMaterialConsume` | POST | 获取保养分析保养物料消耗统计 |
| `/imom-business-equipment/w/tasks/getTaskSourceStatistics` | POST | 获取工单分析工单来源分布 |
| `/imom-business-equipment/w/tasks/getTaskStatusStatistics` | POST | 获取工单分析工单状态分布 |
| `/imom-business-equipment/w/tasks/quickMaintenance` | POST | 快速保养 |
| `/imom-business-equipment/w/tasks/getRepairTasks` | POST | 设备维修 得到当前帐户相关的维护任务列表 |

### 1.2 TaskWorkFlowController 类

| 接口URL | 方法 | 功能描述 |
| :--- | :--- | :--- |
| `/imom-business-equipment/w/tasksWorkFlow/countStateNum` | POST | 统计工作流的每个状态的数量 |
| `/imom-business-equipment/w/tasksWorkFlow/getRepairTasks` | POST | 设备维修 得到当前帐户相关的维护任务列表（注：实际在TaskController中实现） |
| `/imom-business-equipment/w/tasksWorkFlow/{id}/update` | - | 更新工作流状态（注：未找到对应实现） |

## 2. 详细接口说明

### 2.1 TaskController 接口

#### 2.1.1 获取工单分页数据
- **URL**: `/imom-business-equipment/w/tasks`
- **方法**: POST
- **功能描述**: 获取工单的分页数据，支持高级查询
- **请求参数**:
  - `webRequest`: WebRequest对象，包含查询条件和分页信息
    - `condition`: 查询条件
    - `page`: 分页信息
    - `addition`: 附加参数，可包含 `materialCodeList`（材料编码列表）和 `forListView`（是否为列表视图）
- **返回参数**:
  - `RestPageDTO<TaskDTO>`: 分页数据对象

#### 2.1.2 根据ID获取工单详细信息
- **URL**: `/imom-business-equipment/w/tasks/{id}/get`
- **方法**: GET
- **功能描述**: 根据工单ID获取详细信息
- **请求参数**:
  - `id`: 工单ID，路径参数
- **返回参数**:
  - `RestDTO<TaskDTO>`: 工单详细信息

#### 2.1.3 新建工单
- **URL**: `/imom-business-equipment/w/tasks/create`
- **方法**: POST
- **功能描述**: 新建工单，区分保养任务和维修任务
- **请求参数**:
  - `taskDTO`: TaskDTO对象，包含工单的详细信息
- **返回参数**:
  - `RestDTO<TaskDTO>`: 新建的工单信息

#### 2.1.4 批量完工
- **URL**: `/imom-business-equipment/w/tasks/batchComplete`
- **方法**: POST
- **功能描述**: 批量完成多个工单
- **请求参数**:
  - `TaskBatchCompleteDto`: 批量完工参数
    - `ids`: 批量完工的工单ID列表
    - `completeDesc`: 完工说明
    - `maintTaskStartDate`: 实际开始时间
    - `maintTaskEndDate`: 实际结束时间
- **返回参数**:
  - `RestDTO<String>`: 操作结果，包含不符合完工条件的工单信息

#### 2.1.5 批量派工
- **URL**: `/imom-business-equipment/w/tasks/batchDispatch`
- **方法**: POST
- **功能描述**: 批量为多个工单分配维修人员
- **请求参数**:
  - `TaskBatchDispatchDto`: 批量派工参数
    - `ids`: 批量派工的工单ID列表
    - `accountList`: 维修人列表
    - `headOfSecurityAccount`: 安全负责人
    - `cooperateWithStaff`: 配合人
- **返回参数**:
  - `RestDTO<String>`: 操作结果，包含不符合派工条件的工单信息

#### 2.1.6 批量延期
- **URL**: `/imom-business-equipment/w/tasks/batchDelay`
- **方法**: POST
- **功能描述**: 批量延期多个工单
- **请求参数**:
  - `TaskBatchDelayVo`: 批量延期参数
    - `ids`: 延期任务ID列表
    - `delayDescription`: 延期说明
- **返回参数**:
  - `RestDTO<Void>`: 操作结果

#### 2.1.7 获取保养分析保养提醒和保养记录
- **URL**: `/imom-business-equipment/w/tasks/getMaintReminderAndHistory`

- **方法**: POST

- **功能描述**: 获取保养分析保养提醒和保养记录

- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    
    - `levelCode`: 层级编码（type为ORG时为null）
    
    - `type`: 类型，TreeNodeTypeEnum枚举
    
    - `startDate`: 开始时间戳
    
    - `endDate`: 结束时间戳
    
    - `gran`: 时间粒度，Time4枚举
    
      {
    
        "type": "ORG",
    
        "levelCode": "null",
    
        "hasChild": **true**,
    
        "startDate": 1774972800000,
    
        "endDate": 1777564799999,
    
        "gran": "MONTH",
    
        "orgId": "604034056782368769"
    
      }
  
- **返回参数**:
  - `RestDTO<Map>`: 包含保养提醒和保养记录的结果
  
    {
  
      "status": "success",
  
      "data": {
  
    ​    "history": {
  
    ​      "source": [
  
    ​        {
  
    ​          "date": "2026-04",
  
    ​          "即将到期": 0,
  
    ​          "已到期": 27,
  
    ​          "已完成": 3
  
    ​        }
  
    ​      ],
  
    ​      "dimensions": [
  
    ​        "date",
  
    ​        "即将到期",
  
    ​        "已到期",
  
    ​        "已完成"
  
    ​      ]
  
    ​    },
  
    ​    "remind": {
  
    ​      "soonExpiredNum": 0,
  
    ​      "expiredNum": 27,
  
    ​      "finishedNum": 3
  
    ​    }
  
      }
  
    }

#### 2.1.8 获取保养分析保养物料消耗统计
- **URL**: `/imom-business-equipment/w/tasks/getMaintMaterialConsume`

- **方法**: POST

- **功能描述**: 获取保养分析保养物料消耗统计

- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    
    - `levelCode`: 层级编码（type为ORG时为null）
    
    - `type`: 类型，TreeNodeTypeEnum枚举
    
    - `startDate`: 开始时间戳
    
    - `endDate`: 结束时间戳
    
      {
    
        "type": "ORG",
    
        "levelCode": "null",
    
        "startDate": 1774972800000,
    
        "endDate": 1777564799999,
    
        "orgId": "604034056782368769"
    
      }
  
- **返回参数**:
  - `RestDTO<Map>`: 包含物料消耗统计的结果
  
    {
  
      "status": "success",
  
      "data": {
  
    ​    "consume": {
  
    ​      "source": [
  
    ​        {
  
    ​          "mat": "极压高温润滑脂^17kg/桶^7019-2#^长城",
  
    ​          "code": "170102020088",
  
    ​          "实际用量": 0.0,
  
    ​          "标准用量": 0.0
  
    ​        }
  
    ​      ],
  
    ​      "dimensions": [
  
    ​        "mat",
  
    ​        "标准用量",
  
    ​        "实际用量"
  
    ​      ]
  
    ​    }
  
      }
  
    }

#### 2.1.9 获取工单分析工单来源分布
- **URL**: `/imom-business-equipment/w/tasks/getTaskSourceStatistics`
- **方法**: POST
- **功能描述**: 获取工单分析工单来源分布
- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    - `levelCode`: 层级编码（type为ORG时为null）
    - `type`: 类型，TreeNodeTypeEnum枚举
    - `startDate`: 开始时间戳
    - `endDate`: 结束时间戳
- **返回参数**:
  - `RestDTO<Map>`: 包含工单来源分布的结果

#### 2.1.10 获取工单分析工单状态分布
- **URL**: `/imom-business-equipment/w/tasks/getTaskStatusStatistics`
- **方法**: POST
- **功能描述**: 获取工单分析工单状态分布
- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    - `levelCode`: 层级编码（type为ORG时为null）
    - `type`: 类型，TreeNodeTypeEnum枚举
    - `startDate`: 开始时间戳
    - `endDate`: 结束时间戳
- **返回参数**:
  - `RestDTO<Map>`: 包含工单状态分布的结果

#### 2.1.11 快速保养
- **URL**: `/imom-business-equipment/w/tasks/quickMaintenance`
- **方法**: POST
- **功能描述**: 快速创建保养任务
- **请求参数**:
  - `taskDTO`: TaskDTO对象，包含保养任务的基本信息
  - `currentUserBean`: 当前用户信息（自动注入）
- **返回参数**:
  - `RestListDTO<TaskDTO>`: 创建的保养任务列表

#### 2.1.12 设备维修 得到当前帐户相关的维护任务列表
- **URL**: `/imom-business-equipment/w/tasks/getRepairTasks`
- **方法**: POST
- **功能描述**: 获取当前用户相关的维修任务列表
- **请求参数**:
  - `webRequest`: WebRequest对象，包含查询条件和分页信息
    - `condition`: 查询条件
    - `page`: 分页信息
    - `addition`: 附加参数，可包含 `status`（任务状态）
- **返回参数**:
  - `RestPageDTO<AppRepairTask>`: 维修任务分页数据

### 2.2 TaskWorkFlowController 接口

#### 2.2.1 统计工作流的每个状态的数量
- **URL**: `/imom-business-equipment/w/tasksWorkFlow/countStateNum`
- **方法**: POST
- **功能描述**: 统计工作流的每个状态的数量
- **请求参数**:
  - `webRequest`: WebRequest对象，包含查询条件
- **返回参数**:
  - `RestDTO<WorkFlowStatusCountDto>`: 工作流状态数量统计

## 3. 实体类详细解析

### 3.1 TaskDTO

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `uuid` | String | UUID | 2 |
| `sortOrder` | Integer | 显示顺序，工单为维修任务 | 3 |
| `code` | String | 工单编码 | 4 |
| `maintTaskMode` | ModeEnum | 任务模式 引用数据字典 | 5 |
| `major` | MajorEnum | 专业 引用数据字典 | 6 |
| `taskType` | TaskTypeEnum | 工单类型 引用数据字典 | 7 |
| `taskSource` | TaskSourceEnum | 任务来源 引用数据字典 | 8 |
| `maintPlan` | MaintPlanIto | 保养计划ID 关联保养计划表 | 9 |
| `inspectPlan` | InspectPlanIto | 检修计划ID 关联检修计划表 | 10 |
| `bugReport` | BugReportIto | 缺陷登记ID 关联缺陷登记表 | 11 |
| `equipment` | EquipmentIto | 设备ID 关联设备表 | 12 |
| `maintDesc` | String | 保养任务说明/维修任务说明 | 13 |
| `completeDesc` | String | 完工说明 维修任务完工说明 | 14 |
| `status` | TaskStatusEnum | 工单状态 引用数据字典 | 15 |
| `scheduleStartDate` | Date | 计划开始 保养为任务计划日期，维修为计划开始时间 | 16 |
| `scheduleEndDate` | Date | 计划结束 维修：计划结束时间 | 17 |
| `maintTaskStartDate` | Date | 实际开始 实际开始时间 | 18 |
| `maintTaskEndDate` | Date | 实际结束 实际结束时间 | 19 |
| `leaderAccount` | BaseAccountDTO | 负责人ID 关联帐户表 | 20 |
| `team` | BaseTeamDTO | 班组ID 关联班组表，类型为保养的工单 | 21 |
| `entrustType` | EntrustTypeEnum | 委托单位类型 引用数据字典，类型为维修的工单 | 22 |
| `department` | BaseDepartmentDTO | 部门ID 关联部门表类型为维修的工单 | 23 |
| `supplier` | BaseSupplierDTO | 供应商ID 关联供应商表类型为维修的工单 | 24 |
| `actualExecutorAccount` | BaseAccountDTO | 实际执行人ID 关联帐户表，类型为保养的工单 | 25 |
| `needStop` | Boolean | 是否停机 | 26 |
| `stopHour` | BigDecimal | 停机时长 | 27 |
| `attachmentPackage` | CommonAttachmentPackageDTO | 维修任务附件 维修任务上传附件，附件包ID | 28 |
| `checkConclusion` | CheckConclusionEnum | 验收结论 引用数据字典，类型为维修的工单 | 29 |
| `instanceId` | String | 工作流 对应流程实例ID,关联流程表 | 30 |
| `remark` | String | 备注信息 数据备注说明字段 | 32 |
| `taskItemList` | List<TaskItemDTO> | 保养任务下挂项目信息 | 33 |
| `accountNames` | String | 计划执行人名字 | 34 |
| `accountList` | List<BaseAccountDTO> | 保养任务下挂计划执行人帐户列表 | 35 |
| `checkerName` | String | 验收人名字 | 36 |
| `taskCheckList` | List<TaskCheckDTO> | 维修任务下挂验收人列表 | 37 |
| `riskList` | List<TaskRiskManagementDTO> | 维修任务下挂风险分析控制措施列表 | 38 |
| `manHourList` | List<TaskManHourReportDTO> | 维修任务下挂工单工时汇报列表 | 39 |
| `maintenanceCost` | BigDecimal | 备件费用 | 40 |
| `materialCost` | BigDecimal | 材料费用 | 41 |
| `artificialCost` | BigDecimal | 人工费用 | 42 |
| `finderAccount` | BaseAccountDTO | 发现人 关联帐户表 | 43 |
| `acceptanceAttachmentPackage` | CommonAttachmentPackageDTO | 验收附件 维修任务上传附件，附件包ID | 44 |
| `wfInstanceId` | String | 工作流示例Id | 45 |
| `latestTaskCheck` | TaskCheckDTO | 最新验收人 | 46 |
| `baseAccountDTOList` | List<BaseAccountDTO> | 验收人员权限（隐患发现人，任务单创建人） | - |
| `headOfSecurityAccount` | BaseAccountDTO | 安全负责人 | 47 |
| `cooperateWithStaff` | String | 配合人员 | 48 |
| `delayDescription` | String | 延期说明 | 49 |
| `maintenanceTaskAlarmSeverityCode` | Integer | 保养任务告警级别code，0无报警，1黄色，2红色 | 50 |
| `maintenanceTaskAlarmSeverityMsg` | String | 保养任务告警级别描述 | 51 |
| `maintDataSource` | MaintDataSourceEnum | 数据来源 | 52 |
| `sourceCompany` | String | 来源厂家 | 53 |
| `taskCode` | String | 三方任务唯一标识 | 54 |
| `maintainPlanDescription` | String | 保养延期说明(2024-01-10增加字段) | 55 |

### 3.2 TaskBatchCompleteDto

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `ids` | List<Long> | 批量派工的Task的id列表 | 1 |
| `completeDesc` | String | 完工说明 | 2 |
| `maintTaskStartDate` | Date | 实际开始时间 | 3 |
| `maintTaskEndDate` | Date | 实际结束时间 | 4 |

### 3.3 TaskBatchDispatchDto

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `ids` | List<Long> | 批量派工的Task的id列表 | 1 |
| `accountList` | List<BaseAccountDTO> | 维修人列表 | 2 |
| `headOfSecurityAccount` | BaseAccountDTO | 安全负责人 | 3 |
| `cooperateWithStaff` | String | 配合人 | 4 |

### 3.4 TaskBatchDelayVo

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `ids` | Long[] | 延期任务id列表 | 1 |
| `delayDescription` | String | 延期说明 | 2 |

### 3.5 WorkFlowStatusCountDto

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `waitForMeNum` | Long | 待我处理 | 1 |
| `iNewlyCreatedNum` | Long | 我新建的 | 2 |
| `iHaveDealtWithNum` | Long | 我已处理的 | 3 |
| `makeACopyForMeNum` | Long | 抄送我的 | 4 |

## 4. 枚举类型详细解析

### 4.1 TaskTypeEnum (工单类型)
- `BAOYANG`: 保养
- `WEIXIU`: 维修
- `JIANCE`: 检测

### 4.2 TaskStatusEnum (工单状态)
- `XINJIAN`: 新建
- `YIPAIHAI`: 已派工
- `YIZHIXING`: 已执行
- `YIYANSHOU`: 已验收
- `WEISHENGXIAO`: 未生效

### 4.3 TaskSourceEnum (任务来源)
- `BAOYANGJIHUA`: 保养计划
- `JIANXIUJIHUA`: 检修计划
- `QUEXIANBAOGAO`: 缺陷报告
- `LINSHIRENWU`: 临时任务

### 4.4 ModeEnum (任务模式)
- `MANUAL`: 手动
- `AUTO`: 自动

### 4.5 EntrustTypeEnum (委托单位类型)
- `NEIBU`: 内部
- `WAIYUAN`: 外援

### 4.6 CheckConclusionEnum (验收结论)
- `HEGE`: 合格
- `BUHEGE`: 不合格

### 4.7 MaintDataSourceEnum (数据来源)
- `SHOUDONGBAOYANG`: 手动保养
- `ZIDONGJIAYOU`: 自动加油

## 5. 请求示例

### 5.1 批量完工请求示例
```json
{
  "ids": [1, 2, 3],
  "completeDesc": "任务已完成",
  "maintTaskStartDate": "2024-01-01T08:00:00",
  "maintTaskEndDate": "2024-01-01T17:00:00"
}
```

### 5.2 批量派工请求示例
```json
{
  "ids": [1, 2, 3],
  "accountList": [
    {
      "id": "1",
      "uuid": "user1-uuid"
    }
  ],
  "headOfSecurityAccount": {
    "id": "2",
    "uuid": "user2-uuid"
  },
  "cooperateWithStaff": "张三"
}
```

### 5.3 批量延期请求示例
```json
{
  "ids": [1, 2, 3],
  "delayDescription": "设备故障未修复，需要延期"
}
```

### 5.4 获取保养分析请求示例
```json
{
  "orgId": 2,
  "levelCode": "1001",
  "type": "ORG",
  "startDate": 1608018970000,
  "endDate": 1608018970000,
  "gran": "DAY"
}
```

## 6. 响应示例

### 6.1 工单详情响应示例
```json
{
  "code": "200",
  "message": "success",
  "data": {
    "id": 1,
    "uuid": "task-uuid",
    "code": "WO-2024-0001",
    "taskType": "WEIXIU",
    "status": "XINJIAN",
    "equipment": {
      "id": 1001,
      "name": "设备名称"
    },
    "maintDesc": "设备故障需要维修",
    "scheduleStartDate": "2024-01-01T08:00:00",
    "scheduleEndDate": "2024-01-01T17:00:00",
    "accountList": [
      {
        "id": "1",
        "name": "维修人员"
      }
    ]
  }
}
```

### 6.2 工作流状态统计响应示例
```json
{
  "code": "200",
  "message": "success",
  "data": {
    "waitForMeNum": 5,
    "iNewlyCreatedNum": 10,
    "iHaveDealtWithNum": 20,
    "makeACopyForMeNum": 2
  }
}
```