# 设备管理系统API文档

## 1. 设备管理模块

### 设备统计

• API路径: `/imom-business-equipment/w/equipments/eqtStatis`
• 请求方法: POST
• 接口描述: 用于获取设备的统计信息
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| nodeType | String | 节点类型 (ORG/AREA/EQT) |
| levelCode | String | 层级编码 |
| hasChild | Boolean | 是否包含子节点 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| totalEqtNum | Long | 总设备数 |
| mainEqtNum | Long | 主设备数 |
| subEqtNum | Long | 子设备数 |
| runningEqtNum | Long | 运行中设备数 |
| stopEqtNum | Long | 停止设备数 |

### 获取树形节点的子设备

• API路径: `/imom-business-equipment/w/equipments/childEquipmentsOfTreeNode`
• 请求方法: POST
• 接口描述: 用于获取树形节点的子设备列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| treeNodeId | Long | 树形节点ID |
| treeNodeType | String | 树形节点类型 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备ID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| levelCode | String | 层级编码 |

### 获取区域的子设备

• API路径: `/imom-business-equipment/w/equipments/{id}/childEquipmentsOfArea`
• 请求方法: GET
• 接口描述: 用于获取指定区域的子设备列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 区域ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备ID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| levelCode | String | 层级编码 |

### 获取区域和设备树

• API路径: `/imom-business-equipment/w/equipments/{orgId}/areaAndEquipmentTree`
• 请求方法: GET
• 接口描述: 用于获取区域和设备的树形结构
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 节点ID |
| name | String | 节点名称 |
| children | List<Object> | 子节点列表 |

**响应体** (JSON):

```json
{
    "status": "success",
    "data": {
        "id": "604034056782368769",
        "name": "冀东水泥铜川有限公司",
        "type": "ORG",
        "children": [
            {
                "id": "605079906686095362",
                "name": "铜川万吨线",
                "type": "AREA",
                "children": [
                    {
                        "id": "1195729764766208000",
                        "name": "自动化设备1763013792453",
                        "type": "EQT",
                        "children": [

                        ],
                        "data": {
                            "id": "1195729764766208000",
                            "code": "自动化设备1763013792453",
                            "name": "自动化设备1763013792453",
                            "area": {
                                "id": "605079906686095362",
                                "code": "JDTC01",
                                "name": "铜川万吨线"
                            },
                            "parentId": null,
                            "sortOrder": 20587,
                            "level": 1,
                            "levelCode": "10792",
                            "rfid": null,
                            "rfidStatus": "UNATTACTED"
                        },
                        "root": true
                    }
                ]
            }
        ]
    }
}
```



### 获取树形节点的子设备（备用接口）

• API路径: `/imom-business-equipment/w/eqt/tree/childEquipmentsOfTreeNode`
• 请求方法: POST
• 接口描述: 用于获取树形节点的子设备列表（备用接口）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| treeNodeId | Long | 树形节点ID |
| treeNodeType | String | 树形节点类型 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备ID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| levelCode | String | 层级编码 |

### 根据编码或RFID查询设备

• API路径: `/imom-business-equipment/w/equipments/queryEquipmentByCodeOrRfid`
• 请求方法: POST
• 接口描述: 用于根据设备编码或RFID标签查询设备
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| code | String | 设备编码 |
| rfid | String | RFID标签 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备ID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| model | String | 设备型号 |
| manufacturer | String | 制造商 |
| purchaseDate | Date | 购买日期 |
| installDate | Date | 安装日期 |
| status | String | 设备状态 |

### 获取设备详情

• API路径: `/imom-business-equipment/w/equipments/{id}/get`
• 请求方法: GET
• 接口描述: 用于获取设备详细信息
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备ID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| model | String | 设备型号 |
| manufacturer | String | 制造商 |
| purchaseDate | Date | 购买日期 |
| installDate | Date | 安装日期 |
| status | String | 设备状态 |
| areaId | Long | 所属区域ID |
| levelCode | String | 层级编码 |
| rfid | String | RFID标签 |
| rfidStatus | String | RFID状态 |

### 获取设备备件更换历史

• API路径: `/imom-business-equipment/w/equipments/getEqtPartsHistoryByEqt`
• 请求方法: POST
• 接口描述: 用于获取设备的备件更换历史
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 历史ID |
| materialCode | String | 物料编码 |
| materialName | String | 物料名称 |
| replaceDate | Date | 更换日期 |
| taskCode | String | 任务编码 |

### 获取主设备缺陷数量统计

• API路径: `/imom-business-equipment/w/equipments/getBugNumsByMajorEqt`
• 请求方法: POST
• 接口描述: 用于获取主设备的缺陷数量统计
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| major | String | 专业 |
| bugNum | Integer | 缺陷数量 |

### 获取设备按任务类型统计任务数量

• API路径: `/imom-business-equipment/w/equipments/getTaskNumsByTaskTypeEqt`
• 请求方法: POST
• 接口描述: 用于按任务类型统计设备的任务数量
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| taskType | String | 任务类型 |
| taskNum | Integer | 任务数量 |

### 获取设备的任务列表

• API路径: `/imom-business-equipment/w/equipments/getTaskListByEqt`
• 请求方法: POST
• 接口描述: 用于获取设备的任务列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| taskType | String | 任务类型 |
| status | String | 任务状态 |
| createDate | Date | 创建日期 |

### 获取缺陷登记状态统计

• API路径: `/imom-business-equipment/w/equipments/getBugReportStatusStatis`
• 请求方法: POST
• 接口描述: 用于获取缺陷登记状态统计
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| hasChild | Boolean | 是否包含子节点 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| totalBugNum | Integer | 总缺陷数 |
| auditedBugNum | Integer | 已审核缺陷数 |
| processedBugNum | Integer | 已处理缺陷数 |
| acceptedBugNum | Integer | 已验收缺陷数 |
| latestBugDate | Date | 最新缺陷日期 |

### 获取任务状态统计

• API路径: `/imom-business-equipment/w/equipments/getTaskStatusStatis`
• 请求方法: POST
• 接口描述: 用于获取任务状态统计
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| hasChild | Boolean | 是否包含子节点 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| totalTaskNum | Integer | 总任务数 |
| pendingTaskNum | Integer | 待处理任务数 |
| executedTaskNum | Integer | 已执行任务数 |
| latestMaintDate | Date | 最新保养日期 |
| latestRepairDate | Date | 最新维修日期 |

## 2. 设备维护模块

### 设备保养项目

• API路径: `/imom-business-equipment/w/equipmentMaintItems`
• 请求方法: POST
• 接口描述: 用于获取设备保养项目列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备保养项目ID |
| equipmentId | Long | 设备ID |
| maintItemId | Long | 保养项目ID |
| cycleType | String | 周期类型 |
| cycleNumber | Integer | 周期数量 |
| cycleUnit | String | 周期单位 |

### 保养项目

• API路径: `/imom-business-equipment/w/maintItems`
• 请求方法: POST
• 接口描述: 用于获取保养项目列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 保养项目ID |
| code | String | 保养项目编码 |
| name | String | 保养项目名称 |
| type | String | 保养项目类型 |

### 获取设备保养项目详情

• API路径: `/imom-business-equipment/w/equipmentMaintItems/{id}/get`
• 请求方法: GET
• 接口描述: 用于获取设备保养项目详细信息
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备保养项目ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备保养项目ID |
| equipmentId | Long | 设备ID |
| maintItemId | Long | 保养项目ID |
| cycleType | String | 周期类型 |
| cycleNumber | Integer | 周期数量 |
| cycleUnit | String | 周期单位 |
| lubriPosition | String | 润滑部位 |
| lubriType | String | 润滑类型 |
| lubriPoint | Integer | 润滑点数量 |
| remark | String | 备注 |

### 批量更新设备保养项目

• API路径: `/imom-business-equipment/w/equipmentMaintItems/{id}/batchUpdate`
• 请求方法: POST
• 接口描述: 用于批量更新设备保养项目
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| equipmentMaintItemDTOList | List<Object> | 设备保养项目DTO列表 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备保养项目ID |
| equipmentId | Long | 设备ID |
| maintItemId | Long | 保养项目ID |
| cycleType | String | 周期类型 |
| cycleNumber | Integer | 周期数量 |
| cycleUnit | String | 周期单位 |

### 获取保养任务（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/getMaintTasks`
• 请求方法: POST
• 接口描述: 用于获取保养任务列表（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |
| addition | Object | 附加参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 保养描述 |
| scheduleStartDate | Date | 计划开始日期 |
| status | String | 任务状态 |

### 获取保养任务详情（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/{id}/get`
• 请求方法: GET
• 接口描述: 用于获取保养任务详细信息（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 保养描述 |
| scheduleStartDate | Date | 计划开始日期 |
| status | String | 任务状态 |

### 提交保养任务（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/submitMaintTask`
• 请求方法: POST
• 接口描述: 用于提交保养任务（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| equipmentId | Long | 设备ID |
| taskType | String | 任务类型 |
| maintDesc | String | 保养描述 |
| scheduleStartDate | Date | 计划开始日期 |
| scheduleEndDate | Date | 计划结束日期 |
| taskItemList | List<Object> | 任务项列表 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 保养描述 |
| status | String | 任务状态 |

### 更新保养任务（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/{id}/update`
• 请求方法: PUT
• 接口描述: 用于更新保养任务（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| maintDesc | String | 保养描述 |
| scheduleStartDate | Date | 计划开始日期 |
| scheduleEndDate | Date | 计划结束日期 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 保养描述 |
| status | String | 任务状态 |

### 获取保养提醒（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/getMaintReminder`
• 请求方法: POST
• 接口描述: 用于获取保养提醒信息（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| soonExpiredNum | Integer | 即将到期数量 |
| expiredNum | Integer | 已过期数量 |
| finishedNum | Integer | 已完成数量 |

