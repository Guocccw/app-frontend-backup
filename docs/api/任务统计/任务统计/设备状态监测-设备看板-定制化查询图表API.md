# 设备状态监测-设备看板-定制化查询图表 API 文档

## 1. 接口基础信息

- **接口URL**: `/imom-business-patrol/w/stas/eqtState`
- **所属Controller**: `StatisticsController`
- **请求方式**: `POST`
- **接口含义**: 设备状态监测看板统计接口，返回：
  - 不同巡检状态任务计数（到期/待检/漏检/已检）
  - 最近一次巡检时间及实际巡检人
- **代码备注**: 该接口在代码中标记为 `@Deprecated`，但当前仍可调用。

---

## 2. 请求参数（原样保留）

```json
{
    "id": "604034056782368769",
    "nodeType": "ORG",
    "hasChild": true,
    "levelCode": null,
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
```

## 3. 响应参数（原样保留）

```json
{
    "status": "success",
    "data": {
        "lastActualPatrolMan": "崔宏",
        "lastPatrolTime": 1776687027000,
        "taskNums": {
            "dueNum": 95,
            "toPatrolNum": 95,
            "lossNum": 0,
            "patroledNum": 260
        }
    }
}
```

---

## 4. 请求实体详细解析

### 4.1 入参实体：`QueryParam`

- **类型**: `com.dhc.leapower.base.business.corehelper.sdk.dto.params.QueryParam`
- **来源**: 基础平台依赖包（非当前仓库源码）
- **继承关系**: 该类定义在外部依赖，当前仓库未包含其源码；本接口中通过 getter/setter 的实际使用字段可确认如下结构。

### 4.2 `QueryParam` 字段解析（按本接口实际使用）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | long/string | 条件必填 | 目标节点ID。`nodeType=AREA/EQT` 且 `levelCode` 为空时，后端会通过该ID反查 `levelCode`。 |
| nodeType | enum(string) | 是 | 节点类型。常见值：`ORG`、`AREA`、`EQT`。决定统计范围过滤逻辑。 |
| hasChild | boolean | 否 | 是否包含子节点。`AREA/EQT` 节点下会影响层级匹配范围。 |
| levelCode | string | 否 | 节点层级编码。若为空且 `nodeType` 非 `ORG`，后端会尝试通过 `id` 自动补齐。 |
| startDate | long | 是 | 统计起始时间（毫秒时间戳）。用于四类计数条件。 |
| endDate | long | 是 | 统计结束时间（毫秒时间戳）。用于四类计数条件。 |
| orgId | long/string | 否（建议传） | 组织ID。为空时尝试从当前登录用户 `currentOrgId` 回填。 |
| additionFlag | boolean | 否 | 扩展标识。本接口链路中会影响部分统计分支的巡检方式过滤（例如 `patrolType` 取值）。 |

### 4.3 参数校验与组装逻辑（`StatisticsController#getBaseCondition`）

- 当 `levelCode` 为空时：
  - `nodeType` 不能为空。
  - 若 `nodeType != ORG`，则 `id` 不能为空；否则抛参数异常。
- 若 `nodeType=AREA/EQT` 且 `levelCode` 为空，会通过 `id` 查询目标对象并反填 `levelCode`。
- 最终统一拼接组织过滤条件：`orgId = param.orgId`。

---

## 5. 响应实体详细解析

### 5.1 外层响应实体：`RestDTO<Map>`

- **类型**: `RestDTO<Map>`
- **说明**: 该接口未返回专用DTO，而是返回 `Map` 结构；`data` 中包含嵌套对象 `taskNums`（`StasTaskITO`）。

| 字段 | 类型 | 说明 |
|------|------|------|
| status | string | 接口执行状态，成功通常为 `success`。 |
| data | object(map) | 业务数据对象。 |

### 5.2 `data` 对象字段解析

| 字段 | 类型 | 说明 |
|------|------|------|
| lastActualPatrolMan | string/null | 最近一次已巡检任务的实际巡检人姓名。若无数据返回 `null`。 |
| lastPatrolTime | long/null | 最近一次已巡检任务的实际结束时间（毫秒时间戳）。若无数据返回 `null`。 |
| taskNums | object | 任务计数对象，对应 `StasTaskITO`。 |

### 5.3 嵌套 DTO：`StasTaskITO`

- **类型**: `com.kisen.imom.business.patrol.dto.other.StasTaskITO`
- **继承关系**: 无显式继承（直接继承 `Object`）

| 字段 | 类型 | 说明 |
|------|------|------|
| dueNum | long | 今日到期数（状态=待巡检，且预计结束时间在统计区间内）。 |
| toPatrolNum | long | 待巡检数（状态=待巡检，预计开始/结束时间与统计区间重叠）。 |
| lossNum | long | 漏检数（状态=漏检，按预计完成时间落在统计区间）。 |
| patroledNum | long | 已巡检数（状态=已巡检，按实际完成时间落在统计区间）。 |

---

## 6. 统计口径（按代码实现）

> 该接口内部并行发起 4 个异步统计任务（`Future`），每个 `get` 最长等待 5 秒。

### 6.1 `dueNum`（到期）

- 条件：
  - `patrolStatus = TOPATROL`
  - `scheduleEndTime < endDate`
  - `scheduleEndTime >= startDate`
  - 叠加组织/节点范围过滤

### 6.2 `toPatrolNum`（待巡检）

- 条件：
  - `patrolStatus = TOPATROL`
  - `scheduleStartTime < endDate`
  - `scheduleEndTime > startDate`
  - 叠加组织/节点范围过滤

### 6.3 `patroledNum`（已巡检）

- 条件：
  - `patrolStatus = PATROLED`
  - `actualEndTime < endDate`
  - `actualEndTime >= startDate`
  - 叠加组织/节点范围过滤
  - 当 `additionFlag=true` 时，会附加 `patrolType=ONSITE` 过滤

### 6.4 `lossNum`（漏检）

- 条件：
  - `patrolStatus = LOSS`
  - `scheduleEndTime <= endDate + 1`
  - `scheduleEndTime > startDate`
  - 叠加组织/节点范围过滤

---

## 7. 特殊行为说明（最近巡检人/时间）

- 计数完成后，接口会将 `param.startDate` 和 `param.endDate` 置为 `null`，再查询最近一次已巡检任务。
- 因此 `lastPatrolTime` / `lastActualPatrolMan` **默认不受本次请求时间范围限制**，取“当前过滤范围下最近一次已巡检任务”。

---

## 8. 隐式上下文 Bean（非请求体）

### 8.1 `CurrentUserBean`

- 通过 `@CurrentUser` 注入，不在请求JSON中显式传递。
- 主要作用：
  - 当 `orgId` 为空时，使用 `currentUserBean.currentOrgId` 回填组织ID。
  - 参与权限上下文控制（本接口主流程核心为组织与节点范围过滤）。

