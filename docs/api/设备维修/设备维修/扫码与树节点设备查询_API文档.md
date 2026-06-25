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
            {
                "property": "id",
                "direction": "ASC"
            }
        ],
        "page": 0,
        "size": 20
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
                "property": "isDelete",
                "value": [
                    false
                ],
                "operator": "EQ",
                "connect": "SINGLE",
                "children": null
            }
        ]
    },
    "addition": {
        "id": "604034056782368769",
        "type": "ORG"
    }
}
```

### 4.3 出参格式（保留）

```json
{
    "status": "success",
    "data": [
        {
            "id": "24153",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1647505566000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "a0a24f27694342c58c372751ccb91660",
            "code": "2111-AF01",
            "name": "板式喂料机",
            "equipmentModel": {
                "id": "703175684805120001",
                "createdBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
                "createdDate": 1645579748000,
                "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
                "lastModifiedDate": 1666861195000,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "uuid": "b65f00f0-0d99-4ed8-bc62-76e2247a2695",
                "code": "B2300×10000mm",
                "name": "板式喂料机",
                "equipmentCategory": {
                    "id": "224",
                    "createdBy": null,
                    "createdDate": 1622195268000,
                    "lastModifiedBy": null,
                    "lastModifiedDate": null,
                    "orgId": "604034056782368769",
                    "tenantId": null,
                    "remark": null,
                    "sequenceTime": null,
                    "bizVariable": null,
                    "uuid": "d7c6e2b6c1d74e74bcb1601562b45ff2",
                    "code": "OTHERS",
                    "name": "其它设备",
                    "parentId": null,
                    "status": "SHENGXIAO"
                },
                "spec": null,
                "supplier": null,
                "manufacturer": null,
                "abcType": "B",
                "major": "JIXIE",
                "serviceLife": 100.00,
                "warrantyLife": 100.00,
                "status": null
            },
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
            "spec": "型号： B2300×10000mm \n链板宽度：2300mm \n中心距：10000mm \n给料能力：850-900t/h，max.1100t/h \n给料速度：0.116-0.12m/s \n拉紧行程：400mm \n安装角度：18°",
            "rfid": null,
            "abcType": "B",
            "major": "JIXIE",
            "keeper": null,
            "department": null,
            "serviceLife": 0.00,
            "warrantyLife": 0.00,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "09622",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 19420,
            "hasEqtItem": true,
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
            "id": "24154",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "2f89fa96-8007-4111-85ac-d31bac815e75",
            "lastModifiedDate": 1658802692000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "55d40234404947da80d7c2e0e240fdd4",
            "code": "2112-AF01",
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
            "spec": "型号： B2300×10000mm \n链板宽度：2300mm \n中心距：10000mm \n给料能力：850-900t/h，max.1100t/h \n给料速度：0.116-0.12m/s \n拉紧行程：400mm \n安装角度：18°",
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
                "id": "654762897192275968",
                "name": "钙质原料破碎组2",
                "code": "SHS04",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171007",
                "sortOrder": 7
            },
            "levelCode": "09653",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 19451,
            "hasEqtItem": true,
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
            "id": "24155",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1656751739000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "083897a7490a4b6994c978bc09f0db81",
            "code": "2111-BC01",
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
            "spec": "型号： DTII(A)型  槽型 16080.2 \n规格：B1600×44300mm \n输送物料：石灰石 \n输送量：1200t/h \n带速：1.25 m/s \n角度：0° \n头尾轮水平距离：44300mm \n头轮直径：Ф800mm  \n尾轮直径：Ф800mm  \n拉紧装置:尾部螺旋拉紧  S=800mm \n装配形式：6型 \n驱动组合号：415",
            "rfid": null,
            "abcType": "A",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "09623",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 19421,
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
            "id": "24156",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1664328866000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": "保养设备：运行变量无法调用",
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "f4641ab73d0d4978a24ea8b3bde7970a",
            "code": "2112-BC01",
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
            "spec": "型号： DTII(A)型  槽型 16080.2 \n规格：B1600×57028mm \n输送物料：石灰石 \n输送量：1200t/h \n带速：1.25 m/s \n角度：0~15° \n头尾轮水平距离：55691mm \n头尾轮垂直距离：4500mm \n头轮直径：Ф800mm  \n尾轮直径：Ф800mm  \n拉紧装置:尾部螺旋拉紧  S=800mm \n装配形式：6型 \n驱动组合号：415",
            "rfid": null,
            "abcType": "A",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": null,
            "area": {
                "id": "654762897192275968",
                "name": "钙质原料破碎组2",
                "code": "SHS04",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171007",
                "sortOrder": 7
            },
            "levelCode": "09654",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 19452,
            "hasEqtItem": true,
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
            "id": "24157",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1676970279000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "2a40506006cf458b8c6fbbdf6c560f22",
            "code": "2111-BG01",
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
            "spec": "型号：YWZ5-315/50 \n功率：210W",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24155",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0962300002",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 6,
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
            "id": "24158",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037366000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "a13c8fa4ff6a40ed838896561f1a817e",
            "code": "2112-BG01",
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
            "spec": "型号：YWZ5-315/50 \n功率：210W",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "24156",
            "area": {
                "id": "654762897192275968",
                "name": "钙质原料破碎组2",
                "code": "SHS04",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171007",
                "sortOrder": 7
            },
            "levelCode": "0965400002",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 6,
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
            "id": "24159",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "77275619be8c42cf888778f37a88075c",
            "code": "2111-BV01",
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
            "spec": "规格：DN900 \n型式：电动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010001",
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
            "id": "24160",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "d5bde383696d4128872e98a6dff91e27",
            "code": "2111-BV02",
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
            "spec": "规格：DN600 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010002",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 2,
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
            "id": "24161",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "86600e7a0a2a4499a786ca26c5bfd0ed",
            "code": "2111-BV03",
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
            "spec": "规格：DN800 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010003",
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
            "id": "24162",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "7b2d2b58f435495f8f2da30c5e3384ae",
            "code": "2111-BV04",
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
            "spec": "规格：DN500 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010004",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 4,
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
            "id": "24163",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "d67a52ffc0f145ae8e93598498fd055d",
            "code": "2111-BV05",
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
            "spec": "规格：DN300 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010005",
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
            "id": "24164",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "6808489ddc89453d8ff96414fcee7941",
            "code": "2111-BV06",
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
            "spec": "规格：DN450 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010006",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 6,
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
            "id": "24165",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "5559d4702dcd4ce38201ef8dd5ba399b",
            "code": "2111-BV07",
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
            "spec": "规格：DN450 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650701906468950017",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963010007",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 7,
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
            "id": "24166",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037366000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "29cc2790159841e29128b3f9bf08d9dc",
            "code": "2112-BV01",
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
            "spec": "规格：DN900 \n型式：电动蝶阀",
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
                "id": "654762897192275968",
                "name": "钙质原料破碎组2",
                "code": "SHS04",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171007",
                "sortOrder": 7
            },
            "levelCode": "09655",
            "level": 1,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 19453,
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
            "id": "24167",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "07c5126817de40e4b14321f4aa76db6d",
            "code": "2112-BV02",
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
            "spec": "规格：DN600 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650740612319956992",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963110002",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 2,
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
            "id": "24168",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "6f651eee28674767893f1a958b1c401b",
            "code": "2112-BV03",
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
            "spec": "规格：DN800 \n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650740612319956992",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963110003",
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
            "id": "24169",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "5db331128bfa466981e6ac61d0c4eb0e",
            "code": "2112-BV04",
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
            "spec": "规格：DN500\n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650740612319956992",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963110004",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 4,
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
            "id": "24170",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "1c62fa0b1238443889d02d6dc6bbcb75",
            "code": "2112-BV05",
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
            "spec": "规格：DN300\n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650740612319956992",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963110005",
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
            "id": "24171",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "dec5b4b2de0e404d877220b621b88a6e",
            "code": "2112-BV06",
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
            "spec": "规格：DN450\n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650740612319956992",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963110006",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 6,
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
            "id": "24172",
            "createdBy": null,
            "createdDate": 1622941817000,
            "lastModifiedBy": "668300ef-7840-490d-8b90-5160c77d1fbf",
            "lastModifiedDate": 1634037322000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": null,
            "sequenceTime": null,
            "bizVariable": null,
            "uuid": "f305381bde1e49da8f98df5e7f936476",
            "code": "2112-BV07",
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
            "spec": "规格：DN450\n型式：手动蝶阀",
            "rfid": null,
            "abcType": "C",
            "major": "GONGYI",
            "keeper": null,
            "department": null,
            "serviceLife": null,
            "warrantyLife": null,
            "exFactoryDate": null,
            "becomeDueDate": null,
            "parentId": "650740612319956992",
            "area": {
                "id": "654762495822548992",
                "name": "钙质原料破碎组1",
                "code": "SHS02",
                "orgId": "604034056782368769",
                "tenantId": null,
                "parentId": "605079906686095363",
                "type": "GONGYIDANYUAN",
                "level": "3",
                "levelCode": "000110171005",
                "sortOrder": 5
            },
            "levelCode": "0963110007",
            "level": 2,
            "supplier": null,
            "manufacturer": null,
            "nodeType": null,
            "status": null,
            "ziChanType": null,
            "sortOrder": 7,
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
        }
    ],
    "pageable": {
        "totalElements": 12150,
        "numberOfElements": 20,
        "totalPages": 608,
        "number": 0,
        "first": true,
        "last": false,
        "size": 20,
        "fromNumber": 1,
        "toNumber": 20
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