### 根据时限类型获取保养任务（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/getMaintTasksByTimeLimit`
• 请求方法: POST
• 接口描述: 用于根据时限类型获取保养任务（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |
| addition | Object | 附加参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 保养描述 |
| scheduleStartDate | Date | 计划开始日期 |
| status | String | 任务状态 |

### 快速维护

• API路径: `/imom-business-equipment/w/tasks/quickMaintenance`
• 请求方法: POST
• 接口描述: 用于快速维护设备
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| equipmentId | Long | 设备ID |
| maintDesc | String | 维护描述 |
| maintTaskStartDate | Date | 维护开始日期 |
| maintTaskEndDate | Date | 维护结束日期 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 维护描述 |
| status | String | 任务状态 |

### 获取当前用户的保养任务统计（移动端）

• API路径: `/imom-business-equipment/w/operationApp/maintTaskStatNumByCurrentUser`
• 请求方法: POST
• 接口描述: 用于获取当前用户的保养任务统计（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| totalNum | Integer | 总任务数 |
| pendingNum | Integer | 待处理任务数 |
| executingNum | Integer | 执行中任务数 |
| completedNum | Integer | 已完成任务数 |

## 3. 设备故障模块

### 故障记录

• API路径: `/imom-business-equipment/w/faults`
• 请求方法: POST
• 接口描述: 用于获取故障记录列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 故障记录ID |
| code | String | 故障编码 |
| equipmentId | Long | 设备ID |
| faultDesc | String | 故障描述 |
| faultTime | Date | 故障时间 |
| status | String | 故障状态 |

### 缺陷登记

• API路径: `/imom-business-equipment/w/bugReports`
• 请求方法: POST
• 接口描述: 用于获取缺陷登记列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID |
| code | String | 缺陷编码 |
| equipmentId | Long | 设备ID |
| bugDesc | String | 缺陷描述 |
| reportTime | Date | 报告时间 |
| status | String | 缺陷状态 |

### 查询缺陷登记查看类型

• API路径: `/imom-business-equipment/w/bugReports/queryBugReportViewType/{id}`
• 请求方法: GET
• 接口描述: 用于查询缺陷登记的查看类型
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| viewType | String | 查看类型 |

### 创建缺陷登记（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/create`
• 请求方法: POST
• 接口描述: 用于创建缺陷登记（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| equipmentId | Long | 设备ID |
| bugDesc | String | 缺陷描述 |
| bugLevel | String | 缺陷级别 |
| reportTime | Date | 报告时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID |
| code | String | 缺陷编码 |
| equipmentName | String | 设备名称 |
| bugDesc | String | 缺陷描述 |
| status | String | 缺陷状态 |

### 缺陷登记回退

• API路径: `/imom-business-equipment/w/{bizurl}/{id}/goBack`
• 请求方法: POST
• 接口描述: 用于缺陷登记回退
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID |
| code | String | 缺陷编码 |
| status | String | 缺陷状态 |

### 缺陷登记撤回

• API路径: `/imom-business-equipment/w/{bizurl}/{id}/goWithdraw`
• 请求方法: POST
• 接口描述: 用于缺陷登记撤回
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID |
| code | String | 缺陷编码 |
| status | String | 缺陷状态 |

### 更新缺陷登记（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/{id}/update`
• 请求方法: PUT
• 接口描述: 用于更新缺陷登记（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| bugDesc | String | 缺陷描述 |
| bugLevel | String | 缺陷级别 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 缺陷登记ID |
| code | String | 缺陷编码 |
| equipmentName | String | 设备名称 |
| bugDesc | String | 缺陷描述 |
| status | String | 缺陷状态 |

### 获取缺陷分析

• API路径: `/imom-business-equipment/w/bugReports/getBugAnalysis`
• 请求方法: POST
• 接口描述: 用于获取缺陷分析
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| totalBugNum | Integer | 总缺陷数 |
| bugLevelDistribution | Object | 缺陷级别分布 |

### 获取缺陷故障分析

• API路径: `/imom-business-equipment/w/bugReports/getBugFaultAnalysis`
• 请求方法: POST
• 接口描述: 用于获取缺陷故障分析
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| faultTypeDistribution | Object | 故障类型分布 |

### 获取缺陷故障分析详情

• API路径: `/imom-business-equipment/w/bugReports/getBugFaultAnalysisDetail`
• 请求方法: POST
• 接口描述: 用于获取缺陷故障分析详情
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| faultType | String | 故障类型 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| equipmentCode | String | 设备编码 |
| equipmentName | String | 设备名称 |
| bugNum | Integer | 缺陷数量 |

## 4. 设备检验模块

### 检修计划

• API路径: `/imom-business-equipment/w/inspectPlans`
• 请求方法: POST
• 接口描述: 用于获取检修计划列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 检修计划ID |
| code | String | 检修计划编码 |
| name | String | 检修计划名称 |
| startDate | Date | 开始日期 |
| endDate | Date | 结束日期 |
| status | String | 检修计划状态 |

## 5. 设备报警模块

### 报警事件

• API路径: `/imom-business-equipment/w/alarmEvents`
• 请求方法: POST
• 接口描述: 用于获取报警事件列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |
| addition | Object | 附加参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 报警事件ID |
| alarmCode | String | 报警编码 |
| factoryObjectId | Long | 工厂对象ID |
| alarmTime | Date | 报警时间 |
| alarmLevel | String | 报警级别 |
| processStatus | String | 处理状态 |

### 获取报警事件列表（移动端）

• API路径: `/imom-business-equipment/w/alarmEvents/getAlarmEventList`
• 请求方法: POST
• 接口描述: 用于获取报警事件列表（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| id | Long | 节点ID |
| nodeType | String | 节点类型 |
| status | String | 状态 |
| pageNo | Integer | 页码 |
| pageSize | Integer | 每页大小 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 报警事件ID |
| alarmCode | String | 报警编码 |
| factoryObjectName | String | 工厂对象名称 |
| alarmTime | Date | 报警时间 |
| alarmLevel | String | 报警级别 |
| processStatus | String | 处理状态 |

### 批量更新报警事件

• API路径: `/imom-business-equipment/w/alarmEvents/batchUpdate`
• 请求方法: POST
• 接口描述: 用于批量更新报警事件
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 报警事件ID |
| processStatus | String | 处理状态 |
| processAccount | Object | 处理人 |
| alarmConfirm | String | 报警确认 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 报警事件ID |
| processStatus | String | 处理状态 |
| processAccount | Object | 处理人 |
| alarmConfirm | String | 报警确认 |

### 获取报警时长统计TopN

• API路径: `/imom-business-equipment/w/alarmEvents/getAlarmEventDurationStatisTopN`
• 请求方法: POST
• 接口描述: 用于获取报警时长统计TopN
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| id | Long | 节点ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |
| topN | Integer | 数量 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| objId | Long | 对象ID |
| objCode | String | 对象编码 |
| objName | String | 对象名称 |
| duration | Long | 持续时间 |
| percentage | BigDecimal | 占比 |

### 获取报警次数统计TopN

• API路径: `/imom-business-equipment/w/alarmEvents/getAlarmEventNumStatisTopN`
• 请求方法: POST
• 接口描述: 用于获取报警次数统计TopN
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| id | Long | 节点ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |
| topN | Integer | 数量 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| objId | Long | 对象ID |
| objCode | String | 对象编码 |
| objName | String | 对象名称 |
| alarmNum | Integer | 报警次数 |
| percentage | BigDecimal | 占比 |

### 统计纳入评估、诊断的对象健康状态

• API路径: `/imom-business-equipment/w/alarmEvents/{orgId}/statisticsHealthStatusInDiagOrOE`
• 请求方法: GET
• 接口描述: 用于统计纳入评估、诊断的对象健康状态
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| total | Integer | 总数量 |
| normal | Integer | 正常数量 |
| warning | Integer | 预警数量 |
| alarm | Integer | 报警数量 |
| stop | Integer | 停止数量 |

### 获取纳入评估、诊断的对象健康状态列表

• API路径: `/imom-business-equipment/w/alarmEvents/healthStatusInDiagOrOEList`
• 请求方法: POST
• 接口描述: 用于获取纳入评估、诊断的对象健康状态列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| id | Long | 节点ID |
| nodeType | String | 节点类型 |
| status | String | 状态 |
| pageNo | Integer | 页码 |
| pageSize | Integer | 每页大小 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| objId | Long | 对象ID |
| objCode | String | 对象编码 |
| objName | String | 对象名称 |
| healthStatus | String | 健康状态 |
| alarmCount | Integer | 报警次数 |

### 获取评估报警关联测点信息

• API路径: `/imom-business-equipment/w/alarmEvents/{id}/getOePointInfo`
• 请求方法: GET
• 接口描述: 用于获取评估报警关联测点信息
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 报警事件ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| pointId | Long | 测点ID |
| pointName | String | 测点名称 |
| pointValue | String | 测点值 |
| unit | String | 单位 |

### 获取最新报警记录测点

• API路径: `/imom-business-equipment/w/lastAlarmRecordPointss`
• 请求方法: POST
• 接口描述: 用于获取最新报警记录测点
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| pointId | Long | 测点ID |
| pointName | String | 测点名称 |
| pointValue | String | 测点值 |
| unit | String | 单位 |
| alarmTime | Date | 报警时间 |

## 6. 设备任务模块

### 工单

• API路径: `/imom-business-equipment/w/tasks`
• 请求方法: POST
• 接口描述: 用于获取工单列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 工单ID |
| code | String | 工单编码 |
| taskType | String | 任务类型 |
| equipmentId | Long | 设备ID |
| status | String | 工单状态 |
| createDate | Date | 创建日期 |

### 获取工单详情

