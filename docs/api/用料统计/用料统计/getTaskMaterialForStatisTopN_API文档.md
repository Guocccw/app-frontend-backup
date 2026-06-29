# TaskItemMaterialController_getTaskMaterialForStatisTopN_API文档

## 1. 接口信息

- Controller：`TaskItemMaterialController`
- URL：`/imom-business-equipment/w/taskItemMaterials/getTaskMaterialForStatisTopN`
- Method：`POST`
- 返回类型：`RestListDTO<TaskMaterialForStatis>`

---

## 2. 入参

```json
保养用料：
{
    "topN": 5,
    "id": null,
    "levelCode": null,
    "materialProperty": "MAINT",
    "nodeType": "ORG",
    "hasChild": true,
    "code": null,
    "gran": "MONTH",
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}
更换备件：
{
    "topN": 5,
    "id": null,
    "levelCode": null,
    "materialProperty": "EQUIPMENT",
    "nodeType": "ORG",
    "hasChild": true,
    "code": null,
    "gran": "MONTH",
    "startDate": 1774972800000,
    "endDate": 1777564799999,
    "orgId": "604034056782368769"
}

```

---

## 3. 出参

```json
{
    "status": "success",
    "data": []
}
```

---

## 4. 入参与出参字段详细解析（递归）

## 4.1 入参对象：`QueryParamMaterial`

- 类名：`QueryParamMaterial`
- 继承：`QueryParamMaterial extends QueryParam`
- 说明：
  - `QueryParamMaterial` 在本仓库显式定义字段：`TopN`、`materialProperty`
  - 其余字段来自父类 `QueryParam`（外部依赖，源码不在本仓库）

### 4.1.1 `QueryParamMaterial` 自身字段

- `topN`（对应类字段 `TopN`）
  - 类型：`Integer`
  - 必填：建议必填
  - 含义：返回 TopN 的物料统计条数

- `materialProperty`
  - 类型：`String`
  - 必填：否
  - 示例：`MAINT`
  - 含义：物料属性过滤条件（SQL 中对 `st_material.material_property` 过滤）

### 4.1.2 继承字段（来自 `QueryParam`，按本接口实际使用/样例解析）

- `id`
  - 类型：`Long`
  - 含义：当前节点ID（当 `nodeType=AREA/EQT` 且 `levelCode` 空时，用于反查 `levelCode`）

- `levelCode`
  - 类型：`String`
  - 含义：层级编码前缀
  - 规则：`AREA/EQT` 下为空时会通过 `id` 反查后使用

- `nodeType`
  - 类型：`TreeNodeTypeEnum`
  - 可选值：`ORG`, `AREA`, `EQT`
  - 含义：统计范围维度

- `hasChild`
  - 类型：`Boolean`
  - 含义：是否包含子节点
  - 注意：当前接口实现中未使用该字段参与查询

- `code`
  - 类型：`String`
  - 含义：编码过滤
  - 注意：当前接口实现中未使用该字段参与查询

- `gran`
  - 类型：`String`
  - 常见值：`DAY/WEEK/MONTH/YEAR`
  - 含义：统计粒度
  - 注意：当前接口实现中未使用该字段参与查询

- `startDate`
  - 类型：`Long`（毫秒时间戳）
  - 含义：统计开始时间（SQL >=）

- `endDate`
  - 类型：`Long`（毫秒时间戳）
  - 含义：统计结束时间（代码中 +1ms 后 SQL `< endDate+1`）

- `orgId`
  - 类型：`Long`（请求可传字符串）
  - 含义：组织ID过滤

---

## 4.2 出参对象：`RestListDTO<TaskMaterialForStatis>`

### 顶层字段

- `status`
  - 类型：`String`
  - 含义：接口状态（示例：`success`）

- `data`
  - 类型：`List<TaskMaterialForStatis>`
  - 含义：TopN物料统计结果列表
  - 你给出的示例为 `[]`，表示当前查询条件下无结果

