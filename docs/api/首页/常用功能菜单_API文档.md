# 权限管理相关接口文档（小程序 & 桌面菜单）

参考 `移动端api文档.md` 风格，解析以下两个接口：

- `/leapower-user/w/authorizations/getDeskMenus`

所有 DTO/Bean（尤其是 `SysMenuDTO`）均按字段展开说明；基础包装类型（如 `RestDTO`、`RestListDTO`、`TreeNode`）按项目使用方式推导结构。

---

## 1. 获取桌面菜单列表

### 接口：获取当前登录用户桌面菜单列表

- **接口路径**: `/leapower-user/w/authorizations/getDeskMenus`
- **请求方法**: GET
- **Controller**: `com.dhc.leapower.business.user.controller.authorization.SystemAuthorizationController#getDeskMenus`

代码签名：

```java
@ApiOperation(value = "获取当前登录用户桌面菜单列表", notes = "")
@RequestMapping(value = "/getDeskMenus", method = RequestMethod.GET, produces = MediaType.APPLICATION_JSON_VALUE)
public RestListDTO<SysMenuDTO> getDeskMenus(
        HttpServletRequest request,
        @RequestParam(value = "subscribeType", defaultValue = "DESKTOP") SubscribeType subscribeType,
        @CurrentUser CurrentUserBean currentUserBean)
```

### 1.1 入参

#### 1.1.1 Header

| 参数名        | 类型   | 必填 | 描述                                                                |
| ------------- | ------ | ---- | ------------------------------------------------------------------- |
| terminal-type | string | 是   | 终端类型，枚举 `LoginType`，常见值：`WEB`、`MIN_PROGRAM`、`OPEX` 等 |

#### 1.1.2 Query 参数

| 参数名        | 类型   | 必填 | 描述                                                                              |
| ------------- | ------ | ---- | --------------------------------------------------------------------------------- |
| subscribeType | string | 否   | 订阅类型，默认值 `DESKTOP`；枚举 `SubscribeType`，通常 `DESKTOP` 表示桌面菜单偏好 |

#### 1.1.3 鉴权注入

| 参数名          | 类型              | 来源           | 描述                                                    |
| --------------- | ----------------- | -------------- | ------------------------------------------------------- |
| currentUserBean | `CurrentUserBean` | `@CurrentUser` | 当前登录用户信息，内部使用 `getAccountId()` 获取账号 ID |

> 注意：这些不是 JSON body 入参，而是 HTTP 头 + query + 鉴权注入。

---

### 1.2 出参格式（结构说明）

返回类型为 `RestListDTO<SysMenuDTO>`（基础依赖），典型结构可理解为：

```json
{
  "status": "success",
  "data": [
    {
      "id": "758746527983226881",
      "menuNo": "appletOverviewSafety",
      "menuName": "安全管理驾驶舱",
      "shortName": null,
      "menuDescribe": "",
      "displayOrder": 5,
      "sysAppUuid": null,
      "menuHref": "/",
      "parentUuid": null,
      "menuType": "CAIDAN",
      "uuid": "48d52869-85ea-4329-bc25-bccd92f76f50",
      "menuIcon": "",
      "internationalKey": "i18n_menu_appletOverviewSafety",
      "isValid": true,
      "isStandards": true,
      "isModuleHomePage": false,
      "parentNo": "appletOverview",
      "sysAppId": "1",
      "orgAppId": null,
      "children": [],
      "isOnDesk": true
    },
    {
      "id": "848156910501777408",
      "menuNo": "appletTrainMarkingTask",
      "menuName": "阅卷任务",
      "shortName": null,
      "menuDescribe": "",
      "displayOrder": 9,
      "sysAppUuid": null,
      "menuHref": "/",
      "parentUuid": null,
      "menuType": "CAIDAN",
      "uuid": "3c765d18-6393-4a07-ba0b-76a868a50df5",
      "menuIcon": "feature-1",
      "internationalKey": "i18n_menu_appletTrainMarkingTask",
      "isValid": true,
      "isStandards": true,
      "isModuleHomePage": false,
      "parentNo": "appletTrainingExam",
      "sysAppId": "1",
      "orgAppId": null,
      "children": [],
      "isOnDesk": true
    }
  ]
}
```

| 字段   | 类型   | 描述                          |
| ------ | ------ | ----------------------------- |
| status | string | 请求状态（如 `success`）      |
| data   | array  | 菜单列表，元素为 `SysMenuDTO` |

---

### 1.3 行为概述

逻辑片段（简化）：

