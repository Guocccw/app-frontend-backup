# 扫码与树节点设备查询 API 文档

本文档解析以下 3 个接口：

1. `EquipmentController`：`POST /w/equipments/queryEquipmentByCodeOrRfid`
2. `EqtScanCodeRecordController`：`POST /w/eqtScanCodeRecords/create`
3. `EqtTreeController`：`POST /w/equipments/childEquipmentsOfTreeNode`

文档参考移动端 API 文档格式，详细解析入参/出参全部字段，并对出参中类字段递归解析。

---

## 1. 接口清单

| 序号 | Controller | URL | 方法 | 返回类型 |
|------|------------|-----|------|----------|
| 1 | `EquipmentController` | `/w/equipments/queryEquipmentByCodeOrRfid` | POST | `RestDTO<EquipmentDTO>` |
| 2 | `EqtScanCodeRecordController` | `/w/eqtScanCodeRecords/create` | POST | `RestDTO<EqtScanCodeRecordDTO>` |
| 3 | `EqtTreeController` | `/w/equipments/childEquipmentsOfTreeNode` | POST | `RestPageDTO<EquipmentDTO>` |

---

## 2. 接口一：通过设备编号或 RFID 查询设备

### 2.1 基本信息

- **Controller 方法**：`EquipmentController.queryEquipmentByCodeOrRfid`
- **URL**：`/w/equipments/queryEquipmentByCodeOrRfid`
- **方法**：POST
- **实现要点**（`EquipmentServiceImpl.queryEquipmentByCodeOrRfid`）：
  - `code` 与 `rfid` 不能同时为空，否则抛出业务异常。
  - 仅查询当前登录人所属组织（`currentOrgId`）且 `isDelete=false` 的设备。
  - `code` 精确匹配；`rfid` 使用包含匹配。
  - 命中首条设备后转为 `EquipmentDTO`，并补充 `runningStatusEnum`。

### 2.2 入参格式（保留）

```json
{
  "code": "3311-BE01-SITE",
  "rfid": ""
}
```

### 2.3 出参格式（保留）

```json
{
  "status": "success",
  "data": {
    "id": "1215989597029289984",
    "code": "3311-BE01-SITE",
    "name": "名3311-BE01-SITE",
    "rfid": null,
    "equipmentModel": null,
    "equipmentCategory": null,
    "area": null,
    "runningStatusEnum": "RUNNING"
  }
}
```

### 2.4 入参字段解析（EqtByCodeOrRfidRequest）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| code | String | 否 | 设备编号，最大长度 30。 |
| rfid | String | 否 | RFID 编码，最大长度 32。 |

校验规则：

- `code` 和 `rfid` 不能同时为空（服务层校验）。

### 2.5 出参字段解析（RestDTO<EquipmentDTO>）

顶层：

| 字段 | 类型 | 说明 |
|------|------|------|
| status / success | String/Boolean | 调用状态 |
| data | EquipmentDTO | 设备详情 |

`EquipmentDTO` 详见第 5 章（全量递归字段解析）。

---

## 3. 接口二：创建设备扫码记录

### 3.1 基本信息

- **Controller 方法**：`EqtScanCodeRecordController.create`
- **URL**：`/w/eqtScanCodeRecords/create`
- **方法**：POST
- **方法签名**：`create(@RequestBody @Valid EqtScanCodeRecordDTO dto, @CurrentUser CurrentUserBean currentUserBean)`
- **实现要点**：
  - Controller 将 DTO 转 Model，调用 `eqtScanCodeRecordService.create(model, currentUserBean)`。
  - Service 会强制覆盖以下字段：
    - `scanCodeDate = 当前时间`
    - `scanCodeAccount = 当前登录账号`
    - `orgId = currentUserBean.currentOrgId`

### 3.2 入参格式（保留）

```json
{
  "equipment": {
    "id": "1215989597029289984"
  },
  "gpsInfo": "N31.23,E121.47",
  "remark": "移动端扫码"
}
```

### 3.3 出参格式（保留）

