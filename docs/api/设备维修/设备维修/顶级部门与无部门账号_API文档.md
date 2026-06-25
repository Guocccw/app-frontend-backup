# OrganizationController - 顶级部门与无部门账号 API 文档

## 1. 文档范围

本文解析 `OrganizationController` 的以下两个接口：

1. `GET /leapower-user/w/organizations/{orgId}/getTopLevelDepartment`
2. `POST /leapower-user/w/organizations/{orgId}/getAccountsWithoutDept`

Controller 类级路径为 `@RequestMapping("/w/organizations")`，因此完整路径均在其下拼接。

---

## 2. 接口一：获取机构顶级部门

### 2.1 基本信息

- **URL**: `/leapower-user/w/organizations/{orgId}/getTopLevelDepartment`
- **Method**: `GET`
- **Controller 方法**: `OrganizationController#getTopLevelDepartment`
- **返回类型**: `RestDTO<List<DepartmentDTO>>`

### 2.2 入参

仅有路径参数：

| 参数名 | 位置 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| orgId | Path | Long | 是 | 机构 ID |

### 2.3 接口逻辑（代码行为）

查询 `Department` 表（实体：`uc_department`）并过滤：

- `org_id = orgId`
- `parent_id is null`（仅一级部门）
- `is_delete = false`

然后通过 `departmentConvertor.toListDTO(...)` 转为 `DepartmentDTO` 列表后返回。

### 2.4 出参结构

`RestDTO<List<DepartmentDTO>>`，其中 `data` 为顶级部门数组。

---

## 3. 接口二：获取机构下无部门账号（分页）

### 3.1 基本信息

- **URL**: `/leapower-user/w/organizations/{orgId}/getAccountsWithoutDept`
- **Method**: `POST`
- **Controller 方法**: `OrganizationController#getAccountsWithoutDept`
- **返回类型**: `RestPageDTO<AccountITO2>`

### 3.2 入参

#### 3.2.1 Path 参数

| 参数名 | 位置 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| orgId | Path | Long | 是 | 机构 ID |

#### 3.2.2 Body 参数：`WebRequest`

方法签名为 `@RequestBody WebRequest webRequest`，类型来自基础依赖：
`com.dhc.leapower.base.model.jpa.querydsl.helper.WebRequest`（仓库内无源码）。

结合项目通用用法（`getPage()`、`getCondition()`）可归纳字段如下：

| 字段路径 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | object | 否 | 分页对象 |
| page.page | integer | 否 | 页码（从 0 开始） |
| page.size | integer | 否 | 每页条数 |
| page.orders | array | 否 | 排序数组 |
| page.orders[].property | string | 否 | 排序字段 |
| page.orders[].direction | string | 否 | `ASC` / `DESC` |
| condition | object | 否 | 条件树 |
| condition.property | string | 否 | 当前节点字段名 |
| condition.value | array | 否 | 条件值数组 |
| condition.operator | string | 否 | 操作符（如 `EQ`、`LIKE`、`IN`） |
| condition.connect | string | 否 | 连接方式（如 `AND`、`OR`、`SINGLE`） |
| condition.children | array | 否 | 子条件节点列表 |
| addition | object | 否 | 扩展参数（本接口未使用） |

#### 3.2.3 请求示例

```json
{
  "page": {
    "page": 0,
    "size": 20,
    "orders": [
      {
        "property": "id",
        "direction": "DESC"
      }
    ]
  },
  "condition": {
    "connect": "AND",
    "children": [
      {
        "property": "statusCode",
        "value": ["SHENGXIAO"],
        "operator": "EQ",
        "connect": "SINGLE"
      }
    ]
  },
  "addition": {}
}
```

### 3.3 接口逻辑（代码行为）

1. 将 `webRequest.condition` 转为 QueryDSL `Predicate`（`accountService.getPredicateFromConditon`）。
2. 固定追加过滤条件：
   - `qAccount.orgId.eq(orgId)`
   - `qAccount.depUuid.isNull()`（无部门账号）
   - `qAccount.isDelete.isFalse()`
3. 分页查询 `Page<Account>`。
4. 每个 `Account` 通过 `accountITO2Convertor.toDTO(account, true)` 转成 `AccountITO2`。
5. 返回 `RestPageDTO.success(dtoList, accounts)`。

### 3.4 出参结构

`RestPageDTO<AccountITO2>`，`data` 为账号列表，带分页元信息。

> 注意：由于查询条件强制 `depUuid is null`，`AccountITO2.dept` 在该接口通常为 `null`。

---

## 4. 通用包装类解析

## 4.1 `RestDTO<T>`

- **类路径**：`com.dhc.leapower.base.web.dto.result.RestDTO`
- **源码位置**：基础依赖（本仓库无源码）
- **本接口泛型**：`T = List<DepartmentDTO>`

常见返回字段（以项目既有接口返回为准）：

| 字段 | 类型 | 说明 |
|---|---|---|
| code / status | string 或 number | 成功/失败状态字段（不同序列化配置可能不同） |
| message | string | 提示信息 |
| data | object | 业务数据 |

