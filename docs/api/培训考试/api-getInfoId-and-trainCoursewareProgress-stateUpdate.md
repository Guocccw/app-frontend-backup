# API 说明：线上课程详情（开始学习入口）与课件进度状态更新

本文档描述 `leapower-business-learning` 模块中下列两个接口。完整 URL 一般为：`{网关或上下文}/leapower-learning` + 下文路径。

---

## 接口一：根据 id 取得详细信息（线上课程开始学习入口）

| 项 | 说明 |
|----|------|
| **URL** | `GET /leapower-learning/w/trainCourseInfos/{id}/getInfoId` |
| **HTTP 方法** | `GET` |
| **Controller** | `com.dhc.leapower.business.learning.controller.train.TrainCourseInfoController#getInfoId` |
| **路径参数 `id`** | **课程主键** `train_course_info.id`（与培训门户 `getTaskId` 传入 `trainee_rel_id` 不同；线上课此处为课程 id）。 |
| **返回类型** | `RestDTO<TrainCourseInfoDTO>` |

### 接口含义与后端行为（摘要）

1. 调用 `TrainCourseInfoService#updateCourse(id, 1)`：按当前登录用户组织/账号加载或创建 **线上课** `TrainCourseTraineeRel`，必要时初始化各课件的 `TrainCoursewareProgress`，将学员状态从 `unlearned` 置为 `learning` 等（未结课时）。  
2. 将课程实体转为 `TrainCourseInfoDTO` 后，在 Controller 中把 `trainCourseInfo.getCurrentProgress()` 与章节下课件关联行匹配，写入每条 `TrainCourseCoursewareRelDTO.trainCoursewareProgress`。  
3. `isOperate` 由服务根据是否允许预览计算后挂在课程实体上，再参与 DTO 转换。

### 出参示例（保留格式）