- 从 header 获取 `LoginType loginType = LoginType.valueOf(request.getHeader("terminal-type"))`
- 从 `currentUserBean` 获取账号 ID：`Long currAccountId = Long.valueOf(currentUserBean.getAccountId())`
- 分支：
  - 若 `loginType == MIN_PROGRAM` 且当前账号 **从未设置过偏好**（`!roleMenuService.isSetted(currAccountId, loginType)`）：
    - 先调用私有方法 `getAuthorizedMenus4MiniProgram(currAccountId, loginType, null)` 得到当前账号在小程序下的全部授权菜单（`SysMenuDTO` 列表）
    - 过滤出父菜单为 `CATE_APPLET` 的子菜单，并将这些菜单的 `isOnDesk` 标记为 `true`
  - 否则：
    - 从 `accountMenu` 表中查询当前账号 + 登录类型 + 订阅类型（subscribeType）的配置，联表拿到对应的 `SysMenu` 列表
    - 转为 `SysMenuDTO`，并根据 `exist(currAccountId, loginType, menuNo)` 标记 `isOnDesk`

---

### 2.设置当前登录用户桌面菜单列表（setDeskMenus）

- **接口路径**: `/leapower-user/w/authorizations/setDeskMenus`
- **请求方法**: POST
- **Controller**: `SystemAuthorizationController#setDeskMenus`
- **接口说明**: 设置当前登录用户在指定终端类型（`terminal-type`）和订阅类型（`subscribeType`）下的菜单偏好列表。

---

### 入参

#### 1) Query 参数

| 参数名        | 类型         | 必填 | 默认值  | 描述                                             |
| ------------- | ------------ | ---- | ------- | ------------------------------------------------ |
| subscribeType | string(enum) | 否   | DESKTOP | 订阅类型：`DESKTOP`（桌面）/`CARD`（工作台卡片） |

#### 2) Header 参数

| 参数名              | 类型         | 必填 | 描述                                                                   |
| ------------------- | ------------ | ---- | ---------------------------------------------------------------------- |
| terminal-type       | string(enum) | 是   | 登录终端类型，取值来自 `LoginType`（`WEB`/`APP`/`OPEX`/`MIN_PROGRAM`） |
| Authorization/Token | string       | 是   | 当前登录态，用于 `@CurrentUser` 获取账号                               |

#### 3) Body 参数（`List<AccountMenuDTO>`）

```json
[
  {
    "id": "123",
    "accountId": "1",
    "sysMenu": {
      "id": "758765763577270273",
      "menuNo": "appletOverviewEnergy"
    },
    "sortOrder": 1,
    "loginType": "MIN_PROGRAM",
    "subscribeType": "DESKTOP"
  }
]
```

> 说明：Controller 层会忽略 body 中的 `accountId/loginType` 最终值，服务层会强制覆盖为“当前登录账号 + 当前请求 terminal-type”。

##### `AccountMenuDTO` 字段解析（请求体元素）

类：`com.dhc.leapower.business.user.dto.menu.AccountMenuDTO`  
继承：`BaseBizModel`（外部依赖，通常包含 `id/orgId/isDelete/remark` 等通用业务字段）

| 字段          | 类型               | 必填 | 说明                                               |
| ------------- | ------------------ | ---- | -------------------------------------------------- |
| id            | string/number      | 否   | 偏好记录ID；有值表示更新倾向，无值表示新增倾向     |
| accountId     | string/number      | 否   | 账号ID（会被服务层覆盖为当前登录账号）             |
| sysMenu       | object(SysMenuDTO) | 是   | 目标菜单对象（至少需要能定位菜单ID）               |
| sortOrder     | number             | 否   | 排序值                                             |
| loginType     | string(enum)       | 否   | 登录类型（会被服务层覆盖为当前请求 terminal-type） |
| subscribeType | string(enum)       | 否   | 订阅类型；为空时 convertor 默认 `DESKTOP`          |

##### 嵌套字段：`AccountMenuDTO.sysMenu`（`SysMenuDTO`）

类：`com.dhc.leapower.business.user.dto.menu.SysMenuDTO`  
继承：`BaseDTO`