• API路径: `/imom-business-equipment/w/tasks/{id}/get`
• 请求方法: GET
• 接口描述: 用于获取工单详细信息
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 工单ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 工单ID |
| code | String | 工单编码 |
| taskType | String | 任务类型 |
| equipmentId | Long | 设备ID |
| equipmentName | String | 设备名称 |
| maintDesc | String | 维护描述 |
| status | String | 工单状态 |
| createDate | Date | 创建日期 |
| scheduleStartDate | Date | 计划开始日期 |
| scheduleEndDate | Date | 计划结束日期 |

### 创建检验任务

• API路径: `/imom-business-equipment/w/tasks/create?menuNo=inspectWork`
• 请求方法: POST
• 接口描述: 用于创建检验任务
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| taskType | String | 任务类型 |
| equipmentId | Long | 设备ID |
| maintDesc | String | 维护描述 |
| scheduleStartDate | Date | 计划开始日期 |
| scheduleEndDate | Date | 计划结束日期 |

入参：

{

  "orgId": "604034056782368769",

  "equipment": {

​    "id": "24153",

​    "createdBy": **null**,

​    "createdDate": 1622941817000,

​    "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",

​    "lastModifiedDate": 1647505566000,

​    "orgId": "604034056782368769",

​    "tenantId": **null**,

​    "remark": **null**,

​    "sequenceTime": **null**,

​    "bizVariable": **null**,

​    "uuid": "a0a24f27694342c58c372751ccb91660",

​    "code": "2111-AF01",

​    "name": "板式喂料机",

​    "equipmentModel": {

​      "id": "703175684805120001",

​      "createdBy": "668300ef-7840-490d-8b90-5160c77d1fbf",

​      "createdDate": 1645579748000,

​      "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",

​      "lastModifiedDate": 1666861195000,

​      "orgId": "604034056782368769",

​      "tenantId": **null**,

​      "remark": **null**,

​      "sequenceTime": **null**,

​      "bizVariable": **null**,

​      "uuid": "b65f00f0-0d99-4ed8-bc62-76e2247a2695",

​      "code": "B2300×10000mm",

​      "name": "板式喂料机",

​      "equipmentCategory": {

​        "id": "224",

​        "createdBy": **null**,

​        "createdDate": 1622195268000,

​        "lastModifiedBy": **null**,

​        "lastModifiedDate": **null**,

​        "orgId": "604034056782368769",

​        "tenantId": **null**,

​        "remark": **null**,

​        "sequenceTime": **null**,

​        "bizVariable": **null**,

​        "uuid": "d7c6e2b6c1d74e74bcb1601562b45ff2",

​        "code": "OTHERS",

​        "name": "其它设备",

​        "parentId": **null**,

​        "status": "SHENGXIAO"

​      },

​      "spec": **null**,

​      "supplier": **null**,

​      "manufacturer": **null**,

​      "abcType": "B",

​      "major": "JIXIE",

​      "serviceLife": 100,

​      "warrantyLife": 100,

​      "status": **null**

​    },

​    "equipmentCategory": {

​      "id": "85",

​      "createdBy": **null**,

​      "createdDate": 1622195268000,

​      "lastModifiedBy": **null**,

​      "lastModifiedDate": **null**,

​      "orgId": "604034056782368769",

​      "tenantId": **null**,

​      "remark": **null**,

​      "sequenceTime": **null**,

​      "bizVariable": **null**,

​      "uuid": "5309b835b5854d2e85db0455d5adcd13",

​      "code": "FEEDER",

​      "name": "喂料设备",

​      "parentId": **null**,

​      "status": "SHENGXIAO"

​    },

​    "spec": "型号： B2300×10000mm \n链板宽度：2300mm \n中心距：10000mm \n给料能力：850-900t/h，max.1100t/h \n给料速度：0.116-0.12m/s \n拉紧行程：400mm \n安装角度：18°",

​    "rfid": **null**,

​    "abcType": "B",

​    "major": "JIXIE",

​    "keeper": **null**,

​    "department": **null**,

​    "serviceLife": 0,

​    "warrantyLife": 0,

​    "exFactoryDate": **null**,

​    "becomeDueDate": **null**,

​    "parentId": **null**,

​    "area": {

​      "id": "654762495822548992",

​      "name": "钙质原料破碎组1",

​      "code": "SHS02",

​      "orgId": "604034056782368769",

​      "tenantId": **null**,

​      "parentId": "605079906686095363",

​      "type": "GONGYIDANYUAN",

​      "level": "3",

​      "levelCode": "000110171005",

​      "sortOrder": 5

​    },

​    "levelCode": "09622",

​    "level": 1,

​    "supplier": **null**,

​    "manufacturer": **null**,

​    "nodeType": **null**,

​    "status": **null**,

​    "ziChanType": **null**,

​    "sortOrder": 19420,

​    "hasEqtItem": **true**,

​    "equipmentAttributes": [],

​    "equipmentSpares": [],

​    "technologyDocs": [],

​    "installCheckRecords": [],

​    "photo": **null**,

​    "runningStatusEnum": **null**,

​    "flag": **true**,

​    "eqtEquipmentMaintenanceStandards": [],

​    "eqtEquipmentTroubleshootings": [],

​    "collectionFlag": **false**,

​    "eqtTpmInspectionStandards": [],

​    "eqtTpmStandardLubrications": [],

​    "eqtTpmSparePartsReplacements": [],

​    "tpmImportFlag": **false**

  },

  "maintDesc": "333",

  "scheduleEndDate": 1776909902380,

  "scheduleStartDate": 1776823502380,

  "entrustType": "NEIBU",

  "bugReport": **null**,

  "department": {

​    "type": "com",

​    "id": "609319077139206145",

​    "name": "党群纪检工作部",

​    "uuid": "5c5b504c-c400-418f-8dac-096fd7facfd3",

​    "children": []

  },

  "major": "JIXIE",

  "status": "XINJIAN",

  "taskType": "WEIXIU",

  "attachmentPackage": {

​    "id": **null**,

​    "orgId": "604034056782368769",

​    "attachments": []

  },

  "leaderAccount": {

​    "id": "629325887908630528",

​    "name": "kisen3"

  },

  "accountList": [

​    {

​      "id": "635779757488754689",

​      "createdBy": **null**,

​      "createdDate": **null**,

​      "lastModifiedBy": **null**,

​      "lastModifiedDate": **null**,

​      "orgId": **null**,

​      "tenantId": **null**,

​      "remark": **null**,

​      "sequenceTime": **null**,

​      "bizVariable": **null**,

​      "accountName": "wangjp_1629511306398",

​      "password": **null**,

​      "needModifyPwd": **true**,

​      "pwdUpdatetime": **null**,

​      "loginFailureCount": 0,

​      "invalidTime": **null**,

​      "unlockTime": **null**,

​      "isEmail": **null**,

​      "emailId": **null**,

​      "isPhone": **null**,

​      "accountPhone": **null**,

​      "personUuid": "6452e9cf-1d50-4c47-8f32-ac672109fa2d",

​      "personName": "王军平",

​      "accountNo": **null**,

​      "accountTypeCode": **null**,

​      "jobName": **null**,

​      "orgUuid": **null**,

​      "depUuid": **null**,

​      "org": {

​        "id": "604034056782368769",

​        "orgFullname": "冀东水泥铜川有限公司",

​        "orgName": "冀东水泥铜川有限公司",

​        "orgShortName": "冀东水泥铜川有限公司",

​        "orgEnglish": **null**,

​        "orgLevelCode": **null**,

​        "orgNo": "CTC2",

​        "parentOrgNo": **null**,

​        "parentOrgName": **null**,

​        "displayOrder": 1,

​        "orgTypeCode": **null**,

​        "registerAddr": "",

​        "orgAddress": **null**,

​        "latitude": **null**,

​        "longitude": **null**,

​        "isPplOrg": **false**,

​        "principleName": "",

​        "actualController": "",

​        "operatingArea": **null**,

​        "employeeCount": **null**,

​        "openedDate": **null**,

​        "isDomestic": **null**,

​        "regFund": **null**,

​        "regNo": **null**,

​        "taxNo": **null**,

​        "phoneNumber": "",

​        "faxNumber": "",

​        "uuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​        "parentUuid": **null**,

​        "level": "01",

​        "levelCode": "10001001",

​        "type": "STATEENTERPRISE",

​        "businessLicense": "",

​        "creditCode": "",

​        "clinker": **null**,

​        "cement": **null**,

​        "website": "",

​        "remark": "2",

​        "parentId": "1",

​        "children": [],

​        "isIntelligent": **true**,

​        "organizationType": "COMPANY",

​        "orgCode": "02",

​        "code": "CTC2",

​        "name": "冀东水泥铜川有限公司"

​      },

​      "dept": **null**,

​      "uuid": "592a5156-6e75-4b61-b2ba-a71d5d353510",

​      "personPost": **null**,

​      "dictKey": **null**,

​      "dictName": **null**,

​      "statusCode": "SHENGXIAO",

​      "defaultLanguage": **null**,

​      "lastLoginDate": 1776818795000,

​      "loginName": "wangjp",

​      "mainAccountId": "635779757480366081",

​      "userTypes": [],

​      "areas": [],

​      "majors": [

​        "JIXIE"

​      ],

​      "posts": [

​        "INSPECTION",

​        "REPAIR"

​      ],

​      "postDetails": [

​        "INSPECTION_OPT",

​        "REPAIR_OPT"

​      ],

​      "roles": [

​        {

​          "id": "627800619326918656",

​          "roleNo": **null**,

​          "roleName": "生产管理",

​          "roleDescribe": "生产运行部",

​          "displayOrder": **null**,

​          "orgAppUuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​          "orgAppName": "冀东水泥铜川有限公司",

​          "uuid": "39672a32-1b49-4009-9ad3-d56a9a745452",

​          "sysMenuUuids": [],

​          "accountUuids": [],

​          "orgApp": {

​            "id": "604036029346762753",

​            "createdBy": **null**,

​            "createdDate": **null**,

​            "lastModifiedBy": **null**,

​            "lastModifiedDate": **null**,

​            "orgId": "604034056782368769",

​            "tenantId": **null**,

​            "remark": **null**,

​            "sequenceTime": **null**,

​            "bizVariable": **null**,

​            "orgAppName": "冀东水泥铜川有限公司",

​            "orgAppDesc": "",

​            "sysApp": {

​              "id": "1",

​              "createdBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "createdDate": 1608018057000,

​              "lastModifiedBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "lastModifiedDate": 1608018057000,

​              "orgId": **null**,

​              "tenantId": **null**,

​              "remark": "南京凯盛",

​              "sequenceTime": **null**,

​              "bizVariable": **null**,

​              "appName": "AI协同生产运营平台",

​              "appShortName": **null**,

​              "appEnglishName": **null**,

​              "manufacturer": "南京凯盛",

​              "sysPerson": **null**,

​              "sysPhoneNumber": **null**,

​              "appNo": "IMOM",

​              "uuid": "78568750-98eb-4f2e-8469-607371b92795"

​            },

​            "sysAppName": "AI协同生产运营平台",

​            "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​            "orgName": "冀东水泥铜川有限公司",

​            "uuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​            "displayOrder": 1,

​            "standardRelations": **null**,

​            "orgAppNo": "0001"

​          },

​          "roleType": **null**,

​          "isBuildIn": **null**

​        },

​        {

​          "id": "766972520015351808",

​          "roleNo": **null**,

​          "roleName": "巡检师",

​          "roleDescribe": "",

​          "displayOrder": **null**,

​          "orgAppUuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​          "orgAppName": "冀东水泥铜川有限公司",

​          "uuid": "42f823af-e11d-4c13-badb-6c28242fdf98",

​          "sysMenuUuids": [],

​          "accountUuids": [],

​          "orgApp": {

​            "id": "604036029346762753",

​            "createdBy": **null**,

​            "createdDate": **null**,

​            "lastModifiedBy": **null**,

​            "lastModifiedDate": **null**,

​            "orgId": "604034056782368769",

​            "tenantId": **null**,

​            "remark": **null**,

​            "sequenceTime": **null**,

​            "bizVariable": **null**,

​            "orgAppName": "冀东水泥铜川有限公司",

​            "orgAppDesc": "",

​            "sysApp": {

​              "id": "1",

​              "createdBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "createdDate": 1608018057000,

​              "lastModifiedBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "lastModifiedDate": 1608018057000,

​              "orgId": **null**,

​              "tenantId": **null**,

​              "remark": "南京凯盛",

​              "sequenceTime": **null**,

​              "bizVariable": **null**,

​              "appName": "AI协同生产运营平台",

​              "appShortName": **null**,

​              "appEnglishName": **null**,

​              "manufacturer": "南京凯盛",

​              "sysPerson": **null**,

​              "sysPhoneNumber": **null**,

​              "appNo": "IMOM",

​              "uuid": "78568750-98eb-4f2e-8469-607371b92795"

​            },

​            "sysAppName": "AI协同生产运营平台",

​            "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​            "orgName": "冀东水泥铜川有限公司",

​            "uuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​            "displayOrder": 1,

​            "standardRelations": **null**,

​            "orgAppNo": "0001"

​          },

​          "roleType": **null**,

​          "isBuildIn": **null**

​        },

​        {

​          "id": "863123175196610561",

​          "roleNo": **null**,

​          "roleName": "D线隐患上报",

​          "roleDescribe": "",

​          "displayOrder": **null**,

​          "orgAppUuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​          "orgAppName": "冀东水泥铜川有限公司",

​          "uuid": "9426f981-8511-4d07-aa02-77099f3aa074",

​          "sysMenuUuids": [],

​          "accountUuids": [],

​          "orgApp": {

​            "id": "604036029346762753",

​            "createdBy": **null**,

​            "createdDate": **null**,

​            "lastModifiedBy": **null**,

​            "lastModifiedDate": **null**,

​            "orgId": "604034056782368769",

​            "tenantId": **null**,

​            "remark": **null**,

​            "sequenceTime": **null**,

​            "bizVariable": **null**,

​            "orgAppName": "冀东水泥铜川有限公司",

​            "orgAppDesc": "",

​            "sysApp": {

​              "id": "1",

​              "createdBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "createdDate": 1608018057000,

​              "lastModifiedBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "lastModifiedDate": 1608018057000,

​              "orgId": **null**,

​              "tenantId": **null**,

​              "remark": "南京凯盛",

​              "sequenceTime": **null**,

​              "bizVariable": **null**,

​              "appName": "AI协同生产运营平台",

​              "appShortName": **null**,

​              "appEnglishName": **null**,

​              "manufacturer": "南京凯盛",

​              "sysPerson": **null**,

​              "sysPhoneNumber": **null**,

​              "appNo": "IMOM",

​              "uuid": "78568750-98eb-4f2e-8469-607371b92795"

​            },

​            "sysAppName": "AI协同生产运营平台",

​            "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​            "orgName": "冀东水泥铜川有限公司",

​            "uuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​            "displayOrder": 1,

​            "standardRelations": **null**,

​            "orgAppNo": "0001"

​          },

​          "roleType": **null**,

​          "isBuildIn": **null**

​        },

​        {

​          "id": "1080480307758518273",

​          "roleNo": **null**,

​          "roleName": "全员开放",

​          "roleDescribe": "",

​          "displayOrder": **null**,

​          "orgAppUuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​          "orgAppName": "冀东水泥铜川有限公司",

​          "uuid": "49c7f74b-8d27-497b-b077-21649bf638f3",

​          "sysMenuUuids": [],

​          "accountUuids": [],

​          "orgApp": {

​            "id": "604036029346762753",

​            "createdBy": **null**,

​            "createdDate": **null**,

​            "lastModifiedBy": **null**,

​            "lastModifiedDate": **null**,

​            "orgId": "604034056782368769",

​            "tenantId": **null**,

​            "remark": **null**,

​            "sequenceTime": **null**,

​            "bizVariable": **null**,

​            "orgAppName": "冀东水泥铜川有限公司",

​            "orgAppDesc": "",

​            "sysApp": {

​              "id": "1",

​              "createdBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "createdDate": 1608018057000,

​              "lastModifiedBy": "2eda32a9-bf36-4bba-bfb6-02e11888c75b",

​              "lastModifiedDate": 1608018057000,

​              "orgId": **null**,

​              "tenantId": **null**,

​              "remark": "南京凯盛",

​              "sequenceTime": **null**,

​              "bizVariable": **null**,

​              "appName": "AI协同生产运营平台",

​              "appShortName": **null**,

​              "appEnglishName": **null**,

​              "manufacturer": "南京凯盛",

​              "sysPerson": **null**,

​              "sysPhoneNumber": **null**,

​              "appNo": "IMOM",

​              "uuid": "78568750-98eb-4f2e-8469-607371b92795"

​            },

​            "sysAppName": "AI协同生产运营平台",

​            "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​            "orgName": "冀东水泥铜川有限公司",

​            "uuid": "b7b7599f-82e9-4b4e-8622-2346945728a7",

​            "displayOrder": 1,

​            "standardRelations": **null**,

​            "orgAppNo": "0001"

​          },

​          "roleType": **null**,

​          "isBuildIn": **null**

​        }

​      ],

​      "sysApps": **null**,

​      "orgApps": **null**,

​      "totalPoints": **null**,

​      "lastPointsUpdateTime": **null**,

​      "rank": **null**,

​      "secretsDegree": "4",

​      "gender": "MALE",

​      "phoneNumber": "13992911988",

​      "type": "INTERNAL",

​      "tempPersonType": **null**,

​      "entryDate": -2207462400000,

​      "quitDate": **null**,

​      "bracelet": "869266060644371",

​      "jobStatusCode": "ON_JOB",

​      "isSynced": **false**

​    }

  ],

  "supplier": **null**,

  "manHourList": [],

  "taskItemList": [],

  "cooperateWithStaff": "张三",

  "headOfSecurityAccount": {

​    "id": "645544035515125761",

​    "uuid": "4ef9fa62-8378-4480-b3da-5836a7981e70",

​    "loginName": "lisb",

​    "accountName": "lisb_1631839291693",

​    "personName": "李帅波",

​    "areas": [],

​    "dept": **null**,

​    "majors": [],

​    "posts": [],

​    "jobName": **null**,

​    "name": "李帅波"

  },

  "riskList": [],

  "findDate": 1776823502376,

  "expectDate": 1776909902376

}

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 工单ID |
| code | String | 工单编码 |
| taskType | String | 任务类型 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 维护描述 |
| status | String | 工单状态 |