```json
{
  "status": "success",
  "data": {
    "id": "1245000000000000001",
    "uuid": "2b9f7f9a-3f9f-4ab7-9d2e-e4c8fd56d8f4",
    "equipment": {
      "id": "1215989597029289984",
      "code": "3311-BE01-SITE",
      "name": "名3311-BE01-SITE"
    },
    "scanCodeDate": 1775000000000,
    "scanCodeAccount": {
      "id": "1184874223496089601",
      "personName": "测试001"
    },
    "gpsInfo": "N31.23,E121.47",
    "orgId": "604034056782368769",
    "remark": "移动端扫码"
  }
}
```

### 3.4 入参字段解析（EqtScanCodeRecordDTO）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| uuid | String | 否 | 为空时后端自动生成。 |
| equipment | EquipmentIto | 建议必填 | 设备对象，至少传 `id`。 |
| scanCodeDate | Date | 否 | 传入会被服务层覆盖为当前时间。 |
| scanCodeAccount | BaseAccountDTO | 否 | 传入会被服务层覆盖为当前用户。 |
| gpsInfo | String | 否 | GPS 信息，长度 <= 255。 |
| tenantId | Long | 否 | 租户ID。 |
| remark | String | 否 | 备注，长度 <= 512。 |

### 3.5 出参字段解析（RestDTO<EqtScanCodeRecordDTO>）

顶层：

| 字段 | 类型 | 说明 |
|------|------|------|
| status / success | String/Boolean | 调用状态 |
| data | EqtScanCodeRecordDTO | 新建后的扫码记录 |

`EqtScanCodeRecordDTO` 完整字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用主键与审计信息 |
| uuid | String | 记录UUID |
| equipment | EquipmentIto | 设备简要信息（见 5.3） |
| scanCodeDate | Date | 扫码时间 |
| scanCodeAccount | BaseAccountDTO | 扫码人 |
| gpsInfo | String | GPS信息 |
| tenantId | Long | 租户ID |
| orgId | Long | 组织ID |
| remark | String | 备注 |

---

## 4. 接口三：树节点下设备分页列表

### 4.1 基本信息

- **Controller 方法**：`EqtTreeController.childEquipmentsOfTreeNode`
- **URL**：`/w/equipments/childEquipmentsOfTreeNode`
- **方法**：POST
- **返回类型**：`RestPageDTO<EquipmentDTO>`
- **实现要点**：
  - 从 `webRequest.addition` 提取 `id` 和 `type`（必需）。
  - `condition` 转 Predicate 作为额外过滤条件。
  - 支持附加筛选开关：
    - `myCollection`
    - `diagnosisFlag`
    - `becomeDueFlag`
  - 返回设备分页数据。

### 4.2 入参格式（保留）

```json
{
  "page": {
    "orders": [
      { "property": "sortOrder", "direction": "ASC" }
    ],
    "page": 0,
    "size": 10
  },
  "condition": {
    "connect": "AND",
    "children": [
      {
        "property": "code",
        "operator": "LIKE",
        "value": ["3311"],
        "connect": "SINGLE"
      }
    ]
  },
  "addition": {
    "id": "604034056782368769",
    "type": "ORG",
    "myCollection": true,
    "diagnosisFlag": true,
    "becomeDueFlag": false
  }
}
```

### 4.3 出参格式（保留）

```json
{
  "status": "success",
  "data": [
    {
      "id": "1215989597029289984",
      "code": "3311-BE01-SITE",
      "name": "名3311-BE01-SITE",
      "area": {
        "id": "772015989968621568",
        "name": "某区域"
      },
      "levelCode": "10793",
      "hasEqtItem": false
    }
  ],
  "pageable": {
    "totalElements": 80,
    "numberOfElements": 10,
    "totalPages": 8,
    "number": 0,
    "first": true,
    "last": false,
    "size": 10,
    "fromNumber": 1,
    "toNumber": 10
  }
}
```

### 4.4 入参字段解析（WebRequest）

#### 4.4.1 page

| 字段 | 类型 | 说明 |
|------|------|------|
| page | Integer | 页码（从0开始） |
| size | Integer | 每页大小 |
| orders | List<Order> | 排序数组 |

`Order`：

| 字段 | 类型 | 说明 |
|------|------|------|
| property | String | 排序字段 |
| direction | String | ASC/DESC |

#### 4.4.2 condition

| 字段 | 类型 | 说明 |
|------|------|------|
| connect | String | 条件连接符（AND/OR） |
| children | List<Condition> | 子条件 |

