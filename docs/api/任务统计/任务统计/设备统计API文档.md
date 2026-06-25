# 设备统计API文档

## 1. 设备统计模块API

### 1.1 设备运维驾驶舱设备统计
- **URL**: `/imom-business-equipment/w/equipments/eqtStatis`
- **方法**: POST
- **功能描述**: 设备运维驾驶舱设备统计
- **入参**: 
  - `QueryParam` 对象，包含以下字段：
    - `orgId`: 组织ID
    - `nodeType`: 节点类型
    - `levelCode`: 层级编码
    - `id`: 节点ID
- **出参**: 
  - `RestDTO<EqtStatisInfo>`: 设备统计信息
  - **EqtStatisInfo字段**: 
    - `totalEqtNum`: 总设备数
    - `runningEqtNum`: 运行中设备数
    - `stopEqtNum`: 停止设备数
    - `alarmEqtNum`: 报警设备数
    - `warningEqtNum`: 预警设备数

### 1.2 备件更换记录
- **URL**: `/imom-business-equipment/w/equipments/getEqtPartsHistoryByEqt`
- **方法**: POST
- **功能描述**: 得到该设备相关联的已执行的工单里的备件更换记录
- **入参**: 
  - `WebRequest` 对象，包含查询条件
- **出参**: 
  - `RestPageDTO<MaterialReplacementRecord>`: 备件更换记录列表
  - **MaterialReplacementRecord字段**: 
    - `materialId`: 备件Id
    - `materialCode`: 备件编号
    - `materialName`: 备件名称
    - `materialSpec`: 规格型号
    - `realUsage`: 更换数量
    - `maintTaskEndDate`: 更换日期
    - `taskType`: 工单类型
    - `employeeName`: 更换人（保养：实际执行人）
    - `leaderName`: 更换人（维修：维修负责人）

### 1.3 按专业统计缺陷记录
- **URL**: `/imom-business-equipment/w/equipments/getBugNumsByMajorEqt`
- **方法**: POST
- **功能描述**: 对该设备相关联的已审核、已处理的缺陷记录按专业进行统计
- **入参**: 
  - `WebRequest` 对象，包含查询条件
- **出参**: 
  - `RestDTO<List<AppBugMajorNums>>`: 按专业统计的缺陷记录
  - **AppBugMajorNums字段**: 
    - `major`: 专业（无专业时为UNKNOWN显示其他）
    - `bugReportNum`: 缺陷记录个数

### 1.4 按维护类别统计工单
- **URL**: `/imom-business-equipment/w/equipments/getTaskNumsByTaskTypeEqt`
- **方法**: POST
- **功能描述**: 对该设备相关联的已执行的工单按维护类别进行统计
- **入参**: 
  - `WebRequest` 对象，包含查询条件
- **出参**: 
  - `RestDTO<List<AppTaskTypeNums>>`: 按维护类别统计的工单
  - **AppTaskTypeNums字段**: 
    - `taskType`: 工单类型
    - `taskNum`: 工单个数

### 1.5 设备关联工单列表
- **URL**: `/imom-business-equipment/w/equipments/getTaskListByEqt`
- **方法**: POST
- **功能描述**: 得到该设备相关联的已执行的工单列表
- **入参**: 
  - `WebRequest` 对象，包含查询条件
- **出参**: 
  - `RestPageDTO<AppTaskForEqt>`: 工单列表
  - **AppTaskForEqt字段**: 
    - `id`: 主键ID
    - `taskType`: 工单类型
    - `scheduleStartDate`: 计划开始时间
    - `maintTaskEndDate`: 实际结束时间
    - `maintDesc`: 保养任务说明/维修任务说明
    - `employeeName`: 保养：实际执行人
    - `leaderName`: 维修：维修负责人

### 1.6 缺陷状态统计
- **URL**: `/imom-business-equipment/w/equipments/getBugReportStatusStatis`

- **方法**: POST

- **功能描述**: 获得缺陷已处理、已审核、已验收个数统计、最近缺陷时间