出参：

{

  "status": "success",

  "data": {

​    "id": "1253659344977809409",

​    "createdBy": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",

​    "createdDate": 1776825279707,

​    "lastModifiedBy": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",

​    "lastModifiedDate": 1776825279765,

​    "orgId": "604034056782368769",

​    "tenantId": **null**,

​    "remark": **null**,

​    "sequenceTime": **null**,

​    "bizVariable": **null**,

​    "uuid": "22a6507e-81d8-4bd1-a8ba-9106435241bb",

​    "sortOrder": **null**,

​    "code": "PWO202604220002",

​    "maintTaskMode": **null**,

​    "major": "JIXIE",

​    "taskType": "WEIXIU",

​    "taskSource": **null**,

​    "maintPlan": **null**,

​    "inspectPlan": **null**,

​    "bugReport": **null**,

​    "equipment": {

​      "id": "24153",

​      "uuid": "a0a24f27694342c58c372751ccb91660",

​      "code": "2111-AF01",

​      "name": "板式喂料机",

​      "equipmentModel": {

​        "id": "703175684805120001",

​        "uuid": "b65f00f0-0d99-4ed8-bc62-76e2247a2695",

​        "code": "B2300×10000mm",

​        "name": "板式喂料机"

​      },

​      "spec": "型号： B2300×10000mm \n链板宽度：2300mm \n中心距：10000mm \n给料能力：850-900t/h，max.1100t/h \n给料速度：0.116-0.12m/s \n拉紧行程：400mm \n安装角度：18°",

​      "hasEqtItem": **true**,

​      "areaId": "654762495822548992",

​      "levelCode": "09622",

​      "ziChanType": **null**

​    },

​    "maintDesc": "333",

​    "completeDesc": **null**,

​    "status": "XINJIAN",

​    "scheduleStartDate": 1776823502380,

​    "scheduleEndDate": 1776909902380,

​    "maintTaskStartDate": **null**,

​    "maintTaskEndDate": **null**,

​    "leaderAccount": {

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

​    "team": **null**,

​    "entrustType": "NEIBU",

​    "department": {

​      "id": "609319077139206145",

​      "code": **null**,

​      "orgId": "604034056782368769",

​      "tenantId": **null**,

​      "uuid": "5c5b504c-c400-418f-8dac-096fd7facfd3",

​      "depName": "党群纪检工作部",

​      "guarders": [

​        {

​          "id": "872858617475256322",

​          "name": **null**,

​          "code": **null**,

​          "orgId": "604034056782368769",

​          "tenantId": **null**,

​          "uuid": "3b2ebf99-7395-4c61-8a09-7d3372a00f31",

​          "accountName": "fanjb_1686035311334",

​          "personName": "范俊波",

​          "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​          "department": **null**,

​          "posts": []

​        }

​      ],

​      "manager": {

​        "id": "826736043502882817",

​        "name": **null**,

​        "code": **null**,

​        "orgId": "604034056782368769",

​        "tenantId": **null**,

​        "uuid": "a0414db7-8c3c-4e5f-a59f-40b621e68637",

​        "accountName": "wangwh_1675038832779",

​        "personName": "王文合",

​        "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​        "department": **null**,

​        "posts": []

​      },

​      "name": "党群纪检工作部",

​      "depNo": **null**

​    },

​    "supplier": **null**,

​    "actualExecutorAccount": **null**,

​    "needStop": **null**,

​    "stopHour": **null**,

​    "attachmentPackage": {

​      "id": "1253659345145581569",

​      "createdBy": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",

​      "createdDate": 1776825279747,

​      "lastModifiedBy": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",

​      "lastModifiedDate": 1776825279747,

​      "orgId": "604034056782368769",

​      "tenantId": **null**,

​      "remark": **null**,

​      "sequenceTime": **null**,

​      "bizVariable": **null**,

​      "name": **null**,

​      "attachments": []

​    },

​    "checkConclusion": **null**,

​    "instanceId": "17135933",

​    "taskItemList": [],

​    "accountNames": "王军平",

​    "accountList": [

​      {

​        "id": "635779757488754689",

​        "name": **null**,

​        "code": **null**,

​        "orgId": "604034056782368769",

​        "tenantId": **null**,

​        "uuid": "592a5156-6e75-4b61-b2ba-a71d5d353510",

​        "accountName": "wangjp_1629511306398",

​        "personName": "王军平",

​        "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​        "department": **null**,

​        "posts": []

​      }

​    ],

​    "checkerName": "",

​    "taskCheckList": [],

​    "riskList": [],

​    "manHourList": [],

​    "maintenanceCost": **null**,

​    "materialCost": **null**,

​    "artificialCost": **null**,

​    "finderAccount": **null**,

​    "acceptanceAttachmentPackage": **null**,

​    "wfInstanceId": "17135933",

​    "latestTaskCheck": **null**,

​    "baseAccountDTOList": [

​      {

​        "id": "629325887908630528",

​        "name": **null**,

​        "code": **null**,

​        "orgId": "604034056782368769",

​        "tenantId": **null**,

​        "uuid": "dcc5ee8c-ef5e-4d83-a5bc-aa54033a6003",

​        "accountName": "kisen3_1627972583983",

​        "personName": "kisen3",

​        "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​        "department": {

​          "id": "777476270932905984",

​          "code": **null**,

​          "orgId": "604034056782368769",

​          "tenantId": **null**,

​          "uuid": "05ea0086-d770-490c-8813-2b387c414493",

​          "depName": "南京凯盛",

​          "guarders": [],

​          "manager": {

​            "id": "604035653662953472",

​            "name": **null**,

​            "code": **null**,

​            "orgId": "604034056782368769",

​            "tenantId": **null**,

​            "uuid": "668300ef-7840-490d-8b90-5160c77d1fbf",

​            "accountName": "zq_1621942922270",

​            "personName": "张琦",

​            "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​            "department": **null**,

​            "posts": []

​          },

​          "name": "南京凯盛",

​          "depNo": **null**

​        },

​        "posts": []

​      }

​    ],

​    "headOfSecurityAccount": {

​      "id": "645544035515125761",

​      "name": **null**,

​      "code": **null**,

​      "orgId": "604034056782368769",

​      "tenantId": **null**,

​      "uuid": "4ef9fa62-8378-4480-b3da-5836a7981e70",

​      "accountName": "lisb_1631839291693",

​      "personName": "李帅波",

​      "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",

​      "department": **null**,

​      "posts": []

​    },

​    "cooperateWithStaff": "张三",

​    "delayDescription": **null**,

​    "maintenanceTaskAlarmSeverityCode": 0,

​    "maintenanceTaskAlarmSeverityMsg": **null**,

​    "maintDataSource": "SHOUDONGBAOYANG",

​    "sourceCompany": **null**,

​    "taskCode": **null**,

​    "maintainPlanDescription": **null**

  }

}

