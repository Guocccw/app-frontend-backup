# API 说明：课程收藏与取消收藏（TrainCourseFavor）

本文档描述 `TrainCourseFavorController` 中与「收藏课程」「取消收藏」相关的两个接口。完整 URL 一般为：`{网关或上下文}/leapower-learning` + 下文路径。

---

## 接口一：收藏课程（新建收藏）

| 项 | 说明 |
|----|------|
| **URL** | `POST /leapower-learning/w/trainCourseFavors/create` |
| **HTTP 方法** | `POST` |
| **Content-Type** | `application/json` |
| **Controller** | `com.dhc.leapower.business.learning.controller.train.TrainCourseFavorController#create` |
| **入参类型** | `TrainCourseFavorDTO`（`@Valid`） |
| **返回类型** | `RestDTO<TrainCourseFavorDTO>` |

### 接口含义

在 `train_course_favor` 中新增一条收藏记录，关联**课程**与**学员账号**。保存后返回持久化后的 DTO（含新生成的 `id` 与审计字段）。

### 入参示例（保留格式）

```json
{
    "courseId": "1179422475553886209",
    "accountId": "1184874223496089601",
    "orgId": "604034056782368769"
}
```

### 入参字段说明：`TrainCourseFavorDTO`

**继承：** `TrainCourseFavorDTO` → `BaseBizDTO`（`leapower-base`，含 `id`、`orgId` 等全局字段，具体以依赖包为准）。

| JSON / 字段 | Java 类型 | 说明 |
|-------------|-----------|------|
| `courseId` | `Long`（请求/响应 JSON 中常以**字符串**形式出现，见类上 `String2LongJsonDeserializer` / `Long2StringJsonSerializer`） | 被收藏的课程主键 `train_course_info.id`。 |
| `accountId` | `Long`（同上，JSON 可为字符串） | 学员账号主键。 |
| `orgId` | 来自 `BaseBizDTO` | **注意：** `TrainCourseFavorConvertor#setProperties` 中 **`model.setOrgId` 仅使用当前登录用户的组织** `SecurityBusinessUtil.getCurrentUserBean().getCurrentOrgId()`，**不会**把请求体里的 `orgId` 写入实体。请求中的 `orgId` 若与当前会话组织不一致，仍以**服务端会话组织**为准。 |
| `tenantId` | `Long` | 可选；转换器未在 `setProperties` 中从 DTO 赋值，是否由基类或其它逻辑处理以运行时为准。 |
| `remark` | `String` | 可选，最长 512。 |

新建时通常不传 `id`（由库生成）；若传入则由 `BaseConvertor` / `isNew()` 判定走更新或新建分支。

### 出参示例（保留格式）

```json
{
    "status": "success",
    "data": {
        "id": "1252910408738557952",
        "createdBy": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
        "createdDate": 1776646719393,
        "lastModifiedBy": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
        "lastModifiedDate": 1776646719393,
        "orgId": "604034056782368769",
        "tenantId": null,
        "remark": null,
        "sequenceTime": null,
        "bizVariable": null,
        "courseId": "1179422475553886209",
        "accountId": "1184874223496089601"
    }
}
```

### 出参包装：`RestDTO<TrainCourseFavorDTO>`

| 字段 | 说明 |
|------|------|
| `status` | 调用结果，成功多为 `success`。 |
| `data` | 新建后的 `TrainCourseFavorDTO`，字段含义与入参一致，并补充基类审计字段。 |

### `data` 各字段说明（`TrainCourseFavorDTO` + 基类）

| 字段 | 说明 |
|------|------|
| `id` | 收藏记录主键（新建后生成）。 |
| `createdBy` / `createdDate` / `lastModifiedBy` / `lastModifiedDate` | 审计信息；时间多为毫秒时间戳。 |
| `orgId` | **实际落库的组织 id**（来自当前登录用户上下文，见上文）。 |
| `tenantId` / `remark` / `sequenceTime` / `bizVariable` | 与 `BaseBizDTO` 一致。 |
| `courseId` / `accountId` | 与入参语义相同。 |

---

## 接口二：取消收藏

| 项 | 说明 |
|----|------|
| **URL** | `GET /leapower-learning/w/trainCourseFavors/deFavor` |
| **HTTP 方法** | `GET` |
| **Controller** | `com.dhc.leapower.business.learning.controller.train.TrainCourseFavorController#deFavor` |
| **查询参数** | `courseId`（`Long`）、`accountId`（`Long`）——方法签名未加 `@RequestParam`，Spring MVC 会按**同名查询参数**绑定。 |
| **返回类型** | `RestDTO<Void>` |

### 接口含义

根据 `accountId` 与 `courseId` 查找**未逻辑删除**（`is_delete = 0`）的收藏记录；若存在则调用 `delete(id)` 删除该记录；若不存在则**不报错**，直接返回成功。

### 请求示例

```http
GET /leapower-learning/w/trainCourseFavors/deFavor?courseId=1179422475553886209&accountId=1184874223496089601
```

（`courseId`、`accountId` 需与收藏时一致；大整数建议以字符串形式传参以避免浏览器/网关精度问题，具体以网关与 Spring 绑定行为为准。）

### 出参说明

控制器固定返回 `RestDTO.success()`，无业务载荷。典型 JSON 形态与项目内其它 `RestDTO<Void>` 一致，例如：

```json
{
    "status": "success",
    "data": null
}
```

`data` 是否为 `null` 或字段是否省略以 **`RestDTO` 在 `leapower-base` 中的实现**为准。

### 服务实现要点（`TrainCourseFavorServiceImpl#deFavor`）

1. `trainCourseFavorRepository.findAllByAccountIdAndCourseIdAndIsDeleteIsFalse(accountId, courseId)`  
2. `Optional` 有值则 `delete(trainCourseFavor.getId())`；无值则什么也不做。

---

## 实体与转换器

### `TrainCourseFavor`（`model/train/TrainCourseFavor.java`）

- **继承：** `BaseBizModel`（通常含 `id`、`orgId`、`isDelete` 等，定义在 `leapower-base`）。
- **表名：** `train_course_favor`
- **字段：**

| 字段 | Java 类型 | 说明 |
|------|-----------|------|
| `courseId` | `Long` | 课程 id。 |
| `accountId` | `Long` | 学员账号 id。 |

### `TrainCourseFavorConvertor`（`convertor/train/TrainCourseFavorConvertor.java`）

- `toDTO`：拷贝 `id`、`orgId`、`tenantId`、`remark`、`courseId`、`accountId` 及审计字段。
- `setProperties`（新建/更新共用）：**`orgId` 强制为当前登录用户组织**；写入 `remark`、`courseId`、`accountId`。

---

## 源码索引

| 说明 | 路径 |
|------|------|
| Controller | `src/main/java/.../controller/train/TrainCourseFavorController.java` |
| DTO | `src/main/java/.../dto/train/TrainCourseFavorDTO.java` |
| Convertor | `src/main/java/.../convertor/train/TrainCourseFavorConvertor.java` |
| Service | `src/main/java/.../service/train/impl/TrainCourseFavorServiceImpl.java` |
| 实体 | `src/main/java/.../model/train/TrainCourseFavor.java` |

---

## 依赖说明

- `RestDTO`、`BaseBizDTO`、`BaseBizModel` 定义在 **leapower-base** 依赖中，字段以实际版本为准。
