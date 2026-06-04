# 设备故障与缺陷 API 文档

## 1. 接口列表

### 1.1 FaultController 类

| 接口URL | 方法 | 功能描述 |
| :--- | :--- | :--- |
| `/imom-business-equipment/w/faults` | POST | 获取故障信息分页数据 |

### 1.2 BugReportController 类

| 接口URL | 方法 | 功能描述 |
| :--- | :--- | :--- |
| `/imom-business-equipment/w/bugReports/search` | POST | 获取缺陷登记分页数据 |
| `/imom-business-equipment/w/bugReports/create` | POST | 新建缺陷登记 |
| `/imom-business-equipment/w/bugReports/{id}/goBack` | PUT | 退回缺陷登记 |
| `/imom-business-equipment/w/bugReports/{id}/goWithdraw` | PUT | 撤回缺陷登记 |
| `/imom-business-equipment/w/bugReports/{id}/update` | PUT | 更新缺陷登记 |
| `/imom-business-equipment/w/bugReports/queryBugReportViewType/{id}` | POST | 根据设备id查看巡检详情显示类型 |
| `/imom-business-equipment/w/bugReports/getBugAnalysis` | POST | 获取缺陷分析报告 |
| `/imom-business-equipment/w/bugReports/getBugFaultAnalysis` | POST | 获取故障分析报告 |
| `/imom-business-equipment/w/bugReports/getBugFaultAnalysisDetail` | POST | 获取故障列表 |

## 2. 详细接口说明

### 2.1 FaultController 接口

#### 2.1.1 获取故障信息分页数据
- **URL**: `/imom-business-equipment/w/faults`
- **方法**: POST
- **功能描述**: 获取故障信息的分页数据，支持高级查询
- **请求参数**:
  - `webRequest`: WebRequest对象，包含查询条件和分页信息
    - `condition`: 查询条件
    - `page`: 分页信息
- **返回参数**:
  - `RestPageDTO<FaultDTO>`: 分页数据对象

### 2.2 BugReportController 接口

#### 2.2.1 获取缺陷登记分页数据
- **URL**: `/imom-business-equipment/w/bugReports/search`
- **方法**: POST
- **功能描述**: 获取缺陷登记的分页数据，支持高级查询
- **请求参数**:
  - `webRequest`: WebRequest对象，包含查询条件和分页信息
    - `condition`: 查询条件
    - `page`: 分页信息
    - `addition`: 附加参数，可包含 `waitAuditOverTimeFlag`（是否查询超期待审核）和 `inspectPlanAreaFilter`（按区域筛选）
- **返回参数**:
  - `RestPageDTO<BugReportDTO>`: 分页数据对象

#### 2.2.2 新建缺陷登记
- **URL**: `/imom-business-equipment/w/bugReports/create`
- **方法**: POST
- **功能描述**: 新建缺陷登记
- **请求参数**:
  - `bugReportDTO`: BugReportDTO对象，包含缺陷登记的详细信息
- **返回参数**:
  - `RestDTO<BugReportDTO>`: 新建的缺陷登记信息

#### 2.2.3 退回缺陷登记
- **URL**: `/imom-business-equipment/w/bugReports/{id}/goBack`
- **方法**: PUT
- **功能描述**: 退回缺陷登记
- **请求参数**:
  - `id`: 缺陷登记ID，路径参数
  - `bugReportDTO`: BugReportDTO对象，包含退回的相关信息
- **返回参数**:
  - `RestDTO<BugReportDTO>`: 更新后的缺陷登记信息

#### 2.2.4 撤回缺陷登记
- **URL**: `/imom-business-equipment/w/bugReports/{id}/goWithdraw`
- **方法**: PUT
- **功能描述**: 撤回缺陷登记
- **请求参数**:
  - `id`: 缺陷登记ID，路径参数
  - `bugReportDTO`: BugReportDTO对象，包含撤回的相关信息
- **返回参数**:
  - `RestDTO<BugReportDTO>`: 更新后的缺陷登记信息

#### 2.2.5 更新缺陷登记
- **URL**: `/imom-business-equipment/w/bugReports/{id}/update`
- **方法**: PUT
- **功能描述**: 更新缺陷登记
- **请求参数**:
  - `id`: 缺陷登记ID，路径参数
  - `bugReportDTO`: BugReportDTO对象，包含更新的详细信息
- **返回参数**:
  - `RestDTO<BugReportDTO>`: 更新后的缺陷登记信息

#### 2.2.6 根据设备id查看巡检详情显示类型
- **URL**: `/imom-business-equipment/w/bugReports/queryBugReportViewType/{id}`
- **方法**: POST
- **功能描述**: 根据设备ID查看巡检详情显示类型
- **请求参数**:
  - `id`: 设备ID，路径参数
- **返回参数**:
  - `RestDTO<BugReportViewTypeVo>`: 巡检详情显示类型