```json
{
    "status": "success",
    "data": {
        "id": "1179422475553886209",
        "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
        "createdDate": 1759125831000,
        "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
        "lastModifiedDate": 1759125831000,
        "orgId": "604034056782368769",
        "tenantId": null,
        "remark": null,
        "sequenceTime": null,
        "bizVariable": null,
        "courseClass": {
            "id": "1179422212277424128",
            "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
            "createdDate": 1759125768000,
            "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
            "lastModifiedDate": 1759125768000,
            "orgId": "604034056782368769",
            "tenantId": null,
            "remark": "",
            "sequenceTime": null,
            "bizVariable": null,
            "parent": null,
            "parentId": null,
            "className": "IMOM",
            "classSort": null
        },
        "courseName": "v4.1.7系统基础需求清单",
        "visibleType": "openClass",
        "contentType": "none",
        "ifUpload": false,
        "attachmentPackage": null,
        "coursePoints": 0,
        "courseStatus": "putOn",
        "chapterList": [
            {
                "id": "1179422475637772288",
                "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                "createdDate": 1759125831000,
                "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                "lastModifiedDate": 1759125831000,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "chapterName": "",
                "courseId": "1179422475553886209",
                "trainCourseCoursewareRels": [
                    {
                        "id": "1179422475717464065",
                        "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                        "createdDate": 1759125831000,
                        "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                        "lastModifiedDate": 1759125831000,
                        "orgId": "604034056782368769",
                        "tenantId": null,
                        "remark": null,
                        "sequenceTime": null,
                        "bizVariable": null,
                        "courseId": "1179422475637772288",
                        "courseware": {
                            "id": "1179422475788767232",
                            "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                            "createdDate": 1759125831000,
                            "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                            "lastModifiedDate": 1759125831000,
                            "orgId": "604034056782368769",
                            "tenantId": null,
                            "remark": null,
                            "sequenceTime": null,
                            "bizVariable": null,
                            "coursewareName": "v4.1.7系统基础需求清单.pptx",
                            "attachmentPackage": {
                                "id": "1179422475998482433",
                                "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                "createdDate": 1759125831000,
                                "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                "lastModifiedDate": 1759125831000,
                                "orgId": null,
                                "tenantId": null,
                                "remark": null,
                                "sequenceTime": null,
                                "bizVariable": null,
                                "name": null,
                                "attachments": [
                                    {
                                        "id": "1179422476065591296",
                                        "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                        "createdDate": 1759125831000,
                                        "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                        "lastModifiedDate": 1759125831000,
                                        "orgId": "604034056782368769",
                                        "tenantId": null,
                                        "remark": null,
                                        "sequenceTime": null,
                                        "bizVariable": null,
                                        "name": "v4.1.7系统基础需求清单.pptx",
                                        "commonAttachmentPackage": {
                                            "id": "1179422475998482433",
                                            "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                            "createdDate": null,
                                            "lastModifiedBy": null,
                                            "lastModifiedDate": null,
                                            "orgId": null,
                                            "tenantId": null,
                                            "remark": null,
                                            "sequenceTime": null,
                                            "bizVariable": null,
                                            "name": null
                                        },
                                        "path": null,
                                        "type": null,
                                        "no": "29cdc78b-60a2-4694-911b-47015b7f6359",
                                        "duration": null
                                    }
                                ]
                            },
                            "courseClass": {
                                "id": "1179422212277424128",
                                "createdBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                "createdDate": 1759125768000,
                                "lastModifiedBy": "4cd64659-4d23-4a26-a98b-d5977808f41d",
                                "lastModifiedDate": 1759125768000,
                                "orgId": "604034056782368769",
                                "tenantId": null,
                                "remark": "",
                                "sequenceTime": null,
                                "bizVariable": null,
                                "parent": null,
                                "parentId": null,
                                "className": "IMOM",
                                "classSort": null
                            },
                            "trainTime": null,
                            "isUpload": false,
                            "ossNo": "29cdc78b-60a2-4694-911b-47015b7f6359"
                        },
                        "trainCoursewareProgress": {
                            "id": "1252907016603586560",
                            "createdBy": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
                            "createdDate": 1776645911000,
                            "lastModifiedBy": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
                            "lastModifiedDate": 1776645911000,
                            "orgId": "604034056782368769",
                            "tenantId": null,
                            "remark": null,
                            "sequenceTime": null,
                            "bizVariable": null,
                            "accountId": null,
                            "courseCoursewareRelId": "1179422475717464065",
                            "learnedTime": 0,
                            "progressStatus": "learning",
                            "playbackDuration": null,
                            "finish": false,
                            "trainCourseInfoId": "1179422475553886209",
                            "courseTaskId": null
                        }
                    }
                ]
            }
        ],
        "publisher": {
            "id": "1130057651460263936",
            "name": null,
            "code": null,
            "orgId": "604034056782368769",
            "tenantId": null,
            "uuid": "4cd64659-4d23-4a26-a98b-d5977808f41d",
            "accountName": "zhouxf_1747356339553",
            "personName": "zhouxf",
            "orgUuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
            "department": null,
            "posts": []
        },
        "examTask": null,
        "isOperate": true
    }
}
```

### 出参包装：`RestDTO<T>`（`com.dhc.leapower.base.web.dto.result.RestDTO`）

| 字段 | 说明 |
|------|------|
| `status` | 调用结果状态描述，成功时多为 `success`。 |
| `data` | 载荷，本接口为 `TrainCourseInfoDTO` 对象。 |

---

### `data`：`TrainCourseInfoDTO` 继承与字段

**继承：** `TrainCourseInfoDTO` → `BaseBizDTO`（及依赖包中可能的审计基类字段，以 `leapower-base` 为准）。

