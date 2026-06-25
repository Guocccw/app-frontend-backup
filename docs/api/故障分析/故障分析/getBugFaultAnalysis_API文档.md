# BugReportController_getBugFaultAnalysis_API文档

## 1. 接口信息

- Controller：`BugReportController`
- 接口名称：获取故障分析报告
- URL：`/imom-business-equipment/w/bugReports/getBugFaultAnalysis`
- Method：`POST`
- 返回类型：`RestDTO<Map>`

---

## 2. 入参（保留原格式，不删除）

```json
{
    "type": "ORG",
    "levelCode": "null",
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
```

---

## 3. 出参（保留原格式，不删除）

```json
{
    "status": "success",
    "data": {
        "faultNums": {
            "source": [],
            "dimensions": []
        }
    }
}
```

---

## 4. 入参与出参字段详细解析（递归）

## 4.1 入参对象（Controller 实际接收）

该接口签名为：`@RequestBody @Valid Map<String, Object> reqMap`  
即实际接收类型是 `Map`，不是强类型请求 DTO。

### 字段解析

- `type`
  - 类型：`String`
  - 必填：是
  - 枚举来源：`TreeNodeTypeEnum`
  - 可用值：`ORG`、`AREA`、`EQT`
  - 含义：统计范围类型（组织/区域/设备）

- `levelCode`
  - 类型：`String`
  - 必填：否（`type=ORG` 时通常不需要）
  - 含义：区域或设备层级编码前缀，用于树节点过滤
  - 注意：示例值是字符串 `"null"`，会被当普通字符串处理；若要空值请传 JSON `null`

- `startDate`
  - 类型：`Long`（毫秒时间戳）
  - 必填：是
  - 含义：统计开始时间（闭区间）

- `endDate`
  - 类型：`Long`（毫秒时间戳）
  - 必填：是
  - 含义：统计结束时间（闭区间）

- `orgId`
  - 类型：`Long`（请求可传字符串，Controller 内部 `Long.valueOf(...)` 转换）
  - 必填：是
  - 含义：组织ID

---

## 4.2 出参顶层结构

### `RestDTO<Map>`

- `status`
  - 类型：`String`
  - 含义：请求状态（示例：`success`）

- `data`
  - 类型：`Map<String,Object>`
  - 含义：业务统计数据

### `data.faultNums`

- 类型：`Map<String,Object>`
- 含义：故障类型数量分布图表数据

#### `faultNums.dimensions`

- 类型：`List<String>`
- 含义：故障维度名称（来自故障名称 `Fault.name`）
- 说明：会根据请求头 `i18n-lang` 做键名翻译（`zh-CN` 默认不翻译）

#### `faultNums.source`

- 类型：`List<Integer>`
- 含义：每个维度对应的故障数量
- 对齐规则：`source[i]` 对应 `dimensions[i]`

---

## 5. 实体类/DTO/Bean 解析（含继承）

## 5.1 本接口直接使用的请求/响应对象

### `Map<String,Object>`（请求体 + data 内部结构）

- 类型：JDK集合接口
- 继承：无业务继承链
- 说明：动态键值承载入参和统计结果

### `RestDTO<T>`（统一返回包装）

- 类型：框架通用响应对象（外部依赖）
- 继承：外部依赖源码不在本仓库
- 常见字段：`status`、`data`

---

## 5.2 统计核心 Bean：`BugReportFault`

- 类名：`BugReportFault`
- 继承：`BugReportFault extends BaseBizModel implements ISubsidiary<BugReport>`
- 表名：`eqt_bug_report_fault`

### 字段解析

- `id`（继承字段）
  - 主键ID
- `createdBy` / `createdDate` / `lastModifiedBy` / `lastModifiedDate`（继承字段）
  - 审计信息
- `orgId` / `tenantId` / `remark` 等（继承字段）
  - 组织与备注信息
- `uuid`
  - 类型：`String`
  - 含义：业务UUID
- `bugReport`
  - 类型：`BugReport`
  - 含义：关联缺陷登记
  - 本接口中的作用：用于按 `bugReport.status`、`bugReport.findDate`、`bugReport.orgId`、`bugReport.equipment.levelCode` 等条件过滤
- `fault`
  - 类型：`Fault`
  - 含义：关联故障信息
  - 本接口中的作用：使用 `fault.name` 聚合统计维度

---

## 5.3 关联 Bean：`BugReport`（通过 `BugReportFault.bugReport` 参与过滤）

- 类名：`BugReport`
- 继承：`BugReport extends BaseApproveModel implements Serializable`
- 本接口实际使用到的关键字段：
  - `orgId`（组织过滤）
  - `status`（状态过滤）
  - `findDate`（时间过滤）
  - `equipment.levelCode` / `equipment.area.levelCode`（范围过滤）

---

## 5.4 关联 Bean：`Fault`（通过 `BugReportFault.fault` 参与聚合）

- 类名：`Fault`（模型类）
- 本接口实际使用字段：
  - `name`：作为 `faultNums.dimensions` 的原始维度值

---

## 5.5 相关 DTO（本接口未直接作为返回体）

### `BugReportFaultDTO`

- 继承：`BugReportFaultDTO extends BaseBizDTO`
- 字段：
  - `uuid`
  - `bugReport`：`BugReportIto`
  - `fault`：`FaultIto`
  - `remark`
- 说明：该 DTO 主要用于 `getBugFaultAnalysisDetail` 明细分页接口，不是当前统计接口的直接出参结构。

---

## 6. 枚举与过滤规则

## 6.1 入参枚举

- `type`：`TreeNodeTypeEnum`
  - `ORG`：按组织范围
  - `AREA`：按区域范围
  - `EQT`：按设备范围

## 6.2 服务端固定状态过滤（关键）

统计只覆盖缺陷状态在以下集合的数据：

- `YISHENHE`
- `YICHULI`
- `YIYANSHOU`

对应枚举：`BugReportStatusEnum`

---

## 7. 图表数据规则说明

- 维度来源：`fault.name`
- 计数方式：相同故障名称累加次数
- 排序方式：按数量排序（`AnalysisUtils.sortMapByValue(...)`）
- 国际化：`dimensions` 会按请求头 `i18n-lang` 翻译键名
- 空数据场景：
  - 无命中数据时：`dimensions=[]`，`source=[]`（与你给的示例一致）