- **入参**: 
  - `QueryParam` 对象，包含以下字段：
    - `orgId`: 组织ID
    - `nodeType`: 节点类型
    - `levelCode`: 层级编码
    - `id`: 节点ID
    - `hasChild`: 是否包含子节点
    - `startDate`: 开始时间
    - `endDate`: 结束时间
    
    {
    
      "id": "604034056782368769",
    
      "nodeType": "ORG",
    
      "hasChild": **true**,
    
      "startDate": 1774972800000,
    
      "endDate": 1777564799999,
    
      "orgId": "604034056782368769"
    
    }
  
- **出参**: 
  - `RestDTO<BugReportForStatusStatisMap>`: 缺陷状态统计信息
  - **BugReportForStatusStatisMap字段**: 
    - `finderAccount`: 发现人
    - `bugReportNums`: 缺陷统计数目
    - `lastFindDate`: 最近缺陷发现时间
  - **BugReportForStatusStatis字段**: 
    - `yiShenHe`: 已审核缺陷个数
    - `yiChuLi`: 已处理缺陷个数
    - `yiYanShou`: 已验收缺陷个数
  
     {
  
    "status": "success",
  
    "data": {
  
  ​    "finderAccount": {
  
  ​      "id": "629325887908630528",
  
  ​      "name": **null**,
  
  ​      "code": **null**,
  
  ​      "orgId": "604034056782368769",
  
  ​      "tenantId": **null**,
  
  ​      "uuid": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",
  
  ​      "accountName": "kisen3_1627972583983",
  
  ​      "personName": "kisen3",
  
  ​      "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
  
  ​      "department": {
  
  ​        "id": "777476270932905984",
  
  ​        "code": **null**,
  
  ​        "orgId": "604034056782368769",
  
  ​        "tenantId": **null**,
  
  ​        "uuid": "05ea0086-d770-490c-8813-2b387c414493",
  
  ​        "depName": "南京凯盛",
  
  ​        "guarders": [],
  
  ​        "manager": {
  
  ​          "id": "604035653662953472",
  
  ​          "name": **null**,
  
  ​          "code": **null**,
  
  ​          "orgId": "604034056782368769",
  
  ​          "tenantId": **null**,
  
  ​          "uuid": "668300ef-7840-490d-8b90-5160c77d1fbf",
  
  ​          "accountName": "zq_1621942922270",
  
  ​          "personName": "张琦",
  
  ​          "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
  
  ​          "department": **null**,
  
  ​          "posts": []
  
  ​        },
  
  ​        "name": "南京凯盛",
  
  ​        "depNo": **null**
  
  ​      },
  
  ​      "posts": []
  
  ​    },
  
  ​    "bugReportNums": {
  
  ​      "yiShenHe": 0,
  
  ​      "yiChuLi": 2,
  
  ​      "yiYanShou": 0
  
  ​    },
  
  ​    "lastFindDate": 1776829787000
  
    }
  
  }

### 1.7 工单状态统计
- **URL**: `/imom-business-equipment/w/equipments/getTaskStatusStatis`

- **方法**: POST

- **功能描述**: 获得工单待执行、已执行个数统计,最近保养及最近维修时间

- **入参**: 
  - `QueryParam` 对象，包含以下字段：
    - `orgId`: 组织ID
    
    - `nodeType`: 节点类型
    
    - `levelCode`: 层级编码
    
    - `id`: 节点ID
    
    - `hasChild`: 是否包含子节点
    
    - `startDate`: 开始时间
    
    - `endDate`: 结束时间
    
      
    
    {
    
      "id": "604034056782368769",
    
      "nodeType": "ORG",
    
      "hasChild": **true**,
    
      "startDate": 1774972800000,
    
      "endDate": 1777564799999,
    
      "orgId": "604034056782368769"
    
    }
  
