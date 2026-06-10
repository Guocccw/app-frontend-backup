# 服务单位部门 API 文档

## 组织管理

### 查询某机构子级部门树（newDeptTree）

- **接口路径**: `/leapower-user/w/organizations/{orgId}/newDeptTree`
- **请求方法**: GET
- **Controller**: `OrganizationController#newDeptTree`
- **接口含义**: 根据 `orgId` 查询该机构下**全部未删除**部门，并转换为 `KisenTreeDto` 列表返回（扁平结构，前端可按 `parentId` 组装树）。

---

### 入参

| 参数名 | 类型 | 描述 |
|--------|------|------|
| orgId | number(Long) | 组织ID（Path参数） |

---

### 出参（按你提供的格式原样保留）

```json
{
    "status": "success",
    "data": [
        {
            "uuid": "3ea1244e-8dfd-45b5-9bff-072c44540bf5",
            "orgId": "604034056782368769",
            "id": "609318988530339840",
            "parentId": null,
            "code": "BMGL001",
            "type": null,
            "name": "党委办公室(党委组织部）",
            "sortOrder": 3,
            "level": "01",
            "levelCode": "1004"
        },
        {
            "uuid": "5c5b504c-c400-418f-8dac-096fd7facfd3",
            "orgId": "604034056782368769",
            "id": "609319077139206145",
            "parentId": null,
            "code": "BMGL002",
            "type": null,
            "name": "党群纪检工作部",
            "sortOrder": 4,
            "level": "01",
            "levelCode": "1005"
        },
        {
            "uuid": "09efc876-2fe2-4ae6-84ab-aa45717b7309",
            "orgId": "604034056782368769",
            "id": "609319150170427392",
            "parentId": null,
            "code": "BMGL003",
            "type": null,
            "name": "综合管理部",
            "sortOrder": 2,
            "level": "01",
            "levelCode": "1003"
        },
        {
            "uuid": "a67c10e2-2f6f-45e2-946c-77ac4fb5658b",
            "orgId": "604034056782368769",
            "id": "609319221163216897",
            "parentId": null,
            "code": "BMGL004",
            "type": null,
            "name": "财务资金部",
            "sortOrder": 6,
            "level": "01",
            "levelCode": "1007"
        },
        {
            "uuid": "e5d5ace5-5a59-4739-8389-58477cfe7836",
            "orgId": "604034056782368769",
            "id": "609319280713945088",
            "parentId": null,
            "code": "BMGL005",
            "type": null,
            "name": "生产运行部",
            "sortOrder": 15,
            "level": "01",
            "levelCode": "1016"
        },
        {
            "uuid": "ea364e5f-55cc-409f-87e7-79ab305e2046",
            "orgId": "604034056782368769",
            "id": "609319425841057793",
            "parentId": "609319280713945088",
            "code": "BMGL005001",
            "type": null,
            "name": "生料工序",
            "sortOrder": 1,
            "level": "02",
            "levelCode": "1016001"
        },
        {
            "uuid": "7d1eeed7-5938-4e04-a2e6-f221e55ada0a",
            "orgId": "604034056782368769",
            "id": "609319515821461504",
            "parentId": "609319280713945088",
            "code": "BMGL005002",
            "type": null,
            "name": "熟料工序",
            "sortOrder": 2,
            "level": "02",
            "levelCode": "1016002"
        },
        {
            "uuid": "82514434-0c32-4fb1-b834-d8cf0f97fa69",
            "orgId": "604034056782368769",
            "id": "609319583467196417",
            "parentId": "609319280713945088",
            "code": "BMGL005003",
            "type": null,
            "name": "水泥工序",
            "sortOrder": 3,
            "level": "02",
            "levelCode": "1016003"
        },
        {
            "uuid": "463d3b1b-faa5-483a-95b9-d5c6b7616577",
            "orgId": "604034056782368769",
            "id": "609319687607570432",
            "parentId": "609319280713945088",
            "code": "BMGL005004",
            "type": null,
            "name": "发电工序",
            "sortOrder": 4,
            "level": "02",
            "levelCode": "1016004"
        },
        {
            "uuid": "871efcfd-eec3-4372-bab3-0339000415cf",
            "orgId": "604034056782368769",
            "id": "609319798328807425",
            "parentId": null,
            "code": "BMGL006",
            "type": null,
            "name": "企业管理部",
            "sortOrder": 5,
            "level": "01",
            "levelCode": "1006"
        },
        {
            "uuid": "635d6357-90cf-4dd1-94a9-2c3d7f35cecb",
            "orgId": "604034056782368769",
            "id": "609319849243463680",
            "parentId": null,
            "code": "BMGL007",
            "type": null,
            "name": "质量管理部",
            "sortOrder": 9,
            "level": "01",
            "levelCode": "1010"
        },
        {
            "uuid": "49ac8824-d18e-409e-9953-163cd3eb6324",
            "orgId": "604034056782368769",
            "id": "609319921142222849",
            "parentId": null,
            "code": "BMGL008",
            "type": null,
            "name": "安全生产部",
            "sortOrder": 10,
            "level": "01",
            "levelCode": "1011"
        },
        {
            "uuid": "aec50f7c-5af4-4b28-bfe9-965989227b7a",
            "orgId": "604034056782368769",
            "id": "609319993707876352",
            "parentId": null,
            "code": "BMGL009",
            "type": null,
            "name": "矿山运行部",
            "sortOrder": 14,
            "level": "01",
            "levelCode": "1015"
        },
        {
            "uuid": "689fe709-efb6-4202-8b96-38ac00a0e2f4",
            "orgId": "604034056782368769",
            "id": "609320063803084801",
            "parentId": "609319993707876352",
            "code": "BMGL009001",
            "type": null,
            "name": "破运工序",
            "sortOrder": 1,
            "level": "02",
            "levelCode": "1015001"
        },
        {
            "uuid": "fbbcb408-4c7c-43ce-b13d-9bf00334b4fd",
            "orgId": "604034056782368769",
            "id": "609320164093087744",
            "parentId": "609319993707876352",
            "code": "BMGL009002",
            "type": null,
            "name": "骨料工序",
            "sortOrder": 2,
            "level": "02",
            "levelCode": "1015002"
        },
        {
            "uuid": "71fb68f7-eca0-4351-b085-ec93305174f6",
            "orgId": "604034056782368769",
            "id": "609320234985213953",
            "parentId": null,
            "code": "BMGL010",
            "type": null,
            "name": "数智化技术部",
            "sortOrder": 8,
            "level": "01",
            "levelCode": "1009"
        },
        {
            "uuid": "bbd2046f-6f2a-456c-b363-ae9047b1909d",
            "orgId": "604034056782368769",
            "id": "609320309681573888",
            "parentId": null,
            "code": "BMGL011",
            "type": null,
            "name": "物资供应部",
            "sortOrder": 7,
            "level": "01",
            "levelCode": "1008"
        },
        {
            "uuid": "ca188b4b-8f80-4f7b-a18a-90bcf8792225",
            "orgId": "604034056782368769",
            "id": "609320373485326337",
            "parentId": null,
            "code": "BMGL012",
            "type": null,
            "name": "工程分公司",
            "sortOrder": 16,
            "level": "01",
            "levelCode": "1017"
        },
        {
            "uuid": "799d6228-038f-4435-a05f-74a312e3e343",
            "orgId": "604034056782368769",
            "id": "609320429936463872",
            "parentId": "609320373485326337",
            "code": "BMGL012001",
            "type": null,
            "name": "保全一工序",
            "sortOrder": 1,
            "level": "02",
            "levelCode": "1017001"
        },
        {
            "uuid": "eee9c1db-149b-4d38-b863-5f2ac3887b00",
            "orgId": "604034056782368769",
            "id": "609320482323320833",
            "parentId": "609320373485326337",
            "code": "BMGL012002",
            "type": null,
            "name": "保全二工序",
            "sortOrder": 2,
            "level": "02",
            "levelCode": "1017002"
        },
        {
            "uuid": "0de6b2c1-f013-4079-b8bf-bde4bac384ab",
            "orgId": "604034056782368769",
            "id": "609333089730056193",
            "parentId": null,
            "code": "BMGL000",
            "type": null,
            "name": "经理部",
            "sortOrder": 1,
            "level": "01",
            "levelCode": "1002"
        },
        {
            "uuid": "afb68f0a-6ca6-4791-a25a-027797faf573",
            "orgId": "604034056782368769",
            "id": "645246342158897153",
            "parentId": null,
            "code": "BMGL013",
            "type": null,
            "name": "技术研发中心",
            "sortOrder": 13,
            "level": "01",
            "levelCode": "1014"
        },
        {
            "uuid": "7fc6c378-aa2a-4bb4-b560-2f6175a595a6",
            "orgId": "604034056782368769",
            "id": "668048621396054017",
            "parentId": null,
            "code": "BMGL014",
            "type": null,
            "name": "能源环保部",
            "sortOrder": 11,
            "level": "02",
            "levelCode": "1012"
        },
        {
            "uuid": "d83e399a-6384-4d51-9f11-e24901d90a08",
            "orgId": "604034056782368769",
            "id": "738080757704052736",
            "parentId": "609319280713945088",
            "code": "BMGL005005",
            "type": null,
            "name": "发运工序",
            "sortOrder": 5,
            "level": "02",
            "levelCode": "1016005"
        },
        {
            "uuid": "64d14332-2a30-474f-af15-a6c59363f2b1",
            "orgId": "604034056782368769",
            "id": "766305364747505664",
            "parentId": null,
            "code": "BMGL015",
            "type": null,
            "name": "工程部",
            "sortOrder": 12,
            "level": "02",
            "levelCode": "1013"
        },
        {
            "uuid": "05ea0086-d770-490c-8813-2b387c414493",
            "orgId": "604034056782368769",
            "id": "777476270932905984",
            "parentId": null,
            "code": "sinoma",
            "type": null,
            "name": "南京凯盛",
            "sortOrder": 18,
            "level": "01",
            "levelCode": "1019"
        },
        {
            "uuid": "2b9cef97-c57c-4cc5-a61d-40ea9fdfcfa6",
            "orgId": "604034056782368769",
            "id": "814155625964523521",
            "parentId": null,
            "code": "BMGL016",
            "type": null,
            "name": "技术部",
            "sortOrder": 17,
            "level": "02",
            "levelCode": "1018"
        },
        {
            "uuid": "943f977e-a9b5-422c-8f4b-1b4d50015637",
            "orgId": "604034056782368769",
            "id": "844625562143051777",
            "parentId": "777476270932905984",
            "code": "znzz",
            "type": null,
            "name": "智能智造",
            "sortOrder": 1,
            "level": "02",
            "levelCode": "1019001"
        },
        {
            "uuid": "3426a86f-7da2-47d4-80fb-cdf783b93c6a",
            "orgId": "604034056782368769",
            "id": "1099246410110357504",
            "parentId": "609319280713945088",
            "code": "BMGL005006",
            "type": null,
            "name": "智慧商混站",
            "sortOrder": 7,
            "level": "02",
            "levelCode": "10166007"
        }
    ]
}
```