### 批量完工

• API路径: `/imom-business-equipment/w/tasks/batchComplete`
• 请求方法: POST
• 接口描述: 用于批量完成工单
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| ids | List<Long> | 工单ID列表 |
| maintTaskStartDate | Date | 维护开始日期 |
| maintTaskEndDate | Date | 维护结束日期 |
| completeDesc | String | 完成说明 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| message | String | 批量完工结果 |

### 批量派工

• API路径: `/imom-business-equipment/w/tasks/batchDispatch`
• 请求方法: POST
• 接口描述: 用于批量派工
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| ids | List<Long> | 工单ID列表 |
| accountList | List<Object> | 人员列表 |
| cooperateWithStaff | String | 配合人员 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| message | String | 批量派工结果 |

### 批量延期

• API路径: `/imom-business-equipment/w/tasks/batchDelay`
• 请求方法: POST
• 接口描述: 用于批量延期工单
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| ids | List<Long> | 工单ID列表 |
| delayDescription | String | 延期说明 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| success | Boolean | 是否成功 |

### 统计工作流每个状态的数量

• API路径: `/imom-business-equipment/w/tasksWorkFlow/countStateNum`
• 请求方法: POST
• 接口描述: 用于统计工作流每个状态的数量
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| stateCountMap | Object | 状态数量映射 |

### 获取保养提醒和历史

• API路径: `/imom-business-equipment/w/tasks/getMaintReminderAndHistory`
• 请求方法: POST
• 接口描述: 用于获取保养提醒和历史
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| levelCode | String | 层级编码 |
| type | String | 类型 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |
| gran | String | 时间粒度 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| reminder | Object | 提醒信息 |
| history | List<Object> | 历史记录列表 |

### 获取保养物料消耗

• API路径: `/imom-business-equipment/w/tasks/getMaintMaterialConsume`
• 请求方法: POST
• 接口描述: 用于获取保养物料消耗
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| materialCode | String | 物料编码 |
| materialName | String | 物料名称 |
| consumeNum | BigDecimal | 消耗数量 |
| unit | String | 单位 |

### 获取任务来源统计

• API路径: `/imom-business-equipment/w/tasks/getTaskSourceStatistics`
• 请求方法: POST
• 接口描述: 用于获取任务来源统计
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| sourceDistribution | Object | 来源分布 |

### 获取任务状态统计

• API路径: `/imom-business-equipment/w/tasks/getTaskStatusStatistics`
• 请求方法: POST
• 接口描述: 用于获取任务状态统计
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| levelCode | String | 层级编码 |
| nodeType | String | 节点类型 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |
| taskType | String | 任务类型 |
| hasChild | Boolean | 是否包含子节点 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| total | Integer | 总任务数 |
| pending | Integer | 待处理任务数 |
| executing | Integer | 执行中任务数 |
| completed | Integer | 已完成任务数 |

### 获取当前用户的待执行任务数（移动端）

• API路径: `/imom-business-equipment/w/operationApp/comprehensiveDaiZhiXingNum`
• 请求方法: POST
• 接口描述: 用于获取当前用户的待执行任务数（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| maintTaskNum | Integer | 保养任务数 |
| repairTaskNum | Integer | 维修任务数 |
| inspectTaskNum | Integer | 检验任务数 |

### 获取维修任务（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/getRepairTasks`
• 请求方法: POST
• 接口描述: 用于获取维修任务列表（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |
| addition | Object | 附加参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务ID |
| code | String | 任务编码 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 维修描述 |
| status | String | 任务状态 |

### 更新检验任务（移动端）

• API路径: `/imom-business-equipment/w/{bizurl}/{id}/update?menuNo=inspectWork`
• 请求方法: PUT
• 接口描述: 用于更新检验任务（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| maintDesc | String | 维护描述 |
| scheduleStartDate | Date | 计划开始日期 |
| scheduleEndDate | Date | 计划结束日期 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 工单ID |
| code | String | 工单编码 |
| taskType | String | 任务类型 |
| equipmentName | String | 设备名称 |
| maintDesc | String | 维护描述 |
| status | String | 工单状态 |