- **出参**: 
  - `RestDTO<TaskForStatusStatisMap>`: 工单状态统计信息
  
  - **TaskForStatusStatisMap字段**: 
    - `lastMaintTaskExecutorAccount`: 保养人
    - `taskNums`: 工单统计数目
    - `lastMaintTaskEndDate`: 最近保养时间
    - `lastInspectTaskEndDate`: 最近维修时间
    - `lastInspectTaskExecutorAccount`: 维修人
    
  - **TaskForStatusStatis字段**: 
    - `daiZhiXing`: 待执行工单个数
    - `yiZhiXing`: 已执行工单个数
    - `yiYanShou`: 已验收工单个数
    
    {
    
      "status": "success",
    
      "data": {
    
    ​    "lastMaintTaskExecutorAccount": {
    
    ​      "id": "629325887908630528",
    
    ​      "name": **null**,
    
    ​      "code": **null**,
    
    ​      "orgId": "604034056782368769",
    
    ​      "tenantId": **null**,
    
    ​      "uuid": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",
    
    ​      "accountName": "kisen3_1627972583983",
    
    ​      "personName": "kisen3",
    
    ​      "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
    
    ​      "department": {
    
    ​        "id": "777476270932905984",
    
    ​        "code": **null**,
    
    ​        "orgId": "604034056782368769",
    
    ​        "tenantId": **null**,
    
    ​        "uuid": "05ea0086-d770-490c-8813-2b387c414493",
    
    ​        "depName": "南京凯盛",
    
    ​        "guarders": [],
    
    ​        "manager": {
    
    ​          "id": "604035653662953472",
    
    ​          "name": **null**,
    
    ​          "code": **null**,
    
    ​          "orgId": "604034056782368769",
    
    ​          "tenantId": **null**,
    
    ​          "uuid": "668300ef-7840-490d-8b90-5160c77d1fbf",
    
    ​          "accountName": "zq_1621942922270",
    
    ​          "personName": "张琦",
    
    ​          "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
    
    ​          "department": **null**,
    
    ​          "posts": []
    
    ​        },
    
    ​        "name": "南京凯盛",
    
    ​        "depNo": **null**
    
    ​      },
    
    ​      "posts": []
    
    ​    },
    
    ​    "taskNums": {
    
    ​      "yiYanShou": 0,
    
    ​      "daiZhiXing": 30,
    
    ​      "yiZhiXing": 3
    
    ​    },
    
    ​    "lastMaintTaskEndDate": 1776841881195,
    
    ​    "lastInspectTaskEndDate": 1743473627894,
    
    ​    "lastInspectTaskExecutorAccount": {
    
    ​      "id": "671039728983756802",
    
    ​      "name": **null**,
    
    ​      "code": **null**,
    
    ​      "orgId": "604034056782368769",
    
    ​      "tenantId": **null**,
    
    ​      "uuid": "2f424ffa-fae3-40ca-b75d-b608ecec1dd2",
    
    ​      "accountName": "wangd2_1637917938703",
    
    ​      "personName": "王东（陕西盾石）",
    
    ​      "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
    
    ​      "department": **null**,
    
    ​      "posts": []
    
    ​    }
    
      }
    
    }

## 2. 实体类详细字段

### 2.1 MaterialReplacementRecord
| 字段名 | 类型 | 描述 |
|-------|------|------|
| materialId | String | 备件Id |
| materialCode | String | 备件编号 |
| materialName | String | 备件名称 |
| materialSpec | String | 规格型号 |
| realUsage | BigDecimal | 更换数量 |
| maintTaskEndDate | Date | 更换日期 |
| taskType | TaskTypeEnum | 工单类型 |
| employeeName | String | 更换人（保养：实际执行人） |
| leaderName | String | 更换人（维修：维修负责人） |

### 2.2 AppBugMajorNums
| 字段名 | 类型 | 描述 |
|-------|------|------|
| major | String | 专业（无专业时为UNKNOWN显示其他） |
| bugReportNum | Integer | 缺陷记录个数 |

### 2.3 AppTaskTypeNums
| 字段名 | 类型 | 描述 |
|-------|------|------|
| taskType | String | 工单类型 |
| taskNum | Long | 工单个数 |

### 2.4 AppTaskForEqt
| 字段名 | 类型 | 描述 |
|-------|------|------|
| id | String | 主键ID |
| taskType | TaskTypeEnum | 工单类型 |
| scheduleStartDate | Date | 计划开始时间 |
| maintTaskEndDate | Date | 实际结束时间 |
| maintDesc | String | 保养任务说明/维修任务说明 |
| employeeName | String | 保养：实际执行人 |
| leaderName | String | 维修：维修负责人 |

### 2.5 BugReportForStatusStatisMap
| 字段名 | 类型 | 描述 |
|-------|------|------|
| finderAccount | BaseAccountDTO | 发现人 |
| bugReportNums | BugReportForStatusStatis | 缺陷统计数目 |
| lastFindDate | Date | 最近缺陷发现时间 |