| 字段             | 类型              | 说明                    |
| ---------------- | ----------------- | ----------------------- |
| id               | string/number     | 菜单主键ID（推荐传）    |
| menuNo           | string            | 菜单编码                |
| menuName         | string            | 菜单名称                |
| shortName        | string            | 菜单简称                |
| menuDescribe     | string            | 菜单描述                |
| displayOrder     | number            | 显示顺序                |
| sysAppUuid       | string            | 系统应用UUID            |
| menuHref         | string            | 菜单路径                |
| parentUuid       | string            | 父菜单UUID              |
| menuType         | string(enum)      | 菜单类型（如 `CAIDAN`） |
| uuid             | string            | 菜单UUID                |
| menuIcon         | string            | 菜单图标                |
| internationalKey | string            | 国际化Key               |
| isValid          | boolean           | 是否启用                |
| isStandards      | boolean           | 是否标准菜单            |
| isModuleHomePage | boolean           | 是否模板首页            |
| parentNo         | string            | 父菜单编码              |
| sysAppId         | string/number     | 应用ID                  |
| orgAppId         | string/number     | 应用实例ID              |
| children         | array(SysMenuDTO) | 子菜单                  |
| isOnDesk         | boolean           | 是否偏好                |

---

### 出参

Controller 返回类型：`RestDTO<Void>`

| 字段        | 类型          | 描述                             |
| ----------- | ------------- | -------------------------------- |
| status/code | string/number | 成功状态码（由基础响应封装决定） |
| message     | string        | 提示信息                         |
| data        | null          | 无业务数据，成功时通常为空       |

---

### 相关实体（Bean）解析

#### 1) `AccountMenu`

类：`com.dhc.leapower.business.user.model.menu.AccountMenu`  
继承：`BaseBizModel`

| 字段          | 类型                | 说明                      |
| ------------- | ------------------- | ------------------------- |
| accountId     | number(Long)        | 账号ID                    |
| sysMenu       | SysMenu             | 菜单实体（`uc_sys_menu`） |
| sortOrder     | number              | 排序                      |
| loginType     | enum(LoginType)     | 登录终端类型              |
| subscribeType | enum(SubscribeType) | 订阅类型                  |

#### 2) `AccountMenuSetting`

类：`com.dhc.leapower.business.user.model.menu.AccountMenuSetting`  
继承：`BaseBizModel`

| 字段      | 类型            | 说明           |
| --------- | --------------- | -------------- |
| accountId | number(Long)    | 账号ID         |
| isSet     | boolean         | 是否已设置偏好 |
| loginType | enum(LoginType) | 登录终端类型   |

> 作用：首次设置偏好时会写入一条“已设置”记录，避免后续走默认偏好逻辑。

#### 3) `SubscribeType` 枚举

类：`com.dhc.leapower.business.user.model.menu.SubscribeType`

| 枚举值  | 含义           |
| ------- | -------------- |
| DESKTOP | 桌面订阅       |
| CARD    | 工作台卡片订阅 |

---

### 接口执行流程（实现细节）

1. 从 header 读取 `terminal-type` 转为 `LoginType`。
2. 从 `@CurrentUser` 读取当前账号ID。
3. `accountMenuConvertor.toListModel(accountMenuDTOS)` 转实体：
   - `subscribeType` 为空时默认 `DESKTOP`
   - `loginType` 为空时默认 `WEB`（但后续会被服务层覆盖）
4. 调用 `roleMenuService.setDeskMenus(currAccountId, loginType, accountMenus, subscribeType)`：
   - 强制将每个 `AccountMenu` 的 `accountId`、`loginType` 设为当前值；
   - 若该账号+终端首次设置，则插入 `AccountMenuSetting(isSet=true)`；
   - 删除当前账号/终端/订阅类型下“不在本次列表中的旧偏好”；
   - 保存本次提交的菜单偏好列表。
5. 返回 `RestDTO.success()`。

---

### 注意事项

- 该接口是“覆盖式设置”语义：提交列表即目标状态，未包含的历史菜单会被删除（同 `subscribeType` 维度内）。
- 若前端传 `accountId/loginType` 与当前登录上下文不一致，最终仍以服务端当前用户与 header 为准。
- 请求体建议至少传 `sysMenu.id`（或足以定位菜单的字段），否则无法正确关联菜单。

## 3. 获取小程序授权菜单（树结构）

### 接口：获取当前登录用户可访问菜单列表（小程序 only）

- **接口路径**: `/leapower-user/w/authorizations/getAuthorizedMenus4MiniProgram`
- **请求方法**: GET
- **Controller**: `SystemAuthorizationController#getAuthorizedMenus4MiniProgram(HttpServletRequest, CurrentUserBean)`

代码签名：

```java
@ApiOperation(value = "获取当前登录用户可访问菜单列表(小程序only)", notes = "")
@RequestMapping(
    value = {"getAuthorizedMenus4MiniProgram"},
    method = RequestMethod.GET,
    produces = MediaType.APPLICATION_JSON_VALUE)
public RestDTO<List<TreeNode<String, TreeNode.SameTypeEnum>>>
getAuthorizedMenus4MiniProgram(HttpServletRequest request,
                               @CurrentUser CurrentUserBean currentUserBean)
```