| 字段 | Java 类型 | 说明 |
|------|-----------|------|
| （基类）`id` | 通常为 `Long`，JSON 常序列化为 `String` 防精度丢失 | 课程 id。 |
| （基类）`createdBy` / `createdDate` / `lastModifiedBy` / `lastModifiedDate` | 审计 | 创建/修改人及时刻（时间多为毫秒时间戳）。 |
| （基类）`orgId` / `tenantId` / `remark` / `sequenceTime` / `bizVariable` | 组织、租户、备注及扩展 | 与 `BaseBizDTO` 定义一致。 |
| `courseClass` | `TrainCourseClassDTO` | 课程分类，见下节。 |
| `courseName` | `String` | 课程名称。 |
| `visibleType` | `String` | 可见性；常量示例：`openClass`（公开课）。 |
| `contentType` | `String` | 内容形态；示例：`none`（无章节/单结构等，以业务字典为准）。 |
| `ifUpload` | `Boolean` | 是否已上传课件库。 |
| `attachmentPackage` | `CommonAttachmentPackageDTO` | 课程级附件包；本示例为 `null`。 |
| `coursePoints` | `Integer` | 课程积分。 |
| `courseStatus` | `String` | 上下架等；示例：`putOn`。 |
| `chapterList` | `List<TrainCourseChapterDTO>` | 章节及下属课件、进度，见下节。 |
| `publisher` | `BaseAccountDTO`（IMOM SDK） | 发布人账户，见下节。 |
| `examTask` | `TrainMyExamInfoBean` | 考试任务摘要；线上课详情无任务时为 `null`。 |
| `isOperate` | `Boolean` | 是否允许预览类操作（服务 `isOperate` 计算）。 |

---

### `TrainCourseClassDTO`（`dto/train/TrainCourseClassDTO.java`）

**继承：** `BaseBizDTO`。

| 字段 | 类型 | 说明 |
|------|------|------|
| `tenantId` | `Long` | 租户。 |
| `remark` | `String` | 备注。 |
| `parent` | `TrainCourseClassIto` | 上级简要信息；根分类为 `null`。 |
| `parentId` | `Long`（JSON 可能为字符串） | 上级 id。 |
| `className` | `String` | 分类名称。 |
| `classSort` | `Integer` | 排序。 |

#### `TrainCourseClassIto`（`dto/train/ito/TrainCourseClassIto.java`）

- **无继承**（`implements Serializable`）。
- **字段：** `id`（`String`）、`className`（`String`）。

---

### `TrainCourseChapterDTO`（`dto/train/TrainCourseChapterDTO.java`）

**继承：** `BaseBizDTO`。

| 字段 | 类型 | 说明 |
|------|------|------|
| `chapterName` | `String` | 章节名称。 |
| `courseId` | `Long`（JSON 常转为字符串） | 所属课程 id。 |
| `trainCourseCoursewareRels` | `List<TrainCourseCoursewareRelDTO>` | 章节下课件与课程关联及进度。 |

---

### `TrainCourseCoursewareRelDTO`（`dto/train/TrainCourseCoursewareRelDTO.java`）

**继承：** `BaseBizDTO`。

| 字段 | 类型 | 说明 |
|------|------|------|
| `courseId` | `Long`（JSON 字符串） | 实体字段名 `courseId`，数据库列 **`chapter_id`**，语义为**章节 id**（非课程主键）。 |
| `courseware` | `TrainCoursewareLibraryDTO` | 课件库记录及附件。 |
| `trainCoursewareProgress` | `TrainCoursewareProgressDTO` | 当前登录用户对应该课件关联的学习进度；由 Controller 按 `currentProgress` 合并，非 `TrainCourseCoursewareRelConvertor` 默认填充。 |

---

### `TrainCoursewareLibraryDTO`（`dto/train/TrainCoursewareLibraryDTO.java`）

**继承：** `BaseBizDTO`。

| 字段 | 类型 | 说明 |
|------|------|------|
| `tenantId` / `remark` | `Long` / `String` | 租户、备注。 |
| `coursewareName` | `String` | 课件显示名/文件名。 |
| `attachmentPackage` | `CommonAttachmentPackageDTO` | 附件包及文件列表，见下节。 |
| `courseClass` | `TrainCourseClassDTO` | 课件所属分类，可与课程分类一致。 |
| `trainTime` | `Integer` | 预计学习时长。 |
| `isUpload` | `Boolean` | 是否上传。 |
| `ossNo` | `String` | 对象存储/附件业务编号（与附件项 `no` 等可能对应）。 |

