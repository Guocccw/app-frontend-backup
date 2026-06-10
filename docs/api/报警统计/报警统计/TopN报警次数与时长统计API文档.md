# AlarmEventController_TopN报警次数与时长统计API文档

## 1. 接口清单

- `POST /imom-business-equipment/w/alarmEvents/getAlarmEventNumStatisTopN`
- `POST /imom-business-equipment/w/alarmEvents/getAlarmEventDurationStatisTopN`

---

## 2. TopN报警次数及累计百分比

### 2.1 URL

`/imom-business-equipment/w/alarmEvents/getAlarmEventNumStatisTopN`

### 2.2 入参（保留原格式，不删除）

```json
{
    "topN": 10,
    "alarmSource": null,
    "id": null,
    "nodeType": "ORG",
    "hasChild": true,
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
```

### 2.3 出参（保留原格式，不删除）

```json
{
    "status": "success",
    "data": []
}
```

---

## 3. TopN报警时长统计

### 3.1 URL

`/imom-business-equipment/w/alarmEvents/getAlarmEventDurationStatisTopN`

### 3.2 入参（保留原格式，不删除）

```json
{
    "topN": 10,
    "alarmSource": null,
    "id": null,
    "nodeType": "ORG",
    "hasChild": true,
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
```

### 3.3 出参（保留原格式，不删除）

```json
{
    "status": "success",
    "data": []
}
```

---

## 4. 入参与出参字段详细解析（递归）

## 4.1 入参对象：`QueryParamAlarm`

- 类：`QueryParamAlarm`
- 继承：`QueryParamAlarm extends QueryParam`
- 说明：`QueryParamAlarm` 定义了报警统计专用字段；`id/nodeType/hasChild/startDate/endDate/orgId/levelCode` 等来自父类 `QueryParam`（外部依赖）。

### `QueryParamAlarm` 自身字段

- `topN`（对应字段名 `TopN`）
  - 类型：`Integer`
  - 含义：TopN 返回条数

- `alarmSource`
  - 类型：`String`
  - 含义：报警来源过滤（为空则不过滤）

- `pageNo`
  - 类型：`Integer`
  - 含义：分页页码（本接口未使用）

- `pageSize`
  - 类型：`Integer`
  - 含义：分页大小（本接口未使用）

- `sortProperties`
  - 类型：`String`
  - 含义：排序字段（本接口未使用）

- `SortDirection`
  - 类型：`Sort.Direction`
  - 含义：排序方向（本接口未使用）

- `status`
  - 类型：`String`
  - 含义：状态过滤（本接口未使用）

### 继承字段（来自 `QueryParam`，本接口实际使用）

- `id`
  - 类型：`Long`
  - 含义：当前节点ID；`AREA/EQT` 且 `levelCode` 为空时用于反查 `levelCode`

- `levelCode`
  - 类型：`String`
  - 含义：层级编码

- `nodeType`
  - 类型：`TreeNodeTypeEnum`
  - 可选：`ORG` / `AREA` / `EQT`
  - 含义：统计范围节点类型

- `hasChild`
  - 类型：`Boolean`
  - 含义：是否包含子节点

- `startDate`
  - 类型：`Long`（毫秒时间戳）
  - 含义：统计开始时间

- `endDate`
  - 类型：`Long`（毫秒时间戳）
  - 含义：统计结束时间（SQL 中使用 `< endDate+1ms`）

- `orgId`
  - 类型：`Long`
  - 含义：组织ID

---

## 4.2 出参外层对象

两接口外层返回均为 `RestListDTO<T>`：

- `status`
  - 类型：`String`
  - 含义：响应状态

- `data`
  - 类型：
    - 次数接口：`List<AlarmEventNumStatisMap>`
    - 时长接口：`List<AlarmEventDurationStatisMap>`
  - 说明：示例中为空数组 `[]`

---

## 4.3 次数统计明细对象：`AlarmEventNumStatisMap`（`data[]` 元素）