## 7. 设备配置模块

### 审核配置

• API路径: `/imom-business-equipment/w/auditConfigs`
• 请求方法: POST
• 接口描述: 用于获取审核配置列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 审核配置ID |
| name | String | 配置名称 |
| type | String | 配置类型 |
| status | String | 配置状态 |

## 8. 设备扫描模块

### 创建扫码记录

• API路径: `/imom-business-equipment/w/eqtScanCodeRecords/create`
• 请求方法: POST
• 接口描述: 用于创建设备扫码记录
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| equipmentId | Long | 设备ID |
| scanCode | String | 扫码内容 |
| scanTime | Date | 扫码时间 |
| scanType | String | 扫码类型 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 扫码记录ID |
| equipmentId | Long | 设备ID |
| scanCode | String | 扫码内容 |
| scanTime | Date | 扫码时间 |
| scanType | String | 扫码类型 |

## 9. 设备分析模块

### 综合统计

• API路径: `/imom-business-equipment/w/eqt/stas/comprehensiveStas`
• 请求方法: POST
• 接口描述: 用于获取设备综合统计信息
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| hasChild | Boolean | 是否包含子节点 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| latestPatrolTime | Date | 最新巡检时间 |
| latestPatrolPerson | String | 最新巡检人员 |
| latestMaintTime | Date | 最新保养时间 |
| latestMaintPerson | String | 最新保养人员 |
| latestBugTime | Date | 最新缺陷时间 |
| latestBugPerson | String | 最新缺陷人员 |
| latestRepairTime | Date | 最新维修时间 |
| latestRepairPerson | String | 最新维修人员 |

### 获取任务物料统计TopN

• API路径: `/imom-business-equipment/w/taskItemMaterials/getTaskMaterialForStatisTopN`
• 请求方法: POST
• 接口描述: 用于获取任务物料统计TopN
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |
| id | Long | 节点ID |
| nodeType | String | 节点类型 |
| levelCode | String | 层级编码 |
| startDate | Long | 开始时间 |
| endDate | Long | 结束时间 |
| topN | Integer | 数量 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| materialCode | String | 物料编码 |
| materialName | String | 物料名称 |
| consumeNum | BigDecimal | 消耗数量 |
| amount | BigDecimal | 总金额 |

## 10. 设备运行状态模块

### 根据设备ID查询运行状态

• API路径: `/imom-business-equipment/w/factoryObjectParams/{eqtId}/findEqtRunningStatus`
• 请求方法: GET
• 接口描述: 用于根据设备ID查询运行状态
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| eqtId | Long | 设备ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| status | String | 运行状态 |

### 根据参数ID查询设备运行状态

• API路径: `/imom-business-equipment/w/factoryObjectParams/{id}/findEqtRunningStatus`
• 请求方法: GET
• 接口描述: 用于根据参数ID查询设备运行状态
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 工厂对象参数ID (路径参数) |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| status | String | 运行状态 |

## 11. 设备其他相关模块

### 设备故障排除

• API路径: `/imom-business-equipment/w/eqtEquipmentTroubleshootings`
• 请求方法: POST
• 接口描述: 用于获取设备故障排除列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 故障排除ID |
| equipmentId | Long | 设备ID |
| troubleshootingDesc | String | 故障排除描述 |
| createDate | Date | 创建日期 |

### 设备维护标准

• API路径: `/imom-business-equipment/w/eqtEquipmentMaintenanceStandards`
• 请求方法: POST
• 接口描述: 用于获取设备维护标准列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 维护标准ID |
| equipmentId | Long | 设备ID |
| standardDesc | String | 标准描述 |
| createDate | Date | 创建日期 |

### 任务项目搜索

• API路径: `/imom-business-equipment/w/taskItems/searchPost`
• 请求方法: POST
• 接口描述: 用于搜索任务项目
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务项目ID |
| taskId | Long | 工单ID |
| maintItemId | Long | 保养项目ID |
| sortOrder | Integer | 排序顺序 |

### 任务物料搜索

• API路径: `/imom-business-equipment/w/taskItemMaterials/searchPost`
• 请求方法: POST
• 接口描述: 用于搜索任务物料
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 任务物料ID |
| taskItemId | Long | 任务项目ID |
| materialId | Long | 物料ID |
| quantity | BigDecimal | 数量 |

### 设备保养项目物料搜索

• API路径: `/imom-business-equipment/w/equipmentMaintItemMaterials/searchPost`
• 请求方法: POST
• 接口描述: 用于搜索设备保养项目物料
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 设备保养项目物料ID |
| equipmentMaintItemId | Long | 设备保养项目ID |
| materialId | Long | 物料ID |
| quantity | BigDecimal | 数量 |

### TPM检验标准

• API路径: `/imom-business-equipment/w/eqtTpmInspectionStandards`
• 请求方法: POST
• 接口描述: 用于获取TPM检验标准列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 检验标准ID |
| code | String | 标准编码 |
| name | String | 标准名称 |
| standardDesc | String | 标准描述 |

### TPM标准润滑

• API路径: `/imom-business-equipment/w/eqtTpmStandardLubrications`
• 请求方法: POST
• 接口描述: 用于获取TPM标准润滑列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 润滑标准ID |
| code | String | 标准编码 |
| name | String | 标准名称 |
| lubricationDesc | String | 润滑描述 |

### TPM备件更换

• API路径: `/imom-business-equipment/w/eqtTpmSparePartsReplacements`
• 请求方法: POST
• 接口描述: 用于获取TPM备件更换列表
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| condition | Object | 查询条件 |
| page | Object | 分页参数 |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| id | Long | 更换标准ID |
| code | String | 标准编码 |
| name | String | 标准名称 |
| replacementDesc | String | 更换描述 |

### 获取所有工作流信息（移动端）

• API路径: `/imom-business-equipment/w/operationApp/getAllWorkFlowInfo`
• 请求方法: POST
• 接口描述: 用于获取所有工作流信息（移动端）
• 请求参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| orgId | Long | 组织ID |

• 响应参数:

| 名称 | 类型 | 描述 |
|------|------|------|
| workflowId | Long | 工作流ID |
| workflowName | String | 工作流名称 |
| workflowType | String | 工作流类型 |

# 设备分页查询 API 文档

本文档仅解析 **EquipmentController** 中 **POST `/imom-business-equipment/w/equipments`**（获取分页数据 `search`）接口，格式与 `移动端API文档.md`、`设备标准API文档.md` 保持一致。

**说明**：代码返回类型为 `RestPageDTO<EquipmentDTO>`；你提供的响应示例使用 `status` / `data` / `pageable` 结构，与框架分页封装等价，下文在保留 JSON 原样的同时说明对应关系。

---

## 1. 接口说明

### 1.1 获取设备分页列表（search）

- **URL**: `/imom-business-equipment/w/equipments`
- **方法**: POST
- **功能描述**: 按 `WebRequest` 中的查询条件与分页参数，分页查询设备列表。
- **Controller**: `EquipmentController.search`
- **实现要点**:
  - 入参：`WebRequest`（`condition`、`page`、`addition` 可为 Map）
  - 调用：`equipmentService.search(webRequest.getCondition(), (Map<String, Object>) webRequest.getAddition(), webRequest.getPage(), QEquipment.equipment)`
  - 出参：`equipmentConvertor.toRestDTO(models)` → `RestPageDTO<EquipmentDTO>`

---

## 2. 入参与出参示例（原样保留）

### 2.1 入参示例（请求体 WebRequest）

```json
{
    "page": {
        "orders": [
            {
                "property": "id",
                "direction": "ASC"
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
                "property": null,
                "value": null,
                "type": null,
                "operator": null,
                "connect": "OR",
                "children": [
                    {
                        "property": "code",
                        "value": [
                            "22"
                        ],
                        "operator": "LIKE",
                        "connect": "SINGLE",
                        "children": null
                    },
                    {
                        "property": "name",
                        "value": [
                            "22"
                        ],
                        "operator": "LIKE",
                        "connect": "SINGLE",
                        "children": null
                    }
                ]
            }
        ]
    }
}
```

### 2.2 出参示例（响应体）

