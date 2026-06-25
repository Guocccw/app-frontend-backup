# BugReportController_getBugAnalysis_API文档

## 1. 接口信息

- Controller: `BugReportController`
- URL: `/imom-business-equipment/w/bugReports/getBugAnalysis`
- Method: `POST`
- 返回包装: `RestDTO<Map>`

---

## 2. 入参（保留原格式）

```json
{
    "type": "ORG",
    "levelCode": "null",
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769",
    "gran": "MONTH"
}
```

---

## 3. 出参（保留原格式）

```json
{
    "status": "success",
    "data": {
        "bugType": {
            "source": [],
            "dimensions": []
        },
        "bugCount": {
            "source": [
                {
                    "date": "2026-04"
                }
            ],
            "dimensions": [
                "date"
            ]
        },
        "bugCountTop5": {
            "source": [],
            "dimensions": []
        },
        "bugTime": {
            "source": [
                {
                    "date": "2026-04",
                    "确认时间": null,
                    "处理时间": null
                }
            ],
            "dimensions": [
                "date",
                "确认时间",
                "处理时间"
            ]
        }
    }
}
```

---

## 4. 入参与出参字段详细解析（递归）

## 4.1 入参对象（Controller 实际接收）

接口签名为 `@RequestBody Map<String, Object> reqMap`，不是强类型 DTO。

### 入参字段

- `type`
  - 类型: `String`
  - 必填: 是
  - 枚举语义: `TreeNodeTypeEnum`
  - 常见值: `ORG`, `AREA`, `EQT`
  - 说明: 统计范围维度（组织/区域/设备）

- `levelCode`
  - 类型: `String`
  - 必填: 否（`type=ORG` 时通常可空）
  - 说明: 区域或设备层级编码，按前缀匹配子树范围
  - 注意: 你示例值是字符串 `"null"`，代码会当普通字符串处理；若希望空值应传 JSON `null`

- `startDate`
  - 类型: `Long`（时间戳毫秒）
  - 必填: 是
  - 说明: 统计开始时间（闭区间起点）

- `endDate`
  - 类型: `Long`（时间戳毫秒）
  - 必填: 是
  - 说明: 统计结束时间（闭区间终点）

- `orgId`
  - 类型: `Long`（请求可传字符串，Controller 内 `Long.valueOf(...)` 转换）
  - 必填: 是
  - 说明: 组织ID

- `gran`
  - 类型: `String`
  - 必填: 是
  - 枚举语义: `Time4`
  - 支持值（由 `switch(gran)` 可确认）: `DAY`, `WEEK`, `MONTH`, `YEAR`
  - 说明: 统计粒度

---

## 4.2 出参顶层结构（`RestDTO<Map>`）

- `status`
  - 类型: `String`
  - 说明: 接口状态标识（示例: `success`）

- `data`
  - 类型: `Map<String, Object>`
  - 说明: 缺陷分析结果对象

### `data` 字段

- `bugType`: `Map<String, Object>`（缺陷类型分布）
- `bugCount`: `Map<String, Object>`（缺陷数量时序）
- `bugCountTop5`: `Map<String, Object>`（设备缺陷TOP5）
- `bugTime`: `Map<String, Object>`（平均确认/处理时间）

---

## 4.3 `bugType` 对象字段（缺陷类型分布）

- `dimensions`
  - 类型: `List<String>`
  - 说明: 维度名称列表（专业维度，可能是国际化后的名称）
  - 来源字段: `BugReport.major` 聚合后得到（无专业会归入“未知”）

- `source`
  - 类型: `List<Integer>`
  - 说明: 每个维度对应的数量
  - 对齐规则: `source[i]` 对应 `dimensions[i]`

---

## 4.4 `bugCount` 对象字段（缺陷数量时序）

- `dimensions`
  - 类型: `List<String>`
  - 说明: 列定义
  - 固定首列: `date`
  - 后续列: 专业维度（如 `GONGYI/DIANQI/JIXIE/QITA/未知`，可能国际化）

- `source`
  - 类型: `List<Map<String, Object>>`
  - 说明: 每个时间桶一条记录
  - 子项字段（递归）:
    - `date`: `String`（格式受 `gran` 影响）
      - `DAY/WEEK`: `yyyy-MM-dd`
      - `MONTH`: `yyyy-MM`
      - `YEAR`: `yyyy`
    - 其他动态专业列: `Integer`（该时间桶对应专业数量）
  - 你的示例中只有:
    - `{"date":"2026-04"}`（说明该时间范围内没有专业维度数据时，仅保留日期列）

---

## 4.5 `bugCountTop5` 对象字段（设备缺陷TOP5）

- `dimensions`
  - 类型: `List<String>`
  - 说明: 设备维度名称，格式为 `[设备编码]设备名称`

- `source`
  - 类型: `List<Integer>`
  - 说明: 对应设备缺陷数
  - 规则:
    - 最多返回5个设备
    - 与 `dimensions` 同下标对应

---

## 4.6 `bugTime` 对象字段（平均响应时间）

- `dimensions`
  - 类型: `List<String>`
  - 固定值语义:
    - `date`
    - `确认时间`
    - `处理时间`
  - 说明: 可能被国际化替换文案