#### 2.2.7 获取缺陷分析报告
- **URL**: `/imom-business-equipment/w/bugReports/getBugAnalysis`
- **方法**: POST
- **功能描述**: 获取缺陷分析报告
- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    - `levelCode`: 层级编码（type为ORG时为null）
    - `type`: 类型，TreeNodeTypeEnum枚举
    - `startDate`: 开始时间戳
    - `endDate`: 结束时间戳
    - `gran`: 时间粒度，Time4枚举
- **返回参数**:
  - `RestDTO<Map>`: 包含缺陷分析报告的结果

#### 2.2.8 获取故障分析报告
- **URL**: `/imom-business-equipment/w/bugReports/getBugFaultAnalysis`
- **方法**: POST
- **功能描述**: 获取故障分析报告
- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    - `levelCode`: 层级编码（type为ORG时为null）
    - `type`: 类型，TreeNodeTypeEnum枚举
    - `startDate`: 开始时间戳
    - `endDate`: 结束时间戳
- **返回参数**:
  - `RestDTO<Map>`: 包含故障分析报告的结果

#### 2.2.9 获取故障列表
- **URL**: `/imom-business-equipment/w/bugReports/getBugFaultAnalysisDetail`
- **方法**: POST
- **功能描述**: 获取故障列表
- **请求参数**:
  - `reqMap`: Map<String, Object>，包含以下参数
    - `orgId`: 组织ID
    - `levelCode`: 层级编码（type为ORG时为null）
    - `type`: 类型，TreeNodeTypeEnum枚举
    - `startDate`: 开始时间戳
    - `endDate`: 结束时间戳
    - `faultName`: 故障名称（可选）
    - `pageNo`: 页码
    - `pageSize`: 每页大小
- **返回参数**:
  - `RestPageDTO<BugReportFaultDTO>`: 故障列表分页数据

## 3. 实体类详细解析

### 3.1 FaultDTO

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `uuid` | String | UUID | 2 |
| `code` | String | 故障编号 | 3 |
| `name` | String | 故障名称 | 4 |
| `faultCategory` | FaultCategoryIto | 故障类别 故障类别ID | 5 |
| `remark` | String | 备注信息 数据备注说明字段 | 13 |
| `faultEqtList` | List<FaultEqtDTO> | 故障信息下挂设备信息 | 14 |

### 3.2 BugReportDTO

| 字段名 | 类型 | 描述 | 位置 |
| :--- | :--- | :--- | :--- |
| `uuid` | String | UUID | 2 |
| `code` | String | 缺陷登记编码 | 3 |
| `status` | BugReportStatusEnum | 状态 引用数据字典 | 4 |
| `equipment` | EquipmentIto | 设备ID 关联设备表 | 5 |
| `major` | MajorEnum | 专业 引用数据字典 | 6 |
| `expectDate` | Date | 期望处理时间 | 7 |
| `findDate` | Date | 发现时间 | 8 |
| `finderAccount` | BaseAccountDTO | 发现人 关联帐户表 | 9 |
| `isStop` | boolean | 是否停机 | 11 |
| `description` | String | 缺陷症状 | 12 |
| `bugSource` | BugReportSourceEnum | 缺陷来源 引用数据字典 | 13 |
| `bugSourceCode` | String | 缺陷来源单号 | 14 |
| `processMode` | ProcessModeEnum | 处理方式 引用数据字典 | 15 |
| `bugRepairType` | BugRepairTypeEnum | 维修类型 引用数据字典 | 16 |
| `leadingAccount` | BaseAccountDTO | 维修负责人ID 关联帐户表 | 17 |
| `inspectPlan` | InspectPlanIto | 检修计划ID 关联检修计划表 | 18 |
| `bugType` | BugReportTypeEnum | 缺陷类型 引用数据字典 | 19 |
| `suggestion` | String | 技术建议 | 20 |
| `attachmentPackage` | CommonAttachmentPackageDTO | 缺陷登记附件 缺陷登记上传附件，附件包ID | 21 |
| `remark` | String | 备注信息 数据备注说明字段 | 24 |
| `faultName` | String | 故障信息名字 | 25 |
| `task` | TaskForBugIto | 工单ID 关联工单表 | 26 |
| `submitAccount` | BaseAccountDTO | 缺陷提交人 | 30 |
| `approveByAccount` | BaseAccountDTO | 审核人 | 31 |
| `bugProcess` | BusinessProcessInfoDTO | 流程信息 | 32 |
| `isAuditorCheck` | Boolean | 是否做审核校验 | 33 |
| `faultAuditorList` | List<BaseAccountDTO> | 缺陷登记故障审核人列表 | 34 |
| `faultList` | List<FaultIto> | 缺陷登记下挂故障信息列表 | 35 |
| `faultPosition` | String | 故障部位 | 36 |
| `findAreaName` | String | 发现地点 | 37 |
| `isBusinessProcess` | Boolean | 是否有工作流 | 38 |
| `wfInstanceId` | String | 工作流示例Id | 39 |