```json
{
    "status": "success",
    "data": [
        {
            "id": "24313",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1633961859000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "b1d1023395ea4e5784c4479a47197430",
            "code": "2211-AF01",
            "name": "板式喂料机",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "85",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "5309b835b5854d2e85db0455d5adcd13",
                "code": "FEEDER",
                "name": "喂料设备",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "规格：B1600×15000mm\n宽度：1600mm\n斜度：23°\n输送物料：砂岩等辅料\n密度：1.45t/m3\n粒度：≤250~300mm\n输送量：380~400t/h\n给料速度：0.115-0.012m/s",
            "rfid": null,
            "abcType": "B",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "08244",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 18042,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24314",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1651711071000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "c51c87f69cfb4f53b18f06cdf96c0458",
            "code": "2211-BC01",
            "name": "带式输送机",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "21",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "c7ab3ede06fc41c782c578d1f0d11d27",
                "code": "CONVERYOR",
                "name": "输送设备",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "规格：B1200×33509mm\n输送物料：砂岩等辅料\n输送量：500t/h\n带速：1.25 m/s\n角度：10°\n头尾轮水平距离：33000mm\n头尾轮高差:5819mm\n头轮直径：Ф630mm \n尾轮直径：Ф630mm \n拉紧装置:尾部螺旋拉紧  S=500mm\n装配形式：5型\n驱动组合号：463",
            "rfid": "8D88E6CC",
            "abcType": "B",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "08245",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 18043,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": true,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24315",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1633961859000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "c6f1b55bf98948c38660486bc6abc456",
            "code": "2211-BG01",
            "name": "制动器",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "104",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "eaffc9ee269344509e7cba1c769562c2",
                "code": "GEAR",
                "name": "传动装置",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "功率：200W",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24314",
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "0824510001",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 1,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24316",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1634006650000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "7d5bc8472ea74914956eb68a33b70f14",
            "code": "2211-BV01",
            "name": "蝶阀",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "63",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "b80404879cdb4a348504dbd5ef36eab3",
                "code": "AVALVE",
                "name": "气、液阀",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "规格：DN600\n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "08812",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 18610,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24317",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1633961859000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "9c96b5c79c43409a815b4892871b474b",
            "code": "2211-AF01.M01",
            "name": "电动机（右装）",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "104",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "eaffc9ee269344509e7cba1c769562c2",
                "code": "GEAR",
                "name": "传动装置",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "功率：55kW\n电压：380V  50Hz\n型式：减速电机，变频调速",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24313",
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "0824400001",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 5,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24318",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1633999056000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "a23661b1ca9947748f330bf9657b98a2",
            "code": "2211-IM01.M01",
            "name": "电动机（右装）",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "104",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "eaffc9ee269344509e7cba1c769562c2",
                "code": "GEAR",
                "name": "传动装置",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "功率：500kW\n电压：10kV",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24325",
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "0855700001",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 3,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24319",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1634006651000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "a5761d51ab224a80b46236cc5d0db7c4",
            "code": "2211-RF01.M01",
            "name": "电动机",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "104",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "eaffc9ee269344509e7cba1c769562c2",
                "code": "GEAR",
                "name": "传动装置",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "型式：\n功率：1.5 kW",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24341",
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "0881500001",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 3,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24320",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1633961859000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "235cc8bd168445068574bc74beded5f9",
            "code": "2211-FN01.M01",
            "name": "电动机",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "104",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "eaffc9ee269344509e7cba1c769562c2",
                "code": "GEAR",
                "name": "传动装置",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "功率：18.5kW\n转速：1450r/min\n电压：380V  50Hz",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24323",
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "0824700001",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 5,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24321",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "62d533af-fd01-4c67-be0d-cd60186d4ecb",
            "lastModifiedDate": 1634006651000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "7681c349c9c44ea3a04c802538989378",
            "code": "2211-BC01.M01",
            "name": "电动机",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "104",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "eaffc9ee269344509e7cba1c769562c2",
                "code": "GEAR",
                "name": "传动装置",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "功率：37kW\n转速：1480r/min\n电压：380V",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24324",
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "0881300001",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 5,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": false,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        },
        {
            "id": "24322",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "865b98bf-0ad2-4c0c-acf5-e1b11196039a",
            "lastModifiedDate": 1640587447000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "d660c332805845f38d1dfd96298f3585",
            "code": "2211-BF01",
            "name": "袋式收尘器",
            "equipmentModel": null,
            "equipmentCategory": {
                "id": "96",
                "createdBy": null,
                "createdDate": 1622195268000,
                "lastModifiedBy": null,
                "lastModifiedDate": null,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "804393659e494667b8b4bbfb47dd4282",
                "code": "FILTER",
                "name": "收尘设备",
                "parentId": null,
                "status": "SHENGXIAO"
            },
            "spec": "型号规格：\n处理风量：13390m3/h\n总过滤面积：275m2\n滤袋总数：224条\n袋室数：7个\n含尘浓度：进口：＜200g/m3\n                 出口：≤10 mg/Nm3\n阻力损失：1470-1770 Pa\n承受负压：＜6000 Pa\n清灰压缩空气耗气量：1.5Nm3/min\n喷吹压力：0.5~0.7MPa\n净过滤风速：＜0.85m/min\n进气高度：2700mm",
            "rfid": "BD2F27CD",
            "abcType": "B",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654445116823457792",
                "name": "原料入堆组",
                "code": "GB01",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "654444665713479680",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110091001",
                "sortOrder": 1
            },
            "levelCode": "08246",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 18044,
            "hasEqtItem": false,
            "equipmentAttributes": [],
            "equipmentSpares": [],
            "technologyDocs": [],
            "installCheckRecords": [],
            "photo": null,
            "runningStatusEnum": null,
            "flag": true,
            "eqtEquipmentMaintenanceStandards": [],
            "eqtEquipmentTroubleshootings": [],
            "collectionFlag": false,
            "eqtTpmInspectionStandards": [],
            "eqtTpmStandardLubrications": [],
            "eqtTpmSparePartsReplacements": [],
            "tpmImportFlag": false
        }
    ],
    "pageable": {
        "totalElements": 724,
        "numberOfElements": 10,
        "totalPages": 73,
        "number": 0,
        "first": true,
        "last": false,
        "size": 10,
        "toNumber": 10,
        "fromNumber": 1
    }
}
```

---

## 3. 入参字段详解（WebRequest）

本接口请求体为 `WebRequest`，本示例中**未传 `addition`**（可为 null 或省略）；`equipmentService.search` 会将 `addition` 转为 `Map<String,Object>` 参与查询（具体业务键以服务端实现为准）。

| 字段名    | 类型       | 描述                         |
| --------- | ---------- | ---------------------------- |
| condition | Condition  | 查询条件树                   |
| page      | Page       | 分页与排序                   |
| addition  | Object/Map | 可选附加参数（本示例未出现） |

### 3.1 page（分页与排序）

| 字段名 | 类型          | 描述                      |
| ------ | ------------- | ------------------------- |
| orders | List\<Order\> | 排序项列表                |
| page   | Integer       | 页码，从 0 开始（示例 0） |
| size   | Integer       | 每页条数（示例 10）       |

**Order（orders 元素）**

| 字段名    | 类型   | 描述                     |
| --------- | ------ | ------------------------ |
| property  | String | 排序字段（示例 `id`）    |
| direction | String | 排序方向：`ASC` / `DESC` |

### 3.2 condition（条件树）

| 字段名   | 类型        | 描述                                              |
| -------- | ----------- | ------------------------------------------------- |
| property | String/null | 顶层条件字段，示例为 null                         |
| value    | Object/null | 顶层条件值                                        |
| type     | String/null | 类型（可空）                                      |
| operator | String/null | 操作符（可空）                                    |
| connect  | String      | 与子节点逻辑：`AND` 表示 children 之间按 AND 组合 |
| children | List        | 子条件列表                                        |

**本示例逻辑含义**（与 JSON 结构对应）：

1. **第一条子条件**（`connect: SINGLE`）：`orgId` **等于** `604034056782368769`。
2. **第二条子条件**（`connect: OR`，自身 `property` 等为 null）：其 `children` 内两条为 **OR** 关系：
   - `code` **LIKE** `%22%`（值列表为 `["22"]`，具体匹配规则以 `getPredicateFromConditon` 实现为准）
   - **或** `name` **LIKE** `%22%`

整体与第一条 **AND** 组合：  
`orgId = 指定组织 AND (code LIKE ... OR name LIKE ...)`。

**单条叶子条件（children 内元素）字段**

| 字段名   | 类型      | 描述            |
| -------- | --------- | --------------- |
| property | String    | 实体属性名      |
| value    | List      | 条件值列表      |
| operator | String    | 如 `EQ`、`LIKE` |
| connect  | String    | 如 `SINGLE`     |
| children | null/List | 嵌套子条件      |

---

## 4. 出参字段详解

### 4.1 与 RestPageDTO 的对应关系

代码返回：`RestPageDTO<EquipmentDTO>`，常见字段为 `success`、`code`、`message`、`data`（Spring `Page`）。

你提供的 JSON：

| 字段     | 含义                                                         |
| -------- | ------------------------------------------------------------ |
| status   | 业务/网关层成功标识，示例 `"success"`，通常对应 `success=true` |
| data     | 当前页 `EquipmentDTO` 列表，对应 `Page.getContent()`         |
| pageable | 分页元数据，对应总条数、页码、是否首尾页等                   |

### 4.2 pageable 内字段

| 字段名           | 类型    | 描述                              |
| ---------------- | ------- | --------------------------------- |
| totalElements    | Long    | 总记录数（示例 724）              |
| numberOfElements | Integer | 当前页条数（示例 10）             |
| totalPages       | Integer | 总页数（示例 73）                 |
| number           | Integer | 当前页码，从 0 开始（示例 0）     |
| first            | Boolean | 是否第一页                        |
| last             | Boolean | 是否最后一页                      |
| size             | Integer | 每页大小                          |
| fromNumber       | Integer | 当前页起始序号（从 1 起，示例 1） |
| toNumber         | Integer | 当前页结束序号（示例 10）         |

---

## 5. 继承关系说明

| 类型 | 类名                   | 继承关系                                                     |
| ---- | ---------------------- | ------------------------------------------------------------ |
| DTO  | EquipmentDTO           | 继承 **BaseBizDTO**                                          |
| DTO  | EquipmentCategoryDTO   | 继承 **BaseBizDTO**                                          |
| DTO  | EquipmentModelDTO      | 继承 **BaseBizDTO**（本示例 `equipmentModel` 均为 null）     |
| Bean | Equipment              | 继承 **BaseBizModel**，表 `eqt_equipment`                    |
| Bean | EquipmentCategory      | 继承 **BaseBizModel**，表 `eqt_equipment_category`           |
| 区域 | BaseAreaDTO / BaseArea | 区域信息在 DTO 中为 **BaseAreaDTO**（SDK），实体为 **BaseArea**（SDK） |

---

## 6. EquipmentDTO 字段详细解析（data 列表元素）

继承 **BaseBizDTO** 的字段：`id`、`tenantId`、`orgId`、`createdDate`、`lastModifiedDate`、`createdBy`、`lastModifiedBy`、`remark`、`sequenceTime`、`bizVariable` 等（与示例 JSON 一致）。下表对 **本类字段** 及类类型继续解析引用。