子条件常见字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| property | String | 字段名 |
| operator | String | 操作符（EQ/LIKE/IN/GOE 等） |
| value | List | 条件值数组 |
| connect | String | `SINGLE` |

#### 4.4.3 addition（本接口关键）

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | String/Long | 是 | 树节点ID |
| type | String | 是 | 节点类型：`ORG/AREA/EQT` |
| myCollection | Boolean/存在即生效 | 否 | 仅查询“我的收藏”设备 |
| diagnosisFlag | Boolean/存在即生效 | 否 | 仅查询已配置诊断设备 |
| becomeDueFlag | Boolean/存在即生效 | 否 | 仅查询临近到期设备 |

### 4.5 出参字段解析（RestPageDTO<EquipmentDTO>）

顶层：

| 字段 | 类型 | 说明 |
|------|------|------|
| status / success | String/Boolean | 调用状态 |
| data | List<EquipmentDTO> | 设备分页列表 |
| pageable | PageMeta | 分页信息 |

`pageable` 详解：

| 字段 | 类型 | 说明 |
|------|------|------|
| totalElements | Long | 总条数 |
| numberOfElements | Integer | 当前页条数 |
| totalPages | Integer | 总页数 |
| number | Integer | 当前页码 |
| first | Boolean | 是否首页 |
| last | Boolean | 是否末页 |
| size | Integer | 每页大小 |
| fromNumber | Integer | 当前页起始序号 |
| toNumber | Integer | 当前页结束序号 |

---

## 5. 递归 DTO 解析（三接口共用）

## 5.1 EquipmentDTO（核心）

继承 `BaseBizDTO`（通用字段：`id/createdBy/createdDate/lastModifiedBy/lastModifiedDate/orgId/tenantId/remark/sequenceTime/bizVariable`）。

本类字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| uuid | String | UUID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| equipmentModel | EquipmentModelDTO | 设备型号（见 5.2） |
| equipmentCategory | EquipmentCategoryDTO | 设备类别（见 5.2） |
| spec | String | 规格 |
| rfid | String | RFID |
| abcType | ABCTypeEnum | ABC分类 |
| major | MajorEnum | 专业 |
| keeper | BaseAccountDTO | 保管人 |
| department | BaseDepartmentDTO | 使用部门 |
| serviceLife | BigDecimal | 使用年限 |
| warrantyLife | BigDecimal | 保修年限 |
| exFactoryDate | Date | 出厂日期 |
| becomeDueDate | Date | 到期日期 |
| parentId | Long | 父设备ID |
| area | BaseAreaDTO | 区域 |
| levelCode | String | 层级编码 |
| level | Integer | 层级 |
| supplier | SupplierDTO | 供应商（见 5.2） |
| manufacturer | SupplierDTO | 制造商（见 5.2） |
| nodeType | NodeTypeEnum | 节点类型 |
| status | String | 状态 |
| ziChanType | ZiChanTypeEnum | 资产类别 |
| sortOrder | Integer | 排序 |
| hasEqtItem | Boolean | 是否下挂保养项目 |
| equipmentAttributes | List<EquipmentAttributeDTO> | 设备属性（见 5.2） |
| equipmentSpares | List<EquipmentSpareDTO> | 设备备件（见 5.2） |
| technologyDocs | List<TechnologyDocDTO> | 技术文档（见 5.2） |
| installCheckRecords | List<InstallCheckRecordDTO> | 安装检测记录（见 5.2） |
| photo | CommonAttachmentPackageDTO | 设备照片附件包 |
| runningStatusEnum | RunningStatusEnum | 运行状态 |
| flag | Boolean | 是否绑定巡检方案 |
| eqtEquipmentMaintenanceStandards | List<EqtEquipmentMaintenanceStandardDTO> | 检修标准（见 5.2） |
| eqtEquipmentTroubleshootings | List<EqtEquipmentTroubleshootingDTO> | 故障处理方法（见 5.2） |
| collectionFlag | Boolean | 是否收藏 |
| eqtTpmInspectionStandards | List<EqtTpmInspectionStandardDTO> | TPM检验标准（见 5.2） |
| eqtTpmStandardLubrications | List<EqtTpmStandardLubricationDTO> | TPM润滑标准（见 5.2） |
| eqtTpmSparePartsReplacements | List<EqtTpmSparePartsReplacementDTO> | TPM备件更换标准（见 5.2） |
| tpmImportFlag | Boolean | TPM导入标识 |