---

### IMOM：`CommonAttachmentPackageDTO` 与附件列表项（依据响应示例归纳）

类型来自 `com.kisen.imom.business.sdk.dto.attachment`（`imom-sdk-attachments`）。本仓库无 Java 源码，下列字段以**你提供的 JSON** 为准，并与 `CommonAttachmentPackageConvertor` / `TrainCoursewareLibraryConvertor` 用法一致。

#### `CommonAttachmentPackageDTO`（附件包）

| 字段 | 说明 |
|------|------|
| 基类审计及 `orgId`、`tenantId`、`remark`、`sequenceTime`、`bizVariable` | 与 `BaseBizDTO` 系一致。 |
| `name` | 包名称，可为 `null`。 |
| `attachments` | 包内文件列表，元素类型为 SDK 中单附件 DTO（下表按 JSON 字段描述）。 |

#### `attachments[]` 单条附件对象（示例字段名）

| 字段 | 说明 |
|------|------|
| 基类字段 | 同 `id`、`createdBy`、`createdDate` 等。 |
| `name` | 文件显示名。 |
| `commonAttachmentPackage` | 指向所属附件包的嵌套对象（常含包 `id` 等，形成与包的关联）。 |
| `path` | 存储路径，可为 `null`。 |
| `type` | 文件类型，可为 `null`。 |
| `no` | 附件/对象唯一业务编号（UUID 形式示例）。 |
| `duration` | 音视频时长等，可为 `null`。 |

具体类名（如 `CommonAttachmentDTO`）与全部可选字段以 IMOM SDK 版本为准。

---

### IMOM：`BaseAccountDTO`（发布人 `publisher`）

包名：`com.kisen.imom.business.sdk.dto.base`。以下按示例 JSON 列出字段：

| 字段 | 说明 |
|------|------|
| `id` | 账户主键（Long 序列化字符串）。 |
| `name` / `code` | 名称、编码，可为 `null`。 |
| `orgId` / `tenantId` | 组织、租户。 |
| `uuid` | 人员/账户 UUID。 |
| `accountName` | 登录名。 |
| `personName` | 姓名。 |
| `orgUuid` | 组织 UUID。 |
| `department` | 部门信息，可为 `null`。 |
| `posts` | 岗位列表，示例为空数组。 |

---

### `TrainCoursewareProgressDTO`（`dto/train/TrainCoursewareProgressDTO.java`）

**继承：** `BaseBizDTO`。

| 字段 | 类型 | 说明 |
|------|------|------|
| `tenantId` / `remark` | `Long` / `String` | 租户、备注。 |
| `accountId` | `String` | DTO 保留字段；实体侧账号字段未映射到 DTO 时响应中常为 `null`。 |
| `courseCoursewareRelId` | `String` | 对应 `train_course_courseware_rel.id`。 |
| `learnedTime` | `Integer` | 已学习毫秒数（库字段含义）。 |
| `progressStatus` | `String` | `unlearned` / `learning` / `completed`（与 `Constants` 中 `LEARNING_STATUS_*` 一致）。 |
| `playbackDuration` | `Integer` | 视频播放位置等，可由定时上报接口维护。 |
| `finish` | `Boolean` | 当前课件是否学完。 |
| `trainCourseInfoId` | `String` | 对应实体 `courseInfoId`，课程中心 id。 |
| `courseTaskId` | `String` | 培训任务 id；线上课无任务时常为 `null`。 |

---

### `TrainMyExamInfoBean`（字段说明，本接口 `examTask` 为 null 时略）