### 2.6 BugReportForStatusStatis
| 字段名 | 类型 | 描述 |
|-------|------|------|
| yiShenHe | Long | 已审核缺陷个数 |
| yiChuLi | Long | 已处理缺陷个数 |
| yiYanShou | Long | 已验收缺陷个数 |

### 2.7 TaskForStatusStatisMap
| 字段名 | 类型 | 描述 |
|-------|------|------|
| lastMaintTaskExecutorAccount | BaseAccountDTO | 保养人 |
| taskNums | TaskForStatusStatis | 工单统计数目 |
| lastMaintTaskEndDate | Date | 最近保养时间 |
| lastInspectTaskEndDate | Date | 最近维修时间 |
| lastInspectTaskExecutorAccount | BaseAccountDTO | 维修人 |

### 2.8 TaskForStatusStatis
| 字段名 | 类型 | 描述 |
|-------|------|------|
| daiZhiXing | Long | 待执行工单个数 |
| yiZhiXing | Long | 已执行工单个数 |
| yiYanShou | Long | 已验收工单个数 |

### 2.9 EqtStatisInfo
| 字段名 | 类型 | 描述 |
|-------|------|------|
| totalEqtNum | Long | 总设备数 |
| runningEqtNum | Long | 运行中设备数 |
| stopEqtNum | Long | 停止设备数 |
| alarmEqtNum | Long | 报警设备数 |
| warningEqtNum | Long | 预警设备数 |

## 3. 枚举类型

### 3.1 TaskTypeEnum（工单类型）
- BAOYANG: 保养
- WEIXIU: 维修

## 4. 通用请求参数

### 4.1 WebRequest
| 字段名 | 类型 | 描述 |
|-------|------|------|
| condition | Condition | 查询条件 |
| page | Pageable | 分页参数 |
| addition | Object | 附加参数 |

### 4.2 QueryParam
| 字段名 | 类型 | 描述 |
|-------|------|------|
| orgId | Long | 组织ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| id | Long | 节点ID |
| hasChild | Boolean | 是否包含子节点 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

## 5. 通用响应结构

### 5.1 RestDTO<T>
| 字段名 | 类型 | 描述 |
|-------|------|------|
| success | Boolean | 是否成功 |
| data | T | 响应数据 |
| code | String | 响应代码 |
| message | String | 响应消息 |

### 5.2 RestPageDTO<T>
| 字段名 | 类型 | 描述 |
|-------|------|------|
| success | Boolean | 是否成功 |
| data | List<T> | 响应数据列表 |
| code | String | 响应代码 |
| message | String | 响应消息 |
| total | Long | 总记录数 |
| pageNo | Integer | 当前页码 |
| pageSize | Integer | 每页大小 |

## 6. 接口调用示例

### 6.1 设备运维驾驶舱设备统计
```json
POST /imom-business-equipment/w/equipments/eqtStatis
Content-Type: application/json

{
  "orgId": 1,
  "nodeType": "ORG",
  "levelCode": "1001",
  "id": 1
}
```

### 6.2 备件更换记录
```json
POST /imom-business-equipment/w/equipments/getEqtPartsHistoryByEqt
Content-Type: application/json

{
  "condition": {
    "children": [
      {
        "column": "equipment.id",
        "operator": "EQ",
        "value": "1"
      }
    ]
  },
  "page": {
    "pageNo": 1,
    "pageSize": 10
  }
}
```

### 6.3 缺陷状态统计
```json
POST /imom-business-equipment/w/equipments/getBugReportStatusStatis
Content-Type: application/json

{
  "orgId": 1,
  "nodeType": "ORG",
  "levelCode": "1001",
  "id": 1,
  "hasChild": true,
  "startDate": 1710144000000,
  "endDate": 1710230400000
}
```

## 7. 总结

本文档详细描述了设备管理系统的设备统计API接口，包括设备运维驾驶舱统计、备件更换记录、缺陷统计、工单统计等功能。每个接口都包含了URL、方法、功能描述、入参和出参的详细说明，以及相关实体类的字段信息。

通过这些API接口，系统可以实现设备状态的实时监控、备件更换历史的查询、缺陷和工单的统计分析等功能，为设备管理提供全面的数据支持。