## 4.2 `RestPageDTO<T>`

- **类路径**：`com.dhc.leapower.base.web.dto.result.RestPageDTO`
- **源码位置**：基础依赖（本仓库无源码）
- **本接口泛型**：`T = AccountITO2`

常见分页语义字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| code / status | string 或 number | 请求状态 |
| message | string | 提示信息 |
| data | array | 当前页记录 |
| totalElements | number | 总记录数（命名以实际序列化为准） |
| totalPages | number | 总页数（命名以实际序列化为准） |
| page / number | number | 当前页码 |
| size | number | 页大小 |

---

## 5. DTO / Bean / 枚举 详细字段解析

## 5.1 `DepartmentDTO`

- **类**：`com.dhc.leapower.business.user.dto.department.DepartmentDTO`
- **继承**：`BaseBizDTO`（基础依赖）
- **在接口中的位置**：
  - 接口一出参 `List<DepartmentDTO>`
  - 接口二中 `AccountITO2.dept` 的类型（本接口场景通常 `null`）

### 5.1.1 自身声明字段

| 字段 | 类型 | 说明 |
|---|---|---|
| depFullname | string | 部门全称 |
| depName | string | 部门名称 |
| depShortname | string | 部门简称 |
| depEnglish | string | 部门英文名 |
| depLevelCode | string | 部门层级编码 |
| depNo | string | 部门编码 |
| parentUuid | string | 上级部门 UUID |
| isReal | boolean | 是否实体部门 |
| depOfficerName | string | 部门负责人姓名 |
| depPhoneNumber | string | 负责人联系电话 |
| depTypeCode | string | 部门类型编码 |
| displayOrder | integer | 显示顺序 |
| orgUuid | string | 所属机构 UUID |
| uuid | string | 部门 UUID |
| parentId | string | 父部门 ID（DTO 中是字符串） |
| manager | AccountDTO | 部门主管 |
| linker | AccountDTO | 部门联系人 |
| guarders | List<AccountITO> | 部门安全员列表 |
| code | string | `depNo` 的别名（`@JsonProperty("code")`） |
| name | string | `depName` 的别名（`@JsonProperty("name")`） |

### 5.1.2 继承字段（`BaseBizDTO`）

`BaseBizDTO` 在基础依赖中，仓库无源码。根据本项目 convertor/返回习惯，常见包括：

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Long/string | 主键 ID |
| orgId | Long/string | 组织 ID |
| remark | string | 备注 |
| createdBy / createdDate | string/date | 创建人/创建时间 |
| lastModifiedBy / lastModifiedDate | string/date | 修改人/修改时间 |
| tenantId / sequenceTime / bizVariable | - | 框架业务扩展字段（是否返回取决于序列化配置） |

### 5.1.3 本接口里实际赋值情况

`DepartmentConvertor#toDTO` 明确设置了：

- `id`
- `depFullname/depName/depShortname/depEnglish`
- `depLevelCode/depNo`
- `isReal`
- `depOfficerName/depPhoneNumber/depTypeCode/displayOrder`
- `orgUuid/uuid/orgId`
- `parentUuid/parentId`
- `remark`
- `guarders`
- `manager`、`linker`（只塞 `id` + `personName`）

---

## 5.2 `AccountDTO`（作为 `DepartmentDTO.manager/linker` 的类型）

- **类**：`com.dhc.leapower.business.user.dto.account.AccountDTO`
- **继承**：`BaseBizDTO`

### 5.2.1 类定义主要字段（按业务分组）

| 字段 | 类型 | 说明 |
|---|---|---|
| accountName | string | 登录名 |
| password | string | 密码 |
| needModifyPwd | boolean | 是否需要修改密码 |
| pwdUpdatetime | date | 密码更新时间 |
| loginFailureCount | integer | 登录失败次数 |
| invalidTime | date | 密码失效时间 |
| unlockTime | date | 解锁时间 |
| isEmail | string | 是否绑定邮箱 |
| emailId | string | 邮箱 |
| isPhone | string | 是否绑定手机 |
| accountPhone | string | 手机号 |
| personUuid | string | 人员 UUID |
| personName | string | 人员姓名 |
| accountNo | string | 账号编码 |
| accountTypeCode | string | 账号类型 |
| jobName | string | 职位名称 |
| orgUuid | string | 机构 UUID |
| depUuid | string | 部门 UUID |
| org | OrganizationDTO | 机构对象 |
| dept | DepartmentDTO | 部门对象 |
| uuid | string | 账号 UUID |
| personPost | string | 岗位文本 |
| dictKey/dictName | string | 字典映射字段 |
| statusCode | OrgStatusEnum | 状态 |
| defaultLanguage | string | 默认语言 |
| lastLoginDate | date | 最后登录时间 |
| loginName | string | 主账号登录名 |
| mainAccountId | Long | 主账号 ID |
| userTypes | List<UserTypeDTO> | 用户类型 |
| areas | List<AreaDTO> | 区域列表 |
| majors | List<MajorEnum> | 专业列表 |
| posts | List<TeamPostType> | 岗位类型 |
| postDetails | List<TeamPostDetailType> | 岗位明细 |
| roles | List<RoleDTO> | 角色列表 |
| sysApps | List<SysAppDTO> | 应用列表 |
| orgApps | List<OrgAppDTO> | 应用实例列表 |
| totalPoints | integer | 积分 |
| lastPointsUpdateTime | date | 积分更新时间 |
| rank | string | 排名 |
| secretsDegree | string | 密级 |
| gender | GenderTypeEnum | 性别 |
| phoneNumber | string | 主账号手机号 |
| type | PersonType | 人员类型 |
| tempPersonType | TempPersonType | 临时人员类型 |
| entryDate | date | 入职日期 |
| quitDate | date | 离职日期 |
| bracelet | string | 手环串号 |
| jobStatusCode | JobStatusEnum | 员工状态 |
| isSynced | boolean | 是否已同步 |