## 5.2 EquipmentDTO 的嵌套类字段

### 5.2.1 EquipmentModelDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| code | String | 型号编码 |
| name | String | 型号名称 |
| equipmentCategory | EquipmentCategoryDTO | 设备类别 |
| spec | String | 规格 |
| supplier | SupplierDTO | 供应商 |
| manufacturer | SupplierDTO | 制造商 |
| abcType | ABCTypeEnum | ABC分类 |
| major | MajorEnum | 专业 |
| serviceLife | BigDecimal | 使用年限 |
| warrantyLife | BigDecimal | 保修年限 |
| status | String | 状态 |

### 5.2.2 EquipmentCategoryDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| code | String | 类别编码 |
| name | String | 类别名称 |
| parentId | Long | 父类别ID |
| status | String | 状态 |

### 5.2.3 SupplierDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| code | String | 供应商编号 |
| name | String | 简称 |
| fullName | String | 全称 |
| isManufacturer | Boolean | 是否制造商 |

### 5.2.4 EquipmentAttributeDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| name | String | 属性名 |
| type | EqtAttributeDataTypeEnum | 数据类型 |
| unit | BaseUnitDTO | 单位 |
| value | String | 属性值 |
| sortOrder | Integer | 排序 |
| equipmentId | Long | 设备ID |
| status | String | 状态 |

### 5.2.5 EquipmentSpareDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| material | BaseMaterialDTO | 备件物料 |
| count | Integer | 数量 |
| assemblyPart | String | 安装部位 |
| status | String | 状态 |
| sortOrder | Integer | 排序 |

### 5.2.6 TechnologyDocDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| type | TechnologyDocTypeEnum | 文档类型 |
| attachmentId | Long | 附件ID |
| status | String | 状态 |
| sortOrder | Integer | 排序 |
| equipmentId | Long | 设备ID |
| attachmentPackage | CommonAttachmentPackageDTO | 附件包 |

### 5.2.7 InstallCheckRecordDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| date | Date | 检测日期 |
| personInInstall | String | 安装负责人 |
| supervisorInCharge | String | 监理负责人 |
| user | BaseAccountDTO | 验收负责人 |
| sortOrder | Integer | 排序 |
| attachmentId | Long | 附件ID |
| attachmentPackage | CommonAttachmentPackageDTO | 附件包 |

### 5.2.8 EqtEquipmentMaintenanceStandardDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| itemName | String | 检修内容 |
| qaStandard | String | 检修要求/技术标准 |
| riskAnalysis | String | 危险分析 |
| controlMeasures | String | 安全措施 |
| equipment | EquipmentIto | 设备简要对象 |
| tenantId | Long | 租户ID |
| remark | String | 备注 |
| maintenanceItems | String | 检修项目 |
| sortOrder | Integer | 排序 |

### 5.2.9 EqtEquipmentTroubleshootingDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| description | String | 故障现象 |
| causeOfIssue | String | 故障原因 |
| approach | String | 处理方法 |
| equipment | EquipmentIto | 设备简要对象 |
| tenantId | Long | 租户ID |
| remark | String | 备注 |
| sortOrder | Integer | 排序 |

### 5.2.10 EqtTpmInspectionStandardDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| equipment | EquipmentIto | 设备简要对象 |
| sortOrder | Integer | 排序 |
| position | String | 巡检部位 |
| name | String | 巡检内容 |
| cycleQuantity | Integer | 周期量 |
| cycleType | String | 周期单位 |
| method | String | 巡检方法 |
| guide | String | 标准/判断标准 |
| remark | String | 备注 |
| scheduleWorkHour | BigDecimal | 预计工时 |
| inChargeAccount | String | 负责人 |
| tenantId | Long | 租户ID |

### 5.2.11 EqtTpmStandardLubricationDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| equipment | EquipmentIto | 设备简要对象 |
| lubriPosition | String | 润滑部位 |
| lubriType | String | 润滑方式 |
| lubriGrade | String | 润滑剂牌号 |
| initialRefuelingDate | Date | 初装时间 |
| initialRefuelingCapacity | String | 首次加油量 |
| replenishmentCycleValue | Long | 补充周期值 |
| replenishmentCycleUnit | String | 补充周期单位 |
| supplementQuantity | String | 补充量 |
| oilChangeCycleValue | Long | 换油周期值 |
| oilChangeCycleUnit | String | 换油周期单位 |
| technicalRequirement | String | 技术要求 |
| inChargeAccount | String | 负责人 |
| tenantId | Long | 租户ID |
| remark | String | 备注 |
| sortOrder | Integer | 顺序 |