本接口示例 `examTask` 为 `null`。类型定义见 `dto/train/TrainMyExamInfoBean.java`（无继承），含 `examName`、`examStatus`、`taskId`、`examAccountId`、`paperDuration`、`startTime`、`endTime`、`examEndTime`、`myScore`、`examCount`、`myExamCount`、`attachmentPackage`、`continueFlag` 等，供带考试任务的课程详情使用。

---

### 实体对照（Bean，非 JSON 根类型）

| 实体 | 路径 | 继承 | 与本接口关系 |
|------|------|------|----------------|
| `TrainCourseInfo` | `model/train/TrainCourseInfo.java` | `BaseBizModel` | 主实体；含 `courseClass`、`chapterList`、`publisher`、`attachments` 等。 |
| `TrainCourseChapter` | `model/train/TrainCourseChapter.java` | `BaseBizModel` | 章节与 `TrainCourseCoursewareRel` 一对多。 |
| `TrainCourseCoursewareRel` | `model/train/TrainCourseCoursewareRel.java` | `BaseBizModel` | 章节与课件库关联。 |
| `TrainCoursewareLibrary` | `model/train/TrainCoursewareLibrary.java` | `BaseBizModel` | 课件库；挂附件包实体。 |
| `TrainCoursewareProgress` | `model/train/TrainCoursewareProgress.java` | `BaseBizModel` | 进度；关联 `TrainCourseTraineeRel`，字段含 `courseCoursewareRelId`、`learnedTime`、`progressStatus`、`playbackDuration`、`finish`（`@Transient`）、`courseInfoId`、`courseTaskId`。 |
| `TrainCourseTraineeRel` | `model/train/TrainCourseTraineeRel.java` | `BaseBizModel` | 学员与课程/任务关系；挂 `List<TrainCoursewareProgress>`。 |

---

## 接口二：课件学习进度状态更新

| 项 | 说明 |
|----|------|
| **URL** | `PUT /leapower-learning/w/trainCoursewareProgresss/{id}/stateUpdate` |
| **Controller** | `com.dhc.leapower.business.learning.controller.train.TrainCoursewareProgressController#stateUpdate` |
| **路径参数 `id`** | **学习进度主键** `train_courseware_progress.id`（注释说明：传 `progressId`）。Controller 会执行 `trainCoursewareProgressDTO.setId(id)`，与请求体中的主键应一致。 |
| **请求体** | `TrainCoursewareProgressDTO`（`@Valid`） |
| **认证** | `@CurrentUser CurrentUserBean`：需登录；`orgId` 由服务端 `currentUserBean.getCurrentOrgId()` 写入 DTO，**覆盖**客户端传入的组织（若有）。 |
| **返回类型** | `RestDTO<TrainCoursewareProgressDTO>` |

### 入参示例（保留格式）

```json
{
    "accountId": "1184874223496089601",
    "courseCoursewareRelId": "1179422475717464065",
    "learnedTime": 1000,
    "progressStatus": "learning",
    "trainCourseInfoId": "1179422475553886209",
    "processId": "1252907016603586560",
    "finish": false
}
```

### 入参字段说明

| JSON 字段 | 对应 DTO 字段 | 说明 |
|-----------|---------------|------|
| `accountId` | `accountId`（`String`） | DTO 中存在；`TrainCoursewareProgressConvertor#setProperties` **未**将 `accountId` 写入实体（实体侧账号字段亦注释），对持久化基本无影响。 |
| `courseCoursewareRelId` | `courseCoursewareRelId` | 课件关联表 id，转为实体 `Long`。 |
| `learnedTime` | `learnedTime` | **注意：** 转换器中 **注释掉了** `model.setLearnedTime(dto.getLearnedTime())`，说明为「仅在 timingUpdate 等场景更新」。因此 **`stateUpdate` 不会用该字段更新库中的已学时长**，与示例出参中 `learnedTime` 仍为 `0` 一致。 |
| `progressStatus` | `progressStatus` | 必填（`@NotBlank`）；会写入实体。 |
| `trainCourseInfoId` | `trainCourseInfoId` | 映射实体 `courseInfoId`。 |
| `processId` | **无** | **不属于** `TrainCoursewareProgressDTO`。在默认 Jackson 配置下通常 **忽略未知属性**；进度主键应使用 **路径上的 `{id}`**，与 `processId` 语义重复时以路径为准。 |
| `finish` | `finish` | 是否学完当前课件；影响 `TrainCoursewareProgressServiceImpl#stateUpdate` 中对学员/任务状态的批量更新（公开课与非公开课分支不同）。 |
| （路径）`{id}` | `id` | Controller 设置到 DTO；`toModel` 走更新分支，按 id 加载库中记录并合并属性；**关联的 `trainCourseTraineeRel` 等仍来自已存在实体**。 |

