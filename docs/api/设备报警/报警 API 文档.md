## 接口文档：获取告警事件列表

### 接口定义

| 项目 | 说明 |
| --- | --- |
| **URL** | `/api/imom-business-equipment/w/alarmEvents/getAlarmEventList` |
| **方法** | `POST` |
| **Content-Type** | `application/json` |

---

### 请求参数 (Request Body)

| 参数名 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `orgId` | String | 是 | 组织/机构ID |
| `nodeType` | String | 是 | 节点类型，示例：`ORG` |
| `pageNo` | Integer | 是 | 页码（从0开始） |
| `pageSize` | Integer | 是 | 每页条数 |
| `startDate` | Long | 是 | 开始时间戳 (毫秒) |
| `endDate` | Long | 是 | 结束时间戳 (毫秒) |
| `hasChild` | Boolean | 是 | 是否包含下级节点 (true/false) |
| `status` | String | 否 | 告警状态：`PENDING` (待处理), `PROCESSING` (处理中), `COMPLETED` (已关闭), null (全部) |
| `id` | String | 否 | 事件ID (通常为null) |

---

### 参数示例 (JSON)

```json
{
  "id": null,
  "pageNo": 0,
  "pageSize": 10,
  "status": "PENDING",
  "nodeType": "ORG",
  "hasChild": false,
  "startDate": 1780243200000,
  "endDate": 1782835199999,
  "orgId": "604034056782368769"
}

```

---

### 业务场景说明

* **全部告警**：`status` 设置为 `null`。
* **按状态筛选**：
* 待处理：`status: "PENDING"`
* 处理中：`status: "PROCESSING"`
* 已关闭：`status: "COMPLETED"`


* **层级查询**：`hasChild` 为 `true` 表示包含下级，`false` 表示仅查询当前节点。
* **按日查询**：通过调整 `startDate` 和 `endDate` 为当日的时间范围（如 00:00:00 到 23:59:59）。


# 设备区域树查询接口

## 接口信息

| 项目            | 内容                                                                       |
| ------------- | ------------------------------------------------------------------------ |
| 接口名称          | 查询区域及设备树                                                                 |
| 请求地址          | `/api/imom-business-equipment/w/equipments/{orgId}/areaAndEquipmentTree` |
| 请求方式          | GET                                                                      |
| Content-Type  | application/json                                                         |
| terminal-type | OPEX                                                                     |

---

## 请求参数

### Path参数

| 参数名   | 类型     | 必填 | 说明   |
| ----- | ------ | -- | ---- |
| orgId | String | 是  | 组织ID |

### 示例

```http
GET /api/imom-business-equipment/w/equipments/604034056782368769/areaAndEquipmentTree
```

---

## 请求头

| 参数名              | 是否必填 | 说明             |
| ---------------- | ---- | -------------- |
| terminal-type    | 是    | 终端类型，固定值：OPEX  |
| SESSION          | 是    | 登录会话           |
| X-Requested-With | 否    | XMLHttpRequest |

---

## 返回参数

### 顶层结构

| 字段     | 类型     | 说明   |
| ------ | ------ | ---- |
| status | String | 请求状态 |
| data   | Object | 树形数据 |

---

### TreeNode节点结构

| 字段       | 类型              | 说明            |
| -------- | --------------- | ------------- |
| id       | String          | 节点ID          |
| name     | String          | 节点名称          |
| type     | String          | 节点类型          |
| children | Array<TreeNode> | 子节点           |
| data     | Object          | 设备详情，仅EQT节点存在 |
| root     | Boolean         | 是否根设备         |

---

### type枚举

| 值    | 说明 |
| ---- | -- |
| ORG  | 组织 |
| AREA | 区域 |
| EQT  | 设备 |

---

### 设备详情(data)

| 字段         | 类型     | 说明       |
| ---------- | ------ | -------- |
| id         | String | 设备ID     |
| code       | String | 设备编码     |
| name       | String | 设备名称     |
| parentId   | String | 父设备ID    |
| sortOrder  | Number | 排序号      |
| level      | Number | 设备层级     |
| levelCode  | String | 层级编码     |
| rfid       | String | RFID编码   |
| rfidStatus | String | RFID绑定状态 |
| area       | Object | 所属区域     |

---

### area对象

| 字段   | 类型     | 说明   |
| ---- | ------ | ---- |
| id   | String | 区域ID |
| code | String | 区域编码 |
| name | String | 区域名称 |

---