---

### 出参字段解析

接口真实返回类型为：`RestDTO<List<KisenTreeDto>>`

| 字段 | 类型 | 说明 |
|------|------|------|
| status | string | 请求处理状态（示例为 `success`，具体字段名以网关/基础包封装为准） |
| data | array(KisenTreeDto) | 部门节点列表（扁平结构） |

#### `KisenTreeDto`（DTO 全字段）

类：`com.dhc.leapower.business.user.dto.KisenTreeDto`  
继承：无

| 字段 | 类型 | 说明 | 数据来源（Department → DTO） |
|------|------|------|-----------------------------|
| uuid | string | 部门UUID | `Department.uuid` |
| orgId | string | 组织ID（字符串） | `String.valueOf(Department.orgId)` |
| id | string | 部门主键ID（字符串） | `Department.id.toString()` |
| parentId | string/null | 父部门ID（字符串） | `Department.parentId` 非空时 `toString()` |
| code | string | 部门编码 | `Department.depNo` |
| type | string/null | 类型（本接口未赋值，常为 `null`） | 未设置 |
| name | string | 部门名称 | `Department.depName` |
| sortOrder | number/null | 显示顺序 | `Department.displayOrder` |
| level | string/null | 部门层级 | `Department.depLevel` |
| levelCode | string/null | 部门层级码 | `Department.depLevelCode` |