### 2.1 入参

#### 2.1.1 Header

| 参数名        | 类型   | 必填 | 描述                               |
| ------------- | ------ | ---- | ---------------------------------- |
| terminal-type | string | 是   | 必须为 `MIN_PROGRAM`，否则断言失败 |

> 代码中：`LoginType loginType = LoginType.valueOf(request.getHeader("terminal-type")); assert loginType == LoginType.MIN_PROGRAM;`

#### 2.1.2 鉴权注入

| 参数名          | 类型              | 来源           | 描述                                                |
| --------------- | ----------------- | -------------- | --------------------------------------------------- |
| currentUserBean | `CurrentUserBean` | `@CurrentUser` | 当前登录用户信息，使用 `getAccountId()` 作为账号 ID |

---

### 2.2 出参格式（树结构）

返回类型：`RestDTO<List<TreeNode<String, TreeNode.SameTypeEnum>>>`

可以理解为：

```json
{
  "status": "success",
  "data": [
    {
      "id": "CATE_APPLET",
      "name": "小程序分类",
      "type": "ALL_SAMED",
      "data": {
        /* SysMenuDTO */
      },
      "children": [
        {
          "id": "MENU_X",
          "name": "某子菜单",
          "type": "ALL_SAMED",
          "data": { /* SysMenuDTO */ },
          "children": [ ... ]
        }
      ]
    }
  ]
}
```

其中：

| 字段   | 类型   | 描述                              |
| ------ | ------ | --------------------------------- |
| status | string | 请求状态（如 `success`）          |
| data   | array  | `TreeNode` 列表，表示小程序菜单树 |

#### 2.2.1 TreeNode 结构（推导）

`TreeNode` 定义在外部依赖 (`com.dhc.leapower.util.tree.TreeNode`)，在此接口中通过 `TreeListUtils.list2Tree` 构造，`TreeNodeAttributeConverter` 的实现表明：

- `parentID(sysMenuDTO)` → `sysMenuDTO.getParentNo()`
- `myID(sysMenuDTO)` → `sysMenuDTO.getMenuNo()`
- `name(sysMenuDTO)` → `sysMenuDTO.getMenuName()`
- `type(sysMenuDTO)` → `TreeNode.SameTypeEnum.ALL_SAMED`
- `data(sysMenuDTO)` → `sysMenuDTO` 本身

因此，TreeNode 的核心字段可视为：

| 字段     | 类型   | 描述                                                |
| -------- | ------ | --------------------------------------------------- |
| id       | string | 节点 ID，对应 `SysMenuDTO.menuNo`                   |
| parentId | string | 父节点 ID，对应 `SysMenuDTO.parentNo`（字段名推测） |
| name     | string | 显示名称，对应 `SysMenuDTO.menuName`                |
| type     | string | 类型标记，本接口固定为 `ALL_SAMED`                  |
| data     | object | 节点数据，即 `SysMenuDTO`                           |
| children | array  | 子节点列表，元素同构                                |

---

### 2.3 行为概述

简化逻辑：

1. 读取 header `terminal-type`，校验为 `LoginType.MIN_PROGRAM`。
2. 从 `currentUserBean` 读取 `accountId` 为 `currAccountId`。
3. 计算 `isOnDesk = !roleMenuService.isSetted(currAccountId, loginType)`，表示是否从未设置过桌面偏好。
4. 查询当前账号 + 登录类型下的所有授权菜单：

   ```java
   sysMenuRepository.findAllByAccountIdAndLoginType(currAccountId, loginType.toString())
       .stream()
       .map(sysMenuConvertor::toDTO)
       .peek(dto -> dto.setIsOnDesk(
           isOnDesk || exist(currAccountId, loginType, dto.getMenuNo())))
   ```

5. 使用 `TreeListUtils.list2Tree` 和 `TreeNodeAttributeConverter` 将 `SysMenuDTO` 列表转为层级树结构（根节点通常为某个分类菜单，如 `CATE_APPLET`）。

---

## 3. SysMenuDTO 字段解析

### 3.1 SysMenuDTO 概览

- **类**：`com.dhc.leapower.business.user.dto.menu.SysMenuDTO`
- **继承**：`BaseDTO`（基础依赖，包含 id、createdDate 等通用字段）
- **用途**：描述系统菜单（功能），既用于普通菜单，也用于小程序菜单、桌面菜单偏好等场景。

