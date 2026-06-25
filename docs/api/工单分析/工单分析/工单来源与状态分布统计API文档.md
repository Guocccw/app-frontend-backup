# TaskController 工单来源与状态分布统计 API 文档

## 1. 接口清单

- 工单来源分布统计：`POST /imom-business-equipment/w/tasks/getTaskSourceStatistics`
- 工单状态分布统计：`POST /imom-business-equipment/w/tasks/getTaskStatusStatistics`

---

## 2. 工单来源分布统计

### 2.1 URL

`/imom-business-equipment/w/tasks/getTaskSourceStatistics`

### 2.2 入参实例

```json
{
    "type": "ORG",
    "levelCode": "null",
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
```

### 2.3 出参实例

```json
{
    "status": "success",
    "data": {
        "taskSourceNums": {
            "source": [
                30,
                3
            ],
            "type": [
                "BAOYANG",
                "WEIXIU"
            ],
            "dimensions": [
                "保养",
                "维修"
            ]
        }
    }
}
```

---

## 3. 工单状态分布统计

### 3.1 URL

`/imom-business-equipment/w/tasks/getTaskStatusStatistics`

### 3.2 入参实例

```json
{
    "type": "ORG",
    "levelCode": "null",
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
```

### 3.3 出参实例

```json
{
    "status": "success",
    "data": {
        "taskStatusNums": {
            "source": [
                30,
                3
            ],
            "dimensions": [
                "待修",
                "已修"
            ]
        }
    }
}
```

---

## 4. 入参与出参字段详细解析（递归）

## 4.1 入参对象（Controller 实际接收）

### 4.1.1 `reqMap`（`Map<String, Object>`）

- 说明：两个接口在 `TaskController` 中均为 `@RequestBody Map<String, Object> reqMap`，不是强类型 DTO。
- 继承关系：`Map` 接口（JDK集合类型），无业务继承层级。

#### 字段说明

- `type`
  - 类型：`String`
  - 必填：是
  - 枚举来源：`TreeNodeTypeEnum`
  - 常见值：`ORG`、`AREA`、`EQT`
  - 含义：统计范围的树节点类型
- `levelCode`
  - 类型：`String`
  - 必填：否（当 `type=ORG` 时可为 `null`）
  - 含义：区域/设备层级编码前缀，用于子树范围过滤
  - 注意：你的样例是字符串 `"null"`，系统会按普通字符串处理；若要“空值语义”，建议传 JSON `null`
- `startDate`
  - 类型：`Long`（毫秒时间戳）
  - 必填：是
  - 含义：统计起始时间（闭区间）
- `endDate`
  - 类型：`Long`（毫秒时间戳）
  - 必填：是
  - 含义：统计结束时间（闭区间）
- `orgId`
  - 类型：`Long`（请求可传字符串，Controller 内 `Long.valueOf(...)` 转换）
  - 必填：是
  - 含义：组织ID

---

## 4.2 出参顶层对象

### 4.2.1 `RestDTO<Map>`

- Controller 返回类型：`RestDTO<Map>`
- 继承关系：`RestDTO` 为框架返回包装类（外部依赖，源码不在当前仓库）

#### 顶层字段

- `status`
  - 类型：`String`
  - 含义：接口执行状态（如 `success`）
- `data`
  - 类型：`Map<String, Object>`
  - 含义：具体业务数据

---

## 4.3 来源统计出参 `data.taskSourceNums`

### 4.3.1 `taskSourceNums`（`Map<String, Object>`）

- 生成位置：`TaskServiceImpl#getTaskSourceStatistics`
- 字段：
  - `source`
    - 类型：`List<Long>`
    - 含义：各维度统计值（数量）
    - 规则：与 `dimensions`、`type` 一一对应，按相同下标对齐
  - `type`
    - 类型：`List<String>`
    - 含义：业务类型编码列表
    - 示例值：`BAOYANG`、`WEIXIU`
  - `dimensions`
    - 类型：`List<String>`
    - 含义：前端展示维度文案
    - 示例值：`保养`、`维修`（可被国际化替换）

---

## 4.4 状态统计出参 `data.taskStatusNums`

### 4.4.1 `taskStatusNums`（`Map<String, Object>`）

- 生成位置：`TaskServiceImpl#getTaskStatusStatistics`
- 字段：
  - `source`
    - 类型：`List<Long>`
    - 含义：各状态统计数量
    - 规则：与 `dimensions` 一一对应，按下标对齐
  - `dimensions`
    - 类型：`List<String>`
    - 含义：状态维度文案
    - 示例值：`待修`、`已修`（可被国际化替换）

---

## 5. 相关 DTO/VO/Bean（含继承）

## 5.1 Controller 实际使用对象

### `Map<String, Object>`（入参与 `data`）

- 类型：JDK `Map`
- 继承：接口类型，无业务实体继承链
- 作用：动态键值承载统计请求与统计结果

### `RestDTO<T>`（外层返回）

- 类型：框架通用响应包装
- 继承：外部依赖类（源码不在当前仓库）
- 作用：统一返回 `status + data`

---

## 5.2 代码中存在的“同类统计 DTO/VO”（本接口未直接使用）

### `TaskUniversalStatisticsRequestDto`

- 路径：`dto/task/request/TaskUniversalStatisticsRequestDto`
- 继承：无显式父类（`Object`）
- 字段：`orgId`、`levelCode`、`treeNodeType`、`startDate`、`endDate`
- 说明：与本接口请求语义一致，但当前 Controller 实际仍使用 `Map` 入参。

### `TaskSourceStatisticsAndStatusStatisticsVo`

- 路径：`dto/task/vo/TaskSourceStatisticsAndStatusStatisticsVo`
- 继承：无显式父类（`Object`）
- 字段：
  - `taskSourceStatistics: Map<String, Object>`
  - `taskStatusStatistics: Map<String, Object>`
- 说明：用于组合返回来源+状态统计的 VO，本次两个单接口未直接使用该 VO 返回。

---

## 6. 枚举解析

### 6.1 `TreeNodeTypeEnum`（入参 `type`）

- 常用值：
  - `ORG`：按组织维度统计
  - `AREA`：按区域维度统计
  - `EQT`：按设备维度统计

### 6.2 来源统计中的类型编码（`taskSourceNums.type`）

- `BAOYANG`：保养类工单
- `WEIXIU`：维修类工单

---

## 7. 字段对齐关系（前端使用重点）

- 来源统计：
  - `taskSourceNums.source[i]` 对应 `taskSourceNums.type[i]` 和 `taskSourceNums.dimensions[i]`
- 状态统计：
  - `taskStatusNums.source[i]` 对应 `taskStatusNums.dimensions[i]`