## 返回示例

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
            "root": true,
            "children": [],
            "data": {
              "id": "1195729764766208000",
              "code": "自动化设备1763013792453",
              "name": "自动化设备1763013792453",
              "level": 1,
              "rfidStatus": "UNATTACTED"
            }
          }
        ]
      }
    ]
  }
}
```

---

## 业务说明

1. 返回组织下完整的区域、设备树结构。
2. 支持区域嵌套区域。
3. 支持设备挂载在区域下。
4. 支持设备挂载在设备下（设备层级结构）。
5. 前端可直接用于 Tree、TreeSelect 等树形组件展示。
6. `root=true` 表示一级设备。
7. `rfidStatus=UNATTACTED` 表示未绑定 RFID。



### 接口名称

设备健康状态统计

### 请求信息

| 项目            | 说明                                                                                    |
| ------------- | ------------------------------------------------------------------------------------- |
| URL           | `/api/imom-business-equipment/w/alarmEvents/{orgId}/statisticsHealthStatusInDiagOrOE` |
| 请求方式          | `GET`                                                                                 |
| Content-Type  | `application/json`                                                                    |
| terminal-type | `OPEX`                                                                                |

### 路径参数

| 参数名   | 类型     | 必填 | 说明   |
| ----- | ------ | -- | ---- |
| orgId | String | 是  | 组织ID |

#### 示例

```http
GET /api/imom-business-equipment/w/alarmEvents/604034056782368769/statisticsHealthStatusInDiagOrOE
```

---

### 请求参数

无

---

### 返回参数

| 参数名          | 类型      | 说明    |
| ------------ | ------- | ----- |
| status       | String  | 请求状态  |
| data         | Object  | 统计数据  |
| data.total   | Integer | 设备总数  |
| data.normal  | Integer | 正常设备数 |
| data.warning | Integer | 预警设备数 |
| data.alarm   | Integer | 告警设备数 |
| data.stop    | Integer | 停机设备数 |

---

### 返回示例

```json
{
  "status": "success",
  "data": {
    "total": 139,
    "normal": 18,
    "warning": 5,
    "alarm": 0,
    "stop": 116
  }
}
```

---

### 状态说明

| 状态      | 说明   |
| ------- | ---- |
| normal  | 正常   |
| warning | 预警   |
| alarm   | 告警   |
| stop    | 停机   |
| total   | 设备总数 |


# 接口 1：查询故障列表

## URL

`POST /api/imom-business-equipment/w/faults`

## 请求参数

```json
{
  "condition": {
    "connect": "AND",
    "children": [
      {
        "property": "isDelete",
        "value": [false],
        "operator": "EQ",
        "connect": "SINGLE"
      },
      {
        "property": "orgId",
        "value": ["604034056782368769"],
        "operator": "EQ",
        "connect": "SINGLE"
      }
    ]
  }
}
```

## 参数说明

| 字段       | 说明               |
| -------- | ---------------- |
| isDelete | 是否删除，false 表示未删除 |
| orgId    | 组织 ID            |

## 返回值

```json
{
  "status": "success",
  "data": [
    {
      "id": "故障ID",
      "code": "故障编码",
      "name": "故障名称",
      "orgId": "组织ID",
      "remark": "备注",
      "faultCategory": {
        "id": "故障分类ID",
        "code": "分类编码",
        "name": "分类名称"
      },
      "faultEqtList": []
    }
  ]
}
```

---

# 接口 2：批量修改报警事件

## URL

`POST /api/imom-business-equipment/w/alarmEvents/batchUpdate`

## 请求参数

```json
[
  {
    "id": "报警事件ID",
    "orgId": "组织ID",
    "alarmConfirm": "FAULT",
    "processContent": "处理内容",
    "processMode": "LIERUJIHUA",
    "bugRepairType": "BAOYANG",
    "suggestion": "处理建议",
    "faultEquipment": {
      "id": "设备ID",
      "uuid": "设备UUID",
      "code": "设备编码",
      "name": "设备名称"
    },
    "executorAccount": {
      "id": "执行人账号ID",
      "accountName": "账号名",
      "personName": "执行人姓名"
    },
    "faults": [
      {
        "id": "故障ID",
        "code": "故障编码",
        "name": "故障名称",
        "faultCategory": {
          "id": "故障分类ID",
          "code": "分类编码",
          "name": "分类名称"
        }
      }
    ]
  }
]
```

## 参数说明

| 字段              | 说明                     |
| --------------- | ---------------------- |
| id              | 报警事件 ID，必传             |
| alarmConfirm    | 报警确认状态，`FAULT` 表示确认为故障 |
| processContent  | 处理内容                   |
| processMode     | 处理方式                   |
| bugRepairType   | 故障维修类型                 |
| suggestion      | 处理建议                   |
| faultEquipment  | 故障设备                   |
| executorAccount | 执行人                    |
| faults          | 关联故障列表                 |

## 返回值

```json
{
  "status": "success",
  "data": [
    {
      "id": "报警事件ID",
      "alarmConfirm": "FAULT",
      "processContent": "处理内容",
      "processTime": "处理时间戳",
      "processStatus": "PROCESSING",
      "bugReport": {
        "id": "故障报修单ID",
        "code": "报修单编号",
        "description": "故障描述",
        "findDate": "发现时间"
      },
      "processAccount": {
        "id": "处理人ID",
        "accountName": "处理人账号",
        "personName": "处理人姓名"
      }
    }
  ]
}
```