- 类：`AlarmEventNumStatisMap`
- 继承：无业务父类（`implements Serializable`）

字段：

- `objId`
  - 类型：`Long`
  - 含义：统计对象ID（组织/区域/设备）

- `objType`
  - 类型：`String`
  - 含义：对象类型（如 `ORG`/`AREA`/`EQT`）

- `objCode`
  - 类型：`String`
  - 含义：对象编码

- `objName`
  - 类型：`String`
  - 含义：对象名称

- `alarmNum`
  - 类型：`Long`
  - 含义：报警次数

- `cumulativePercentage`
  - 类型：`BigDecimal`
  - 含义：累计占比（服务层二次计算补充）

---

## 4.4 时长统计明细对象：`AlarmEventDurationStatisMap`（`data[]` 元素）

- 类：`AlarmEventDurationStatisMap`
- 继承：无业务父类（`implements Serializable`）

字段：

- `objId`
  - 类型：`Long`
  - 含义：统计对象ID

- `objType`
  - 类型：`String`
  - 含义：对象类型（`ORG`/`AREA`/`EQT`）

- `objCode`
  - 类型：`String`
  - 含义：对象编码

- `objName`
  - 类型：`String`
  - 含义：对象名称

- `duration`
  - 类型：`BigDecimal`
  - 含义：报警时长（秒）
  - 计算：若 `alarm_duration_second` 有值取该值；否则用 `now - alarm_time` 实时计算

---

## 5. 相关 Bean/DTO/继承解析

## 5.1 Controller 与 Service 链路对象

- 入参 DTO：`QueryParamAlarm extends QueryParam`
- 出参 DTO：
  - `AlarmEventNumStatisMap`
  - `AlarmEventDurationStatisMap`
- 返回包装：
  - `RestListDTO<T>`

## 5.2 核心实体 Bean：`AlarmEvent`

- 类：`AlarmEvent`
- 继承：`AlarmEvent extends BaseBizModel`
- 本接口查询中主要使用字段：
  - `orgId`
  - `alarm_modify_time`
  - `alarm_source`
  - `alarm_duration_second`
  - `alarm_time`
  - `factory_object_id`
  - `is_delete`

## 5.3 关联对象（统计维度对象）

查询中通过工厂对象与监控统计表聚合，最终映射为：

- `objId`
- `objType`
- `objCode`
- `objName`

当 `objType=ORG` 时，Controller 会补齐组织编码/名称（`BaseOrganization`）。

---

## 6. 枚举和值说明

- `nodeType`（`TreeNodeTypeEnum`）：
  - `ORG`
  - `AREA`
  - `EQT`

- `alarmSource`（字符串，来源于 `AlarmSourceEnum`）可选值示例：
  - `EQT_DIAGNOSE`
  - `EQT_EVALUATE`
  - `VIDEO_ANALYSIS`
  - `PRODUCT_MONITOR`
  - `EQT_ALARM`
  - `OIL_ALARM`
  - `ELECTRICAL_ALARM`
  - `DCS_ALARM`
  - `INTELLIGENCE_STORAGE`
  - `EXAMINE_EQT`
  - `ENVIRONMENTAL_PROTECTION`

---

## 7. 实际过滤与排序规则（实现口径）

两个接口共同过滤条件：

- `org_id = orgId`
- `alarm_modify_time >= startDate`
- `alarm_modify_time < endDate + 1ms`
- `is_delete = 0`
- `alarmSource` 非空时：`alarm_source = alarmSource`
- 按 `nodeType + levelCode + hasChild` 进行组织/区域/设备范围过滤

差异：

- 报警次数 TopN：
  - 指标：`count(*) AS alarmNum`
  - 排序：`ORDER BY alarmNum DESC`
  - 限制：`LIMIT topN`

- 报警时长 TopN：
  - 指标：`SUM(duration) AS duration`
  - 排序：`ORDER BY duration DESC`
  - 限制：`LIMIT topN`