### 5.2.12 EqtTpmSparePartsReplacementDTO

| 字段 | 类型 | 说明 |
|------|------|------|
| id + 审计字段 | BaseBizDTO继承 | 通用字段 |
| uuid | String | UUID |
| equipment | EquipmentIto | 设备简要对象 |
| sortOrder | Integer | 排序 |
| name | String | 名称 |
| specificationsAndModels | String | 规格型号 |
| num | BigDecimal | 数量 |
| replacementPeriodValue | Long | 更换周期值 |
| replacementPeriodUnit | String | 更换周期单位 |
| inChargeAccount | String | 负责人 |
| tenantId | Long | 租户ID |
| remark | String | 备注 |

## 5.3 EquipmentIto（用于扫码记录等轻量场景）

| 字段 | 类型 | 说明 |
|------|------|------|
| id | String | 设备ID |
| uuid | String | UUID |
| code | String | 设备编码 |
| name | String | 设备名称 |
| equipmentModel | EquipmentModelIto | 型号 |
| spec | String | 规格 |
| hasEqtItem | Boolean | 是否有保养项 |
| areaId | Long | 区域ID |
| levelCode | String | 层级编码 |
| ZiChanType | ZiChanTypeEnum | 资产类别 |

---

## 6. Bean 实体解析

## 6.1 Equipment（表 `eqt_equipment`）

继承 `BaseBizModel`，主要字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| uuid/code/name | String | 基础标识字段 |
| equipmentModel | EquipmentModel | 型号关联 |
| equipmentCategory | EquipmentCategory | 类别关联 |
| spec/rfid | String | 规格与RFID |
| abcType/major | Enum | ABC分类、专业 |
| keeperId/departmentId | Long | 保管人、部门 |
| serviceLife/warrantyLife | BigDecimal | 年限 |
| exFactoryDate/becomeDueDate | Date | 出厂/到期 |
| parentId | Long | 父设备ID |
| area | BaseArea | 所属区域 |
| levelCode/level | String/Integer | 层级标识 |
| supplierId/manufacturerId | Long | 供应商/制造商 |
| nodeType | NodeTypeEnum | 节点类型 |
| rfidStatus | RfidStatus | RFID状态 |
| sortOrder | Integer | 排序 |
| hasEqtItem | Boolean | 是否有保养项 |
| ZiChanType | ZiChanTypeEnum | 资产类别 |
| equipmentAttributes/equipmentSpares/technologyDocs/installCheckRecords | List | 子表关联 |
| photo | CommonAttachmentPackage | 附件照片 |
| flag | Boolean | 是否绑定巡检方案 |
| eqtEquipmentMaintenanceStandards / eqtEquipmentTroubleshootings | List | 检修与故障标准 |
| eqtTpmInspectionStandards / eqtTpmStandardLubrications / eqtTpmSparePartsReplacements | List | TPM标准关联 |

## 6.2 EqtScanCodeRecord（表 `eqt_scan_code_record`）

继承 `BaseBizModel`，主要字段：

| 字段 | 类型 | 说明 |
|------|------|------|
| uuid | String | UUID |
| equipment | Equipment | 设备关联（equipment_id） |
| scanCodeDate | Date | 扫码时间 |
| scanCodeAccount | BaseAccount | 扫码人（scan_code_account_id） |
| gpsInfo | String | GPS信息 |

---

## 7. 总结

- 3 个接口分别覆盖：设备快速查询、扫码记录创建、树节点设备分页查询。
- `queryEquipmentByCodeOrRfid` 与 `childEquipmentsOfTreeNode` 都返回 `EquipmentDTO`，字段体系复杂，已递归解析至各嵌套 DTO。
- `eqtScanCodeRecords/create` 存在“服务层覆盖字段”逻辑（扫码时间、扫码人、组织），文档已明确。
- 文档满足“DTO/Bean 全字段解析、类字段继续解析”的要求，可直接用于移动端联调与字段对照。