## 4. 枚举类型详细解析

### 4.1 BugReportStatusEnum (缺陷状态)
- `XINJIAN`: 新建
- `DAISHENHE`: 待审核
- `YISHENHE`: 已审核
- `YICHULI`: 已处理
- `YIJIESHU`: 已结束

### 4.2 BugReportSourceEnum (缺陷来源)
- `XUNJIAN`: 巡检
- `BAOJING`: 报警
- `QITA`: 其他

### 4.3 ProcessModeEnum (处理方式)
- `LIERUJIHUA`: 列入计划
- `LIZHI`: 搁置
- `QITA`: 其他

### 4.4 BugRepairTypeEnum (维修类型)
- `WEIXIU`: 维修
- `BAOYANG`: 保养
- `QITA`: 其他

### 4.5 BugReportTypeEnum (缺陷类型)
- `CHANGJIAN`: 常见
- `ZHONGDA`: 重大
- `QITA`: 其他

### 4.6 TreeNodeTypeEnum (节点类型)
- `ORG`: 组织
- `AREA`: 区域
- `EQT`: 设备

## 5. 请求示例

### 5.1 获取故障信息分页数据请求示例
```json
{
  "condition": {
    "logic": "AND",
    "children": [
      {
        "field": "name",
        "op": "LIKE",
        "value": "轴承"
      }
    ]
  },
  "page": {
    "page": 1,
    "size": 10,
    "sort": [
      {
        "field": "code",
        "direction": "ASC"
      }
    ]
  }
}
```

### 5.2 新建缺陷登记请求示例
```json
{
  "equipment": {
    "id": 1001,
    "name": "设备名称"
  },
  "major": "JIXIE",
  "expectDate": "2024-01-01T17:00:00",
  "findDate": "2024-01-01T08:00:00",
  "finderAccount": {
    "id": 1,
    "name": "发现人"
  },
  "isStop": false,
  "description": "设备轴承异响",
  "bugSource": "XUNJIAN",
  "processMode": "LIERUJIHUA",
  "bugRepairType": "WEIXIU",
  "bugType": "CHANGJIAN",
  "faultList": [
    {
      "id": 1,
      "name": "轴承故障"
    }
  ]
}
```

### 5.3 获取缺陷分析报告请求示例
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

### 6.1 故障信息分页数据响应示例
```json
{
  "code": "200",
  "message": "success",
  "data": {
    "content": [
      {
        "id": 1,
        "uuid": "fault-uuid",
        "code": "FAULT-2024-0001",
        "name": "轴承故障",
        "faultCategory": {
          "id": 101,
          "name": "机械故障"
        },
        "faultEqtList": [
          {
            "id": 1001,
            "equipment": {
              "id": 1001,
              "name": "设备名称"
            }
          }
        ]
      }
    ],
    "pageable": {
      "sort": {
        "sorted": true,
        "unsorted": false,
        "empty": false
      },
      "offset": 0,
      "pageSize": 10,
      "pageNumber": 0,
      "paged": true,
      "unpaged": false
    },
    "totalPages": 1,
    "totalElements": 1,
    "last": true,
    "size": 10,
    "number": 0,
    "sort": {
      "sorted": true,
      "unsorted": false,
      "empty": false
    },
    "first": true,
    "numberOfElements": 1,
    "empty": false
  }
}
```

### 6.2 缺陷登记详情响应示例
```json
{
  "code": "200",
  "message": "success",
  "data": {
    "id": 1,
    "uuid": "bug-report-uuid",
    "code": "BUG-2024-0001",
    "status": "DAISHENHE",
    "equipment": {
      "id": 1001,
      "name": "设备名称"
    },
    "major": "JIXIE",
    "expectDate": "2024-01-01T17:00:00",
    "findDate": "2024-01-01T08:00:00",
    "finderAccount": {
      "id": 1,
      "name": "发现人"
    },
    "isStop": false,
    "description": "设备轴承异响",
    "bugSource": "XUNJIAN",
    "processMode": "LIERUJIHUA",
    "bugRepairType": "WEIXIU",
    "bugType": "CHANGJIAN",
    "faultList": [
      {
        "id": 1,
        "name": "轴承故障"
      }
    ]
  }
}
```

### 6.3 缺陷分析报告响应示例
```json
{
  "code": "200",
  "message": "success",
  "data": {
    "trend": [
      {
        "date": "2024-01-01",
        "count": 5
      },
      {
        "date": "2024-01-02",
        "count": 3
      }
    ],
    "sourceDistribution": [
      {
        "name": "巡检",
        "value": 6
      },
      {
        "name": "报警",
        "value": 2
      }
    ],
    "typeDistribution": [
      {
        "name": "常见",
        "value": 7
      },
      {
        "name": "重大",
        "value": 1
      }
    ]
  }
}
```