```java
public class SysMenuDTO extends BaseDTO {
    private String menuNo;
    private String menuName;
    private String shortName;
    private String menuDescribe;
    private Integer displayOrder;
    private String sysAppUuid;
    private String menuHref;
    private String parentUuid;
    private MenuType menuType;
    private String uuid;
    private String menuIcon;
    private String internationalKey;
    private Boolean isValid;
    private Boolean isStandards;
    private Boolean isModuleHomePage;
    private String parentNo;
    private Long sysAppId;
    private Long orgAppId;
    private List<SysMenuDTO> children = new ArrayList<>();
    private Boolean isOnDesk;
}
```

### 3.2 字段详细说明

| 字段名                                                      | 类型          | 说明                                                                            |
| ----------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------- |
| id                                                          | string/number | 继承自 `BaseDTO` 的主键 ID（有些接口会返回，取决于 Convertor 是否赋值）         |
| menuNo                                                      | string        | 菜单编码（唯一标识业务上的菜单项；在树节点中作为 `id` 使用）                    |
| menuName                                                    | string        | 菜单名称，带 `@I18n` 注解，支持国际化                                           |
| shortName                                                   | string        | 菜单简称                                                                        |
| menuDescribe                                                | string        | 菜单描述                                                                        |
| displayOrder                                                | number        | 显示顺序，用于同层菜单排序                                                      |
| sysAppUuid                                                  | string        | 所属系统应用标识（UUID 字符串）                                                 |
| menuHref                                                    | string        | 菜单路径/路由地址（如前端路由路径或链接）                                       |
| parentUuid                                                  | string        | 上级菜单 UUID（与数据库实体中的关系对应）                                       |
| menuType                                                    | string        | 菜单类型，枚举 `SysMenu.MenuType`（如目录、菜单、按钮等，具体枚举值见实体定义） |
| uuid                                                        | string        | 菜单唯一标识（UUID）                                                            |
| menuIcon                                                    | string        | 图标编码（前端可据此选择图标）                                                  |
| internationalKey                                            | string        | 国际化资源 Key，对应多语言资源表中的键值                                        |
| isValid                                                     | boolean       | 是否启用该菜单                                                                  |
| isStandards                                                 | boolean       | 是否标准菜单（平台预置）                                                        |
| isModuleHomePage                                            | boolean       | 是否设置为模板首页                                                              |
| parentNo                                                    | string        | 父菜单编号（业务上的父菜单 menuNo，用于构建树形结构）                           |
| sysAppId                                                    | string/number | 所属系统应用 ID（Long，经 Long→String 序列化）                                  |
| orgAppId                                                    | string/number | 所属应用实例 ID（Long，经 Long→String 序列化）                                  |
| children                                                    | array         | 子菜单列表，元素为 `SysMenuDTO`，用于直接表示树形结构（特别常见于桌面菜单接口） |
| isOnDesk                                                    | boolean       | 是否为桌面偏好菜单（在 `getDeskMenus` 和小程序授权菜单中使用）                  |
| createdBy / createdDate / lastModifiedBy / lastModifiedDate | -             | `BaseDTO` 审计字段（若序列化返回）                                              |

> `children` 字段：在 `getDeskMenus` 返回中可能只返回一层（根据过滤逻辑），而在小程序菜单中主要通过外层的 `TreeNode.children` 表达树结构，`SysMenuDTO.children` 是否使用取决于 Convertor/调用方。

---

## 4. BaseDTO 通用字段（简要）

`SysMenuDTO` 继承自 `com.dhc.leapower.base.web.dto.BaseDTO`，基类常见字段（以通用实践推断，实际以基础依赖实现为准）：

| 字段             | 类型          | 描述           |
| ---------------- | ------------- | -------------- |
| id               | string/number | 主键 ID        |
| createdBy        | string        | 创建人标识     |
| createdDate      | string/number | 创建时间       |
| lastModifiedBy   | string        | 最后修改人标识 |
| lastModifiedDate | string/number | 最后修改时间   |

这些字段在接口返回中是否出现，取决于各 Convertor 是否在 `loadAuditToDTO` 中赋值以及 JSON 序列化配置。

---

## 5. 小结

- `/getDeskMenus`：返回 **扁平的 `SysMenuDTO` 列表**，用于桌面菜单/小程序默认菜单场景；`isOnDesk` 表示是否为当前账号的桌面偏好菜单。
- `/getAuthorizedMenus4MiniProgram`：返回 **`TreeNode` 包装的树形结构**，每个节点的 `data` 为 `SysMenuDTO`，树形父子关系由 `menuNo/parentNo` 决定。
- 两个接口都依赖 header 中的 `terminal-type` 和 `CurrentUserBean` 鉴权注入，且使用同一个 `SysMenuDTO` 结构作为菜单描述载体。

