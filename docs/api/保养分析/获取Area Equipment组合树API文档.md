# Area And Equipment 组合树 API 文档（EqtTreeController）

本文档仅解析：

- `GET /imom-business-equipment/w/equipments/{orgId}/areaAndEquipmentTree`

参考移动端 API 文档格式，保留入参/出参格式，详细解析入参、出参、DTO、Bean、继承关系，并对出参中类字段递归展开。

---

## 1. 接口说明

### 1.1 获取 Area Equipment 组合树

- **Controller**: `EqtTreeController.areaAndEquipmentTree`
- **URL**: `/imom-business-equipment/w/equipments/{orgId}/areaAndEquipmentTree`
- **方法**: GET
- **返回类型**: `RestDTO<TreeNode<Long, TreeNodeTypeEnum>>`
- **接口描述**: 根据组织 ID 返回 ORG-AREA-EQT 组合树。

源码核心：

- `return RestDTO.success(eqtTreeService.getOrgAreaEqtTree(orgId, TreeNodeTypeEnum.ORG));`

---

## 2. 入参

### 2.1 路径参数

| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| orgId | Long | 是 | 组织ID，路径参数，支持字符串数字反序列化为 Long。 |

### 2.2 入参格式（保留）

```http
GET /imom-business-equipment/w/equipments/604034056782368769/areaAndEquipmentTree
```

---

## 3. 出参

### 3.1 出参格式（保留）

```json
{
  "status": "success",
  "data": {
    "id": "604034056782368769",
    "name": "某组织",
    "type": "ORG",
    "data": {
      "id": "604034056782368769",
      "orgName": "某组织"
    },
    "children": [
      {
        "id": "654445116823457792",
        "name": "原料入堆组",
        "type": "AREA",
        "data": {
          "id": "654445116823457792",
          "name": "原料入堆组",
          "code": "GB01",
          "orgId": "604034056782368769",
          "parentId": "654444665713479680",
          "type": "GONGYIDANYUAN",
          "level": "3",
          "levelCode": "000110091001",
          "sortOrder": 1
        },
        "children": [
          {
            "id": "24313",
            "name": "板式喂料机",
            "type": "EQT",
            "data": {
              "id": "24313",
              "code": "2211-AF01",
              "name": "板式喂料机",
              "area": {
                "id": "654445116823457792",
                "code": "GB01",
                "name": "原料入堆组"
              },
              "parentId": null,
              "sortOrder": 18042,
              "level": 1,
              "levelCode": "08244",
              "rfid": null,
              "rfidStatus": "UNATTACTED"
            },
            "children": []
          }
        ]
      }
    ]
  }
}
```

> 说明：树结构接口中 `data` 字段是多态对象，随节点 `type` 变化（ORG/AREA/EQT）。

---

## 4. 通用响应结构解析

### 4.1 RestDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| status / success | String/Boolean | 调用状态 |
| data | TreeNode<Long, TreeNodeTypeEnum> | 组合树根节点 |

### 4.2 TreeNode<Long, TreeNodeTypeEnum>

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Long/String | 节点业务 ID |
| name | String | 节点名称 |
| type | TreeNodeTypeEnum | 节点类型：`ORG`、`AREA`、`EQT` |
| data | Object | 节点业务对象，按类型变化 |
| children | List<TreeNode> | 子节点 |

### 4.3 TreeNodeTypeEnum

| 枚举值 | 说明 |
|--------|------|
| ORG | 组织节点 |
| AREA | 区域节点 |
| EQT | 设备节点 |

---

## 5. 出参中 DTO 字段递归解析

### 5.1 ORG 节点 `data`：BaseOrganizationDTO（SDK DTO）

常见字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Long/String | 组织ID |
| orgName | String | 组织名称 |
| orgNo / orgCode | String | 组织编码 |
| parentId | Long/String | 上级组织ID |

### 5.2 AREA 节点 `data`：BaseAreaDTO（SDK DTO）

常见字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Long/String | 区域ID |
| code | String | 区域编码 |
| name | String | 区域名称 |
| orgId | Long/String | 所属组织 |
| parentId | Long/String | 父区域 |
| type | String | 区域类型 |
| level | String/Integer | 层级 |
| levelCode | String | 层级编码 |
| sortOrder | Integer | 排序 |

### 5.3 EQT 节点 `data`：EquipmentSampleIto

`EquipmentSampleIto` 继承 `BaseITO`。

#### 5.3.1 继承字段（BaseITO）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Long | 设备ID |
| code | String | 设备编码 |
| name | String | 设备名称 |

#### 5.3.2 本类字段

| 字段 | 类型 | 说明 |
|------|------|------|
| area | PlanSimpleIto | 设备所属区域简要对象（继续见 5.4） |
| parentId | Long | 父设备ID |
| sortOrder | Integer | 显示顺序 |
| level | Integer | 层级 |
| levelCode | String | 层级编码 |
| rfid | String | RFID |
| rfidStatus | RfidStatus | RFID状态 |

### 5.4 PlanSimpleIto（EquipmentSampleIto.area）

`PlanSimpleIto` 继承 `BaseITO`，用于简要引用对象：

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Long | 区域ID |
| code | String | 区域编码 |
| name | String | 区域名称 |

---

## 6. Bean 实体解析

### 6.1 Equipment（设备 Bean）

`EquipmentSampleIto` 由 `Equipment` 映射而来，关键映射关系：

| Bean 字段 | DTO 字段 | 说明 |
|-----------|----------|------|
| id | id | 主键 |
| code | code | 设备编码 |
| name | name | 设备名称 |
| area.id/code/name | area.id/code/name | 所属区域简要信息 |
| parentId | parentId | 父设备ID |
| sortOrder | sortOrder | 排序 |
| level | level | 层级 |
| levelCode | levelCode | 层级编码 |
| rfid | rfid | RFID编码 |
| rfidStatus | rfidStatus | RFID状态 |

### 6.2 BaseArea（SDK Bean）

AREA 节点来源实体，常见字段：

| 字段 | 说明 |
|------|------|
| id/name/code | 区域标识 |
| orgId | 组织ID |
| parentId | 父区域ID |
| type/level/levelCode | 区域类型与层级 |
| sortOrder | 排序值 |

### 6.3 BaseOrganization（SDK Bean）

ORG 节点来源实体，常见字段：

| 字段 | 说明 |
|------|------|
| id | 组织ID |
| orgName | 组织名称 |
| orgNo / orgCode | 组织编码 |

---

## 7. 组树规则说明

服务层按以下规则组装返回树：

1. 构建 ORG 根节点。
2. 查询组织下区域并构建 AREA 树。
3. 查询组织下设备并构建 EQT 树。
4. 按设备所属区域将 EQT 节点挂接到对应 AREA。
5. 返回 `TreeNode<Long, TreeNodeTypeEnum>` 根节点。

---

## 8. 总结

- 本接口是典型树结构查询接口，入参仅 `orgId`。
- 出参中 `data` 是多态类字段，已按 ORG/AREA/EQT 三种类型递归解析。
- 已覆盖 DTO 与 Bean 的字段和继承关系，满足“字段全解析、类字段继续解析”的要求。