### 5.2.2 本接口里实际返回子集

`DepartmentConvertor#toDTO` 中，`manager/linker` 仅创建简化对象：

- `id`
- `personName`

即使类型是 `AccountDTO`，其余字段在本接口通常不会填充。

---

## 5.3 `AccountITO`

- **类**：`com.dhc.leapower.business.user.dto.account.AccountITO`
- **继承**：无
- **用途**：`DepartmentDTO.guarders` 元素类型

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 账号 ID |
| personName | string | 用户姓名 |
| areas | List<AreaITO> | 区域列表 |
| majors | List<MajorEnum> | 专业列表 |
| posts | List<TeamPostType> | 岗位列表 |

---

## 5.4 `AccountITO2`

- **类**：`com.dhc.leapower.business.user.dto.account.AccountITO2`
- **继承**：无
- **用途**：接口二 `RestPageDTO<AccountITO2>` 的 `data` 元素

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Long（序列化为 string） | 主键 ID |
| uuid | string | 账号 UUID |
| loginName | string | 主账号登录名（来自 `AccountMain.name`） |
| accountName | string | 登录账号名 |
| personName | string | 人员姓名 |
| areas | List<AreaITO> | 账号区域列表 |
| dept | DepartmentDTO | 所属部门（本接口通常为 `null`） |
| majors | List<MajorEnum> | 专业列表 |
| posts | List<TeamPostType> | 岗位类型列表 |
| jobName | string | 职位 |

`AccountITO2Convertor#toDTO` 的赋值来源：

- `id/uuid/accountName/jobName/personName` 来自 `Account` 本体
- `loginName` 来自 `AccountMain.name`
- `dept` 通过 `depUuid -> Department` 查出后转换
- `areas/majors/posts` 来自账户关联集合

---

## 5.5 `AreaITO`

- **类**：`com.dhc.leapower.business.user.dto.area.AreaITO`
- **继承**：无

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string | 区域 ID |
| code | string | 区域编码 |
| name | string | 区域名称 |

---

## 5.6 枚举类型

### 5.6.1 `MajorEnum`（专业）

- **类**：`com.dhc.leapower.business.user.model.personinfo.MajorEnum`

| 枚举值 | 描述 |
|---|---|
| GONGYI | 工艺 |
| DIANQI | 电气 |
| JIXIE | 机械 |
| QITA | 其他 |

### 5.6.2 `TeamPostType`（岗位类型）

- **类**：`com.dhc.leapower.business.user.enums.team.TeamPostType`

| 枚举值 | 描述 |
|---|---|
| INSPECTION | 巡检 |
| MAINTENANCE | 保养 |
| CENTER | 中控 |
| REPAIR | 维修 |
| MANAGER | 管理 |
| ENGINEER | 专业工程师 |

---

## 6. 关联实体（Model）与表

两个接口核心涉及：

| Java 实体 | 表名 | 作用 |
|---|---|---|
| `Department` | `uc_department` | 顶级部门查询、部门 DTO 转换数据源 |
| `Account` | `uc_account`（按项目命名习惯） | 无部门账号分页查询数据源 |
| `AccountMain` | `uc_account_main`（按项目命名习惯） | 提供 `AccountITO2.loginName` |

> 说明：`Department` 的实体类在仓库中明确标注 `@Entity(name = "uc_department")`；`Account`、`AccountMain` 的表名请以其实体注解或实际数据库为准。

---

## 7. 关键差异与使用注意

1. `getTopLevelDepartment` 是 **GET + Path 参数**，不接收 body。
2. `getAccountsWithoutDept` 是 **POST + WebRequest body**，并且服务端强制过滤 `depUuid is null`。
3. 接口二虽然 `AccountITO2` 包含 `dept` 字段，但由于过滤条件，此字段通常为空。
4. 接口一里的 `manager/linker` 类型是 `AccountDTO`，但当前转换逻辑只填 `id/personName`，不能当成完整账号对象使用。
5. `RestDTO/RestPageDTO/WebRequest/BaseBizDTO` 均来自基础依赖，字段以运行时序列化与依赖版本为准。