- `source`
  - 类型: `List<Map<String, Object>>`
  - 子项字段（递归）:
    - `date`: `String`（同 `gran` 对应格式）
    - `确认时间`: `Double | null`
      - 含义: 平均确认时长（小时，保留1位小数，四舍五入）
      - 计算: `sum(审核时间-发现时间)/缺陷单数`
    - `处理时间`: `Double | null`
      - 含义: 平均处理时长（小时，保留1位小数，四舍五入）
      - 计算: `sum(关联工单完工时间-审核时间)/缺陷工单数`
  - null 规则:
    - 缺陷单数为0时 `确认时间=null`
    - 缺陷工单数为0时 `处理时间=null`

---

## 5. 实体类/Bean/DTO 解析（含继承）

## 5.1 本接口直接使用的请求/响应类型

### 5.1.1 `Map<String, Object>`（请求体）

- 继承关系: JDK `Map` 接口（非业务 DTO）
- 说明: 动态键值对象

### 5.1.2 `RestDTO<Map>`（响应体）

- 继承关系: 外部框架通用返回对象（源码不在本仓库）
- 说明: `status + data`

---

## 5.2 本接口核心业务 Bean：`BugReport`

- 类名: `BugReport`
- 继承: `BugReport extends BaseApproveModel implements Serializable`
- 表: `eqt_bug_report`
- 在本接口中主要参与计算字段: `status`, `major`, `findDate`, `approveDate`, `equipment`, `task`

### `BugReport` 字段（完整类字段解析）

- `uuid`: 缺陷UUID，`String`
- `code`: 缺陷编码，`String`
- `status`: 缺陷状态，`BugReportStatusEnum`
- `equipment`: 设备，`Equipment`
- `major`: 专业，`MajorEnum`
- `expectDate`: 期望处理时间，`Date`
- `findDate`: 发现时间，`Date`
- `finderAccount`: 发现人，`BaseAccount`
- `submitAccount`: 提交人，`BaseAccount`
- `isStop`: 是否停机，`Boolean`
- `description`: 缺陷症状，`String`
- `bugSource`: 缺陷来源，`BugReportSourceEnum`
- `bugSourceCode`: 缺陷来源单号，`String`
- `processMode`: 处理方式，`ProcessModeEnum`
- `bugRepairType`: 维修类型，`BugRepairTypeEnum`
- `leadingAccount`: 维修负责人，`BaseAccount`
- `inspectPlan`: 检修计划，`InspectPlan`
- `bugType`: 缺陷类型，`BugReportTypeEnum`
- `suggestion`: 技术建议，`String`
- `task`: 关联工单列表，`List<Task>`
- `bugProcess`: 流程信息（瞬态），`BusinessProcessInfo`
- `registerSendMessage`: 注册通知标记（瞬态），`Boolean`
- `approvedSendMessage`: 审核通知标记（瞬态），`Boolean`
- `returnSendMessage`: 退回通知标记（瞬态），`Boolean`
- `isAuditorCheck`: 审核人检查标记（瞬态），`Boolean`
- `bugSourceItemKey`: 来源项键（瞬态），`String`
- `attachmentPackage`: 附件包，`CommonAttachmentPackage`
- `reportFaultList`: 故障列表，`List<BugReportFault>`
- `faultAuditorList`: 故障审核人列表（瞬态），`List<BaseAccount>`
- `faultPosition`: 故障部位，`String`
- `findAreaName`: 发现地点，`String`
- `workflowExtendList`: 工作流扩展，`List<WorkflowBugReportExtend>`
- `workflowExtendHisList`: 工作流扩展历史，`List<WorkflowBugReportExtendHis>`

---

## 5.3 本接口关联 Bean：`Task`（通过 `BugReport.task` 使用）

- 类名: `Task`
- 继承: `Task extends WorkflowModel implements Serializable`
- 在本接口计算中实际使用字段:
  - `status`（仅当 `YIZHIXING` 才参与“处理时间”）
  - `maintTaskEndDate`（工单完工时间）

---

## 5.4 DTO 说明（与本接口关系）

- 本接口**没有专用入参 DTO**，使用 `Map<String, Object>`
- 本接口**没有专用出参 DTO**，使用 `Map` 结构返回 `bugType/bugCount/bugCountTop5/bugTime`
- 统计结构本质是“图表数据对象”，由 Service 内部 `Map` 动态组装

---

## 6. 枚举与取值解析

## 6.1 入参相关

- `type`（`TreeNodeTypeEnum`）: `ORG`, `AREA`, `EQT`
- `gran`（`Time4`）: `DAY`, `WEEK`, `MONTH`, `YEAR`

## 6.2 过滤相关（Service 内部固定条件）

- `BugReport.status` 统计范围仅包含:
  - `YISHENHE`
  - `YICHULI`
  - `YIYANSHOU`

## 6.3 `BugReportStatusEnum` 全量定义

- `XINJIAN`（新建）
- `DAISHENHE`（待审核）
- `YISHENHE`（已审核/处理中）
- `TUIHUI`（退回）
- `YICHULI`（已处理）
- `YIYANSHOU`（已验收）

---

## 7. 字段对齐与前端使用规则

- `bugType`:
  - `source[i]` 对应 `dimensions[i]`
- `bugCountTop5`:
  - `source[i]` 对应 `dimensions[i]`
- `bugCount.source[*]`:
  - 每个对象都至少有 `date` 字段
  - 其它列名由 `dimensions` 决定（动态专业列）
- `bugTime.source[*]`:
  - 与 `dimensions = ["date","确认时间","处理时间"]` 对应
  - `确认时间/处理时间` 单位为小时，可能为 `null`