### `TaskMaterialForStatis` 字段（递归展开）

- `materialId`
  - 类型：`Long`
  - 含义：物料ID

- `materialCode`
  - 类型：`String`
  - 含义：物料编码

- `materialName`
  - 类型：`String`
  - 含义：物料名称

- `sumRealUsage`
  - 类型：`BigDecimal`
  - 含义：统计区间内该物料实际用量总和

---

## 5. DTO / Bean / 实体详细解析（含继承）

## 5.1 DTO：`QueryParamMaterial`

- 路径：`dto/param/QueryParamMaterial.java`
- 继承：`extends QueryParam`
- 字段：
  - `TopN: Integer`
  - `materialProperty: String`

## 5.2 DTO：`TaskMaterialForStatis`

- 路径：`dto/task/ito/TaskMaterialForStatis.java`
- 继承：`extends Object implements Serializable`（无业务父类）
- 字段：
  - `materialId: Long`
  - `materialCode: String`
  - `materialName: String`
  - `sumRealUsage: BigDecimal`

## 5.3 Bean：`TaskItemMaterial`

- 路径：`model/task/TaskItemMaterial.java`
- 继承：`TaskItemMaterial extends BaseBizModel implements ISubsidiary<TaskItem>`
- 字段（完整类核心字段）：
  - `uuid: String`
  - `sortOrder: Integer`
  - `taskItem: TaskItem`
  - `material: BaseMaterial`
  - `standardUsage: BigDecimal`
  - `realUsage: BigDecimal`
  - 继承字段（`BaseBizModel`）：`id`、审计字段、`orgId`、`tenantId`、`remark` 等

## 5.4 关联 Bean：`TaskItem`（通过 `TaskItemMaterial.taskItem`）

- 继承：`TaskItem extends BaseBizModel`
- 本接口查询中关联用途：
  - 关联 `Task` 以筛选任务状态、完工时间、组织、设备范围

## 5.5 关联 Bean：`Task`（通过 `TaskItem.task`）

- 继承：`Task extends WorkflowModel`
- 本接口查询中实际使用字段：
  - `status`（固定 `YIZHIXING`）
  - `maintTaskEndDate`（时间范围）
  - `orgId`（组织）
  - `equipment_id`（按 `nodeType` + `levelCode` 限定范围）

## 5.6 关联 Bean：`BaseMaterial`（通过 `TaskItemMaterial.material`）

- 本接口查询中实际使用字段：
  - `id`
  - `code`
  - `name`
  - `material_property`

---

## 6. 实际查询逻辑（字段生效说明）

SQL 统计核心逻辑（仓库实现）：

- 固定条件：
  - `a.org_id = orgId`
  - `a.is_delete = 0`
  - `c.status = "YIZHIXING"`
  - `c.maint_task_end_date >= startDate`
  - `c.maint_task_end_date < endDate+1ms`

- 按 `nodeType` 追加范围：
  - `EQT`：设备 `level_code like levelCode%`
  - `AREA`：设备所属区域 `level_code like levelCode%`
  - `ORG`：不追加 levelCode 条件（仅组织维度）

- 可选条件：
  - `materialProperty` 非空时追加 `d.material_property = materialProperty`

- 聚合与排序：
  - `GROUP BY a.material_id`
  - `SUM(a.real_usage) as sumRealUsage`
  - `ORDER BY sumRealUsage DESC`
  - `LIMIT topN`

---

## 7. 枚举与取值说明

- `nodeType`（`TreeNodeTypeEnum`）：
  - `ORG`：组织范围
  - `AREA`：区域范围
  - `EQT`：设备范围

- `Task.status`（查询固定）：
  - `YIZHIXING`：已执行

- `materialProperty`：
  - 类型为字符串编码（示例：`MAINT`）
  - 具体可选值来源于物料主数据字典/枚举（当前仓库未找到同名枚举定义，按数据库字段值匹配）