---

### Bean（实体）详细解析：`Department`

类：`com.dhc.leapower.business.user.model.department.Department`  
继承：`BaseBizModel`（外部依赖，通常包含通用字段如 `id/orgId/isDelete/remark` 等，本仓库无源码）

| 字段 | 类型 | 说明 |
|------|------|------|
| depFullname | string | 部门全称 |
| depName | string | 部门名称 |
| depShortname | string | 部门简称 |
| depEnglish | string | 部门英文 |
| depLevelCode | string | 部门层级码 |
| depLevel | string | 部门层级 |
| depNo | string | 部门编码 |
| parentUuid | string | 父部门UUID |
| isReal | boolean | 是否实体部门 |
| depOfficerName | string | 负责人姓名 |
| depPhoneNumber | string | 负责人电话 |
| depTypeCode | string | 部门类型 |
| displayOrder | number | 显示顺序 |
| orgUuid | string | 组织UUID |
| uuid | string | 部门UUID |
| parentId | number(Long) | 父部门ID |
| manager | Account | 部门主管账号（关联） |
| linker | Account | 部门联系人账号（关联） |
| guarders | array(Account) | 部门安全员账号列表（关联） |
| isNewDept | boolean | 导入临时标记（`@Transient`） |

---

### 关键实现逻辑（接口行为）

- 查询：`departmentRepository.findByOrgIdAndIsDelete(orgId, false)`
- 转换：`departmentConvertor.changeToTreeListDTO(departments)` → `KisenTreeDto`
- 返回：`RestDTO.success(modelList)`