| 字段名                           | 类型                          | 描述                 | 继续解析                        |
| -------------------------------- | ----------------------------- | -------------------- | ------------------------------- |
| uuid                             | String                        | 设备 UUID            | —                               |
| code                             | String                        | 设备编号             | —                               |
| name                             | String                        | 设备名称             | —                               |
| equipmentModel                   | EquipmentModelDTO             | 设备型号             | 本示例为 null；非空时见 **7.3** |
| equipmentCategory                | EquipmentCategoryDTO          | 设备类别             | **7.1**                         |
| spec                             | String                        | 规格说明（可含换行） | —                               |
| rfid                             | String                        | RFID 号              | —                               |
| abcType                          | ABCTypeEnum                   | ABC 分类             | **8.1**                         |
| major                            | MajorEnum                     | 专业                 | **8.1**                         |
| keeper                           | BaseAccountDTO                | 保管人（SDK）        | **7.4**                         |
| department                       | BaseDepartmentDTO             | 使用部门（SDK）      | **7.4**                         |
| serviceLife                      | BigDecimal                    | 使用年限             | —                               |
| warrantyLife                     | BigDecimal                    | 保修年限             | —                               |
| exFactoryDate                    | Date                          | 出厂日期             | —                               |
| becomeDueDate                    | Date                          | 到期日期             | —                               |
| parentId                         | Long/String                   | 父设备 ID            | —                               |
| area                             | BaseAreaDTO                   | 所属区域             | **7.2**                         |
| levelCode                        | String                        | 设备层级编码         | —                               |
| level                            | Integer                       | 层级深度             | —                               |
| supplier                         | SupplierDTO                   | 供应商               | **7.4**                         |
| manufacturer                     | SupplierDTO                   | 制造商               | **7.4**                         |
| nodeType                         | NodeTypeEnum                  | 设备节点类型         | **8.1**                         |
| status                           | String                        | 状态                 | —                               |
| ziChanType                       | ZiChanTypeEnum                | 资产类别             | **8.1**                         |
| sortOrder                        | Integer                       | 排序号               | —                               |
| hasEqtItem                       | Boolean                       | 是否下挂设备保养项目 | —                               |
| equipmentAttributes              | List\<EquipmentAttributeDTO\> | 设备属性             | 示例为空数组                    |
| equipmentSpares                  | List\<EquipmentSpareDTO\>     | 备件                 | 示例为空数组                    |
| technologyDocs                   | List\<TechnologyDocDTO\>      | 技术文档             | 示例为空数组                    |
| installCheckRecords              | List\<InstallCheckRecordDTO\> | 安装检测记录         | 示例为空数组                    |
| photo                            | CommonAttachmentPackageDTO    | 照片附件包（SDK）    | **7.4**                         |
| runningStatusEnum                | RunningStatusEnum             | 运行状态             | **8.1**                         |
| flag                             | Boolean                       | 是否已绑巡检方案     | —                               |
| eqtEquipmentMaintenanceStandards | List\<…\>                     | 检修标准             | 示例为空数组                    |
| eqtEquipmentTroubleshootings     | List\<…\>                     | 故障处理             | 示例为空数组                    |
| collectionFlag                   | Boolean                       | 是否收藏             | —                               |
| eqtTpmInspectionStandards        | List\<…\>                     | TPM 巡检标准         | 示例为空数组                    |
| eqtTpmStandardLubrications       | List\<…\>                     | TPM 润滑标准         | 示例为空数组                    |
| eqtTpmSparePartsReplacements     | List\<…\>                     | TPM 备件更换标准     | 示例为空数组                    |
| tpmImportFlag                    | Boolean                       | TPM 是否已导入       | —                               |

---

## 7. 嵌套 DTO / SDK 类型字段解析

### 7.1 EquipmentCategoryDTO（equipmentCategory）

继承 **BaseBizDTO**。

| 字段名                              | 类型        | 描述                 | 来源 |
| ----------------------------------- | ----------- | -------------------- | ---- |
| id                                  | Long/String | 主键                 | 继承 |
| tenantId                            | Long/String | 租户                 | 继承 |
| orgId                               | Long/String | 组织                 | 继承 |
| createdDate / lastModifiedDate      | Long/Date   | 时间                 | 继承 |
| createdBy / lastModifiedBy          | String      | 操作人               | 继承 |
| remark / sequenceTime / bizVariable | 各类        | 扩展字段             | 继承 |
| uuid                                | String      | 类别 UUID            | 本类 |
| code                                | String      | 类别编码             | 本类 |
| name                                | String      | 类别名称             | 本类 |
| parentId                            | Long/String | 父类别 ID            | 本类 |
| status                              | String      | 状态（如 SHENGXIAO） | 本类 |

### 7.2 BaseAreaDTO（area，SDK）

示例中出现的字段逐字段说明：

| 字段名    | 类型        | 描述                         |
| --------- | ----------- | ---------------------------- |
| id        | String      | 区域 ID                      |
| name      | String      | 区域名称                     |
| code      | String      | 区域编码                     |
| orgId     | String      | 组织 ID                      |
| tenantId  | String/null | 租户 ID                      |
| parentId  | String      | 父区域 ID                    |
| type      | String      | 区域类型（如 GONGYIDANYUAN） |
| level     | String      | 层级                         |
| levelCode | String      | 层级编码                     |
| sortOrder | Integer     | 排序                         |

### 7.3 EquipmentModelDTO（equipmentModel，本示例均为 null）

继承 **BaseBizDTO**，典型字段包括：`uuid`、`code`、`name` 等（与 `EquipmentModel` 实体对应）。本响应未返回对象，故无实例字段可列。

### 7.4 SDK / 业务 DTO（示例中为 null 的类字段）

| 类型                       | 说明                                  |
| -------------------------- | ------------------------------------- |
| BaseAccountDTO             | 账户信息，常见 id、name、loginName 等 |
| BaseDepartmentDTO          | 部门信息，常见 id、name、code 等      |
| SupplierDTO                | 供应商/制造商 DTO                     |
| CommonAttachmentPackageDTO | 附件包，常见 id 与附件列表            |

---

## 8. Bean 实体字段解析

### 8.1 Equipment（eqt_equipment，继承 BaseBizModel）

与 DTO 对应的主要持久化字段（不含集合懒加载细节）：

| 字段名                        | 类型                    | 列/关联               | 描述            |
| ----------------------------- | ----------------------- | --------------------- | --------------- |
| id 等                         | —                       | —                     | 同 BaseBizModel |
| uuid                          | String                  | uuid(40)              | UUID            |
| code                          | String                  | code(30)              | 设备编号        |
| name                          | String                  | name(50)              | 设备名称        |
| equipmentModel                | EquipmentModel          | equipment_model_id    | 型号            |
| equipmentCategory             | EquipmentCategory       | equipment_category_id | 类别            |
| spec                          | String                  | spec(500)             | 规格            |
| rfid                          | String                  | rfid(32)              | RFID            |
| abcType                       | ABCTypeEnum             | abc_type              | ABC             |
| major                         | MajorEnum               | major                 | 专业            |
| keeperId                      | Long                    | keeper_id             | 保管人 ID       |
| departmentId                  | Long                    | department_id         | 部门 ID         |
| serviceLife / warrantyLife    | BigDecimal              | 对应列                | 年限            |
| exFactoryDate / becomeDueDate | Date                    | 对应列                | 日期            |
| parentId                      | Long                    | parent_id             | 父设备          |
| area                          | BaseArea                | area_id               | 区域            |
| levelCode                     | String                  | level_code            | 层级编码        |
| level                         | Integer                 | level                 | 层级            |
| supplierId / manufacturerId   | Long                    | 对应列                | 供应商/制造商   |
| nodeType                      | NodeTypeEnum            | node_type             | 节点类型        |
| sortOrder                     | Integer                 | sort_order            | 排序            |
| hasEqtItem                    | Boolean                 | has_eqt_item          | 保养项目        |
| ZiChanType                    | ZiChanTypeEnum          | zichan_type           | 资产类别        |
| photo                         | CommonAttachmentPackage | photo_id              | 照片附件包      |
| flag                          | Boolean                 | flag                  | 巡检方案绑定    |

一对多集合（attributes、spares、TPM 标准等）与 DTO 中列表字段对应。

### 8.2 EquipmentCategory（eqt_equipment_category，继承 BaseBizModel）

| 字段名                    | 类型   | 描述                         |
| ------------------------- | ------ | ---------------------------- |
| uuid                      | String | UUID                         |
| code                      | String | 类别编号                     |
| name                      | String | 类别名称                     |
| parentId                  | Long   | 父类别                       |
| status                    | String | 状态                         |
| tenantId / orgId / remark | 各类   | 与 BaseBizModel/本类扩展一致 |

### 8.3 枚举简要（出参中出现的值）

- **ABCTypeEnum**：如 `B`、`C`。
- **MajorEnum**：如 `GONGYI`（工艺）。
- **NodeTypeEnum**：设备节点类型（示例为 null）。
- **ZiChanTypeEnum**：资产类别（示例为 null）。
- **RunningStatusEnum**：运行状态（示例为 null）。

---

## 9. 小结

- **接口**：`POST /imom-business-equipment/w/equipments`，`EquipmentController.search`。
- **入参**：`WebRequest`（`page` + `condition`；本例为组织 AND (编码模糊 OR 名称模糊)）。
- **出参**：分页设备列表，元素为 **EquipmentDTO**；类字段 **equipmentCategory**、**area** 已继续解析；**equipmentModel** 与 SDK 类型在示例中为 null 时仅作类型说明。
- 本文已保留你提供的**完整入参、出参 JSON**，并对每个字段及 Bean/DTO 继承关系做了逐项说明。