未在示例中出现的 DTO 字段：`tenantId`、`remark`、`playbackDuration`、`courseTaskId` 等可按需传入；转换器会按非空处理 `courseTaskId`。

### 出参示例（保留格式）

```json
{
    "status": "success",
    "data": {
        "id": "1252907016603586560",
        "createdBy": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
        "createdDate": 1776645911000,
        "lastModifiedBy": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
        "lastModifiedDate": 1776645911000,
        "orgId": "604034056782368769",
        "tenantId": null,
        "remark": null,
        "sequenceTime": null,
        "bizVariable": null,
        "accountId": null,
        "courseCoursewareRelId": "1179422475717464065",
        "learnedTime": 0,
        "progressStatus": "learning",
        "playbackDuration": null,
        "finish": false,
        "trainCourseInfoId": "1179422475553886209",
        "courseTaskId": null
    }
}
```

### 出参 `data` 字段说明

与 **`TrainCoursewareProgressDTO`** 一致（见上一节表格）。`accountId` 为 `null` 的原因：`toDTO` 中对应赋值被注释，实体当前也无有效 `accountId` 映射。

### `stateUpdate` 服务侧逻辑要点（`TrainCoursewareProgressServiceImpl#stateUpdate`）

- 若学员关系未处于 `completed`，则根据课程 `visibleType` 是否 `openClass` 分支：公开课会同步多条进行中的 `TrainCourseTraineeRel` 的进度与学员状态（`learning` / `completed`），并可能更新培训任务关联状态及完成时间；非公开课仅更新当前 `trainCourseTraineeRel`。  
- 最终 `save(model)` 持久化进度；返回对象为保存后的实体再经 `TrainCoursewareProgressConvertor#toDTO` 输出。

---

## 学习状态常量（`com.dhc.leapower.business.learning.constants.Constants`）

| 常量 | 值 |
|------|-----|
| `LEARNING_STATUS_UNLEARNED` | `unlearned` |
| `LEARNING_STATUS_LEARNING` | `learning` |
| `LEARNING_STATUS_COMPLETED` | `completed` |

---

## 源码索引

| 接口 | 主要源码位置 |
|------|----------------|
| getInfoId | `controller/train/TrainCourseInfoController.java`；`service/train/impl/TrainCourseInfoServiceImpl.java`（`updateCourse`）；`convertor/train/TrainCourseInfoConvertor.java` |
| stateUpdate | `controller/train/TrainCoursewareProgressController.java`；`service/train/impl/TrainCoursewareProgressServiceImpl.java`；`convertor/train/TrainCoursewareProgressConvertor.java` |
| 进度 DTO | `dto/train/TrainCoursewareProgressDTO.java` |
| 进度实体 | `model/train/TrainCoursewareProgress.java` |

---

## 依赖说明

- `RestDTO`、`BaseBizDTO` 等定义在 **leapower-base** 依赖中。  
- `CommonAttachmentPackageDTO`、附件列表项类型、`BaseAccountDTO` 定义在 **IMOM SDK**（`imom-sdk-attachments`、`imom-sdk-basesync` 等）中，字段以实际 SDK 版本为准；本文附件嵌套结构依据你提供的响应样例归纳。
