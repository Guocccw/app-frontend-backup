# MessageController - getMessage4MiniProgram 接口文档

## 1. 接口概览

| 项目 | 说明 |
|------|------|
| **接口路径** | `/leapower-user/w/message/getMessage4MiniProgram` |
| **请求方法** | GET |
| **接口说明** | 小程序获得最新的未读消息，按消息等级（MsgLevelEnum）分组返回各等级的未读数量和最新一条消息 |
| **Controller** | `com.dhc.leapower.business.user.controller.message.MessageController` |

---

## 2. 入参

### 2.1 请求方式与参数来源

- **无 RequestBody**，为 GET 请求。
- 当前登录用户由网关/鉴权注入，通过 **`@CurrentUser CurrentUserBean`** 获取，用于得到 `accountId`。
- 请求头 **`terminal-type`** 必须为 `MIN_PROGRAM`（小程序），否则会触发断言。

### 2.2 入参说明

| 参数来源 | 参数名 | 类型 | 必填 | 描述 |
|----------|--------|------|------|------|
| Header | terminal-type | string | 是 | 终端类型，需为 `MIN_PROGRAM` |
| 鉴权注入 | currentUserBean | - | 是 | 当前登录用户，内部使用其 accountId |

### 2.3 CurrentUserBean（鉴权注入，非请求体字段）

- **类路径**：`com.dhc.leapower.base.authentication.bean.CurrentUserBean`
- **说明**：由框架根据登录态注入，非前端直接传参。接口内部使用 `currentUserBean.getAccountId()` 得到当前账号 ID。
- **本接口用到的字段**：`accountId`（Long/String，当前账户 ID）。

---

## 3. 出参

### 3.1 出参结构概览

返回类型：**`RestDTO<Map<MsgLevelEnum, JSONObject>>`**

即：通用 RestDTO 包装，**data** 为 Map：
- **key**：消息等级枚举 `MsgLevelEnum`（如 NOTICE、TODO、ALARM 等）。
- **value**：`JSONObject`，包含该等级下的 **unreadCount**（未读数）和 **message**（最新一条消息的 DTO，可能为 null）。

### 3.2 RestDTO 通用包装

- **类路径**：`com.dhc.leapower.base.web.dto.result.RestDTO`
- **说明**：统一响应包装，通常包含 `code`、`message`、`data` 等。
- **本接口 data 类型**：`Map<MsgLevelEnum, JSONObject>`。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| code | number/string | 业务状态码 |
| message | string | 提示信息 |
| data | object | 业务数据，即 `Map<MsgLevelEnum, JSONObject>` |

出参格式：

{
    "status": "success",
    "data": {
        "ALARM": {
            "unreadCount": 2276,
            "message": {
                "id": "1240643022970966023",
                "createdBy": null,
                "createdDate": null,
                "lastModifiedBy": null,
                "lastModifiedDate": 1773721947000,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "receiverId": "629325887908630528",
                "msg": {
                    "id": "1240642976590352385",
                    "createdBy": null,
                    "createdDate": 1773721936000,
                    "lastModifiedBy": null,
                    "lastModifiedDate": 1773721936000,
                    "orgId": "604034056782368769",
                    "tenantId": null,
                    "remark": null,
                    "sequenceTime": null,
                    "bizVariable": null,
                    "sender": {
                        "id": "1",
                        "createdBy": null,
                        "createdDate": null,
                        "lastModifiedBy": null,
                        "lastModifiedDate": null,
                        "orgId": null,
                        "tenantId": null,
                        "remark": null,
                        "sequenceTime": null,
                        "bizVariable": null,
                        "accountName": null,
                        "password": null,
                        "needModifyPwd": true,
                        "pwdUpdatetime": null,
                        "loginFailureCount": null,
                        "invalidTime": null,
                        "unlockTime": null,
                        "isEmail": null,
                        "emailId": null,
                        "isPhone": null,
                        "accountPhone": null,
                        "personUuid": null,
                        "personName": "超级管理员",
                        "accountNo": null,
                        "accountTypeCode": null,
                        "jobName": null,
                        "orgUuid": null,
                        "depUuid": null,
                        "org": {
                            "id": "1",
                            "orgFullname": "南京凯盛",
                            "orgName": "南京凯盛",
                            "orgShortName": "南京凯盛",
                            "orgEnglish": "Dalian Hi-Think Computer Technology,Corp.",
                            "orgLevelCode": "1",
                            "orgNo": "KISEN",
                            "parentOrgNo": "",
                            "parentOrgName": "",
                            "displayOrder": 1,
                            "orgTypeCode": "2",
                            "registerAddr": "485",
                            "orgAddress": "辽宁省大连高新技术产业园区黄浦路977号",
                            "latitude": "N38°51′11.74″",
                            "longitude": "E121°28′43.52″",
                            "isPplOrg": true,
                            "principleName": "刘军",
                            "actualController": "刘军",
                            "operatingArea": "",
                            "employeeCount": 8000,
                            "openedDate": 832780800000,
                            "isDomestic": 1,
                            "regFund": "34,913.415万",
                            "regNo": "210200400006326",
                            "taxNo": "91210200241765653R",
                            "phoneNumber": "0411-8599****",
                            "faxNumber": "0411-8599****",
                            "uuid": "11299e94-d0a5-68b5-702a-b9cfa4f3d8e5",
                            "parentUuid": null,
                            "level": null,
                            "levelCode": "1000",
                            "type": null,
                            "businessLicense": null,
                            "creditCode": null,
                            "clinker": null,
                            "cement": null,
                            "website": null,
                            "remark": null,
                            "parentId": null,
                            "children": [

                            ],
                            "isIntelligent": true,
                            "organizationType": "ROOT",
                            "orgCode": "01",
                            "code": "KISEN",
                            "name": "南京凯盛"
                        },
                        "dept": null,
                        "uuid": "44fde149-dd5c-a184-2666-caa998f41cd3",
                        "personPost": null,
                        "dictKey": null,
                        "dictName": null,
                        "statusCode": null,
                        "defaultLanguage": null,
                        "lastLoginDate": null,
                        "loginName": null,
                        "mainAccountId": null,
                        "userTypes": null,
                        "areas": null,
                        "majors": null,
                        "posts": [
    
                        ],
                        "postDetails": [
    
                        ],
                        "roles": null,
                        "sysApps": null,
                        "orgApps": null,
                        "totalPoints": null,
                        "lastPointsUpdateTime": null,
                        "rank": null,
                        "secretsDegree": "4",
                        "gender": null,
                        "phoneNumber": null,
                        "type": null,
                        "tempPersonType": null,
                        "entryDate": null,
                        "quitDate": null,
                        "bracelet": null,
                        "jobStatusCode": null,
                        "isSynced": false
                    },
                    "msgSource": "PRODUCT_MONITOR",
                    "msgType": "VARIABLE_ALARM",
                    "msgLevel": "ALARM",
                    "receiveDate": 1773721936000,
                    "subject": "[27]煤磨报警：B煤磨出磨气体温度一级报警_开通",
                    "content": "[27]煤磨报警：B煤磨出磨气体温度一级报警_开通",
                    "link": null,
                    "dataId": "1240642976087035904",
                    "params": {
                        "alarmModifyTime": 1773721874247,
                        "id": "1240642976087035904"
                    },
                    "menuNo": "eqtAlarmManage",
                    "attachType": null,
                    "attachContent": null
                },
                "isRead": false,
                "readDate": null,
                "clientType": "WEB_SOCKET"
            }
        },
        "TODO": {
            "unreadCount": 2,
            "message": {
                "id": "1236271241858404354",
                "createdBy": null,
                "createdDate": null,
                "lastModifiedBy": null,
                "lastModifiedDate": 1772679633000,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "receiverId": "629325887908630528",
                "msg": {
                    "id": "1236271234728087553",
                    "createdBy": null,
                    "createdDate": 1772679631000,
                    "lastModifiedBy": null,
                    "lastModifiedDate": 1772679631000,
                    "orgId": "604034056782368769",
                    "tenantId": null,
                    "remark": null,
                    "sequenceTime": null,
                    "bizVariable": null,
                    "sender": {
                        "id": "1",
                        "createdBy": null,
                        "createdDate": null,
                        "lastModifiedBy": null,
                        "lastModifiedDate": null,
                        "orgId": null,
                        "tenantId": null,
                        "remark": null,
                        "sequenceTime": null,
                        "bizVariable": null,
                        "accountName": null,
                        "password": null,
                        "needModifyPwd": true,
                        "pwdUpdatetime": null,
                        "loginFailureCount": null,
                        "invalidTime": null,
                        "unlockTime": null,
                        "isEmail": null,
                        "emailId": null,
                        "isPhone": null,
                        "accountPhone": null,
                        "personUuid": null,
                        "personName": "超级管理员",
                        "accountNo": null,
                        "accountTypeCode": null,
                        "jobName": null,
                        "orgUuid": null,
                        "depUuid": null,
                        "org": {
                            "id": "1",
                            "orgFullname": "南京凯盛",
                            "orgName": "南京凯盛",
                            "orgShortName": "南京凯盛",
                            "orgEnglish": "Dalian Hi-Think Computer Technology,Corp.",
                            "orgLevelCode": "1",
                            "orgNo": "KISEN",
                            "parentOrgNo": "",
                            "parentOrgName": "",
                            "displayOrder": 1,
                            "orgTypeCode": "2",
                            "registerAddr": "485",
                            "orgAddress": "辽宁省大连高新技术产业园区黄浦路977号",
                            "latitude": "N38°51′11.74″",
                            "longitude": "E121°28′43.52″",
                            "isPplOrg": true,
                            "principleName": "刘军",
                            "actualController": "刘军",
                            "operatingArea": "",
                            "employeeCount": 8000,
                            "openedDate": 832780800000,
                            "isDomestic": 1,
                            "regFund": "34,913.415万",
                            "regNo": "210200400006326",
                            "taxNo": "91210200241765653R",
                            "phoneNumber": "0411-8599****",
                            "faxNumber": "0411-8599****",
                            "uuid": "11299e94-d0a5-68b5-702a-b9cfa4f3d8e5",
                            "parentUuid": null,
                            "level": null,
                            "levelCode": "1000",
                            "type": null,
                            "businessLicense": null,
                            "creditCode": null,
                            "clinker": null,
                            "cement": null,
                            "website": null,
                            "remark": null,
                            "parentId": null,
                            "children": [
    
                            ],
                            "isIntelligent": true,
                            "organizationType": "ROOT",
                            "orgCode": "01",
                            "code": "KISEN",
                            "name": "南京凯盛"
                        },
                        "dept": null,
                        "uuid": "44fde149-dd5c-a184-2666-caa998f41cd3",
                        "personPost": null,
                        "dictKey": null,
                        "dictName": null,
                        "statusCode": null,
                        "defaultLanguage": null,
                        "lastLoginDate": null,
                        "loginName": null,
                        "mainAccountId": null,
                        "userTypes": null,
                        "areas": null,
                        "majors": null,
                        "posts": [
    
                        ],
                        "postDetails": [
    
                        ],
                        "roles": null,
                        "sysApps": null,
                        "orgApps": null,
                        "totalPoints": null,
                        "lastPointsUpdateTime": null,
                        "rank": null,
                        "secretsDegree": "4",
                        "gender": null,
                        "phoneNumber": null,
                        "type": null,
                        "tempPersonType": null,
                        "entryDate": null,
                        "quitDate": null,
                        "bracelet": null,
                        "jobStatusCode": null,
                        "isSynced": false
                    },
                    "msgSource": "EQT_MAINTENANCE",
                    "msgType": "MAINTENANCE_REMINDER",
                    "msgLevel": "TODO",
                    "receiveDate": 1772679631000,
                    "subject": "新的保养任务:[5251-PF02]转子秤",
                    "content": "新的保养任务:[5251-PF02]转子秤",
                    "link": null,
                    "dataId": "1236271234518372352",
                    "params": null,
                    "menuNo": "maintTask",
                    "attachType": null,
                    "attachContent": null
                },
                "isRead": false,
                "readDate": null,
                "clientType": "WEB_SOCKET"
            }
        },
        "NOTICE": {
            "unreadCount": 0,
            "message": {
                "id": "1175794332683227143",
                "createdBy": null,
                "createdDate": null,
                "lastModifiedBy": null,
                "lastModifiedDate": 1773721698000,
                "orgId": "604034056782368769",
                "tenantId": null,
                "remark": null,
                "sequenceTime": null,
                "bizVariable": null,
                "receiverId": "629325887908630528",
                "msg": {
                    "id": "1175794322348462081",
                    "createdBy": null,
                    "createdDate": 1758260812000,
                    "lastModifiedBy": null,
                    "lastModifiedDate": 1758260812000,
                    "orgId": "604034056782368769",
                    "tenantId": null,
                    "remark": null,
                    "sequenceTime": null,
                    "bizVariable": null,
                    "sender": {
                        "id": "771406850057850882",
                        "createdBy": null,
                        "createdDate": null,
                        "lastModifiedBy": null,
                        "lastModifiedDate": null,
                        "orgId": null,
                        "tenantId": null,
                        "remark": null,
                        "sequenceTime": null,
                        "bizVariable": null,
                        "accountName": null,
                        "password": null,
                        "needModifyPwd": true,
                        "pwdUpdatetime": null,
                        "loginFailureCount": null,
                        "invalidTime": null,
                        "unlockTime": null,
                        "isEmail": null,
                        "emailId": null,
                        "isPhone": null,
                        "accountPhone": null,
                        "personUuid": null,
                        "personName": "许浩栋",
                        "accountNo": null,
                        "accountTypeCode": null,
                        "jobName": null,
                        "orgUuid": null,
                        "depUuid": null,
                        "org": {
                            "id": "604034056782368769",
                            "orgFullname": "冀东水泥铜川有限公司",
                            "orgName": "冀东水泥铜川有限公司",
                            "orgShortName": "冀东水泥铜川有限公司",
                            "orgEnglish": null,
                            "orgLevelCode": null,
                            "orgNo": "CTC2",
                            "parentOrgNo": null,
                            "parentOrgName": null,
                            "displayOrder": 1,
                            "orgTypeCode": null,
                            "registerAddr": "",
                            "orgAddress": null,
                            "latitude": null,
                            "longitude": null,
                            "isPplOrg": false,
                            "principleName": "",
                            "actualController": "",
                            "operatingArea": null,
                            "employeeCount": null,
                            "openedDate": null,
                            "isDomestic": null,
                            "regFund": null,
                            "regNo": null,
                            "taxNo": null,
                            "phoneNumber": "",
                            "faxNumber": "",
                            "uuid": "0f98d091-eb42-4588-968b-024fecc4ea92",
                            "parentUuid": null,
                            "level": "01",
                            "levelCode": "10001001",
                            "type": "STATEENTERPRISE",
                            "businessLicense": "",
                            "creditCode": "",
                            "clinker": null,
                            "cement": null,
                            "website": "",
                            "remark": "2",
                            "parentId": "1",
                            "children": [
    
                            ],
                            "isIntelligent": true,
                            "organizationType": "COMPANY",
                            "orgCode": "02",
                            "code": "CTC2",
                            "name": "冀东水泥铜川有限公司"
                        },
                        "dept": null,
                        "uuid": "7e3b83fb-304f-4152-9f1b-962fdc827414",
                        "personPost": null,
                        "dictKey": null,
                        "dictName": null,
                        "statusCode": null,
                        "defaultLanguage": null,
                        "lastLoginDate": null,
                        "loginName": null,
                        "mainAccountId": null,
                        "userTypes": null,
                        "areas": null,
                        "majors": null,
                        "posts": [
    
                        ],
                        "postDetails": [
    
                        ],
                        "roles": null,
                        "sysApps": null,
                        "orgApps": null,
                        "totalPoints": null,
                        "lastPointsUpdateTime": null,
                        "rank": null,
                        "secretsDegree": "4",
                        "gender": null,
                        "phoneNumber": null,
                        "type": null,
                        "tempPersonType": null,
                        "entryDate": null,
                        "quitDate": null,
                        "bracelet": null,
                        "jobStatusCode": null,
                        "isSynced": false
                    },
                    "msgSource": "POWER_OFF",
                    "msgType": "TASK_NOTIFICATION",
                    "msgLevel": "NOTICE",
                    "receiveDate": 1758260812000,
                    "subject": "停送电通知",
                    "content": "3221-BC02.M01—带式输送机回路送电申请开始，进行承修项目负责人审批",
                    "link": null,
                    "dataId": null,
                    "params": null,
                    "menuNo": null,
                    "attachType": null,
                    "attachContent": null
                },
                "isRead": true,
                "readDate": 1773721698000,
                "clientType": "WEB_SOCKET"
            }
        }
    }
}

### 3.3 data（Map）中每个 key：MsgLevelEnum

- **类路径**：`com.dhc.leapower.business.datapush.sdk.bean.msg.MsgLevelEnum`
- **说明**：消息等级枚举（来自 datapush SDK），用于对消息按等级分组。
- **常见取值**（以代码引用为准）：如 **NOTICE**（通知）、**TODO**（待办）、**ALARM**（告警）等，具体以 SDK 定义为准。

### 3.4 data（Map）中每个 value：JSONObject 结构

每个等级对应一个 **JSONObject**，包含两个字段：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| unreadCount | number | 该等级下当前用户（WEB_SOCKET 客户端）的未读消息条数 |
| message | object / null | 该等级下最新一条消息，结构为 **MsgReceiverInfoDTO**；若无则为 null |

---

## 4. MsgReceiverInfoDTO（出参 message 字段）

- **类路径**：`com.dhc.leapower.business.user.dto.message.MsgReceiverInfoDTO`
- **继承**：`BaseBizDTO`（基类常见字段见文末）。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | string | 主键 ID（BaseBizDTO，序列化可能为 Long 转 String） |
| receiverId | number | 接收者账号 ID |
| msg | object | 消息体，类型为 **MessageDTO**，见下节 |
| isRead | boolean | 是否已读 |
| readDate | string (date-time) | 已读时间 |
| clientType | string | 客户端类型，枚举 **MsgClientTypeEnum** |
| （BaseBizDTO 其它字段） | - | 如 orgId、tenantId、createdBy、createdDate、lastModifiedBy、lastModifiedDate、remark、sequenceTime、bizVariable 等 |

### 4.1 MsgClientTypeEnum（clientType）

- **类路径**：`com.dhc.leapower.business.user.model.message.MsgClientTypeEnum`

| 枚举值 | 说明 |
|--------|------|
| WEB_SOCKET | WebSocket |
| EMAIL | 电子邮件 |
| WE_CHAT | 微信 |
| Bracelet | 手环 |
| MINI_PROGRAM | 小程序 |

---

## 5. MessageDTO（MsgReceiverInfoDTO.msg）

- **类路径**：`com.dhc.leapower.business.user.dto.message.MessageDTO`
- **继承**：`BaseBizDTO`。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | string | 主键 ID |
| sender | object | 发送方账号，类型为 **AccountDTO**，见下节 |
| msgSource | string | 消息来源，枚举 **MsgSourceEnum**（SDK） |
| msgType | string | 消息类别，枚举 **MsgTypeEnum**（SDK） |
| msgLevel | string | 消息等级，枚举 **MsgLevelEnum**（SDK） |
| receiveDate | string (date-time) | 接收时间 |
| subject | string | 主题（可能为国际化后的文案） |
| content | string | 内容（可能为国际化后的文案） |
| link | string | 链接 |
| dataId | number | 相关数据 ID |
| params | object | 给 Web 端跳转用的参数（JSON） |
| menuNo | string | 菜单编号 |
| attachType | string | 消息附件类型，枚举 **MsgAttachType**（SDK） |
| attachContent | string | 消息附件内容 |
| startTime | string (date-time) | 开始时间 |
| endTime | string (date-time) | 结束时间 |
| contentParams | array | 内容参数列表 |
| （BaseBizDTO 其它字段） | - | 同上 |

---

## 6. AccountDTO（MessageDTO.sender）

- **类路径**：`com.dhc.leapower.business.user.dto.account.AccountDTO`
- **继承**：`BaseBizDTO`。
- **说明**：本接口中由 MessageConvertor 仅填充部分字段（id、uuid、personName、org）。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| id | string/number | 账号 ID |
| uuid | string | 账号唯一标识 |
| personName | string | 用户姓名 |
| org | object | 所属组织，类型为 **OrganizationDTO**，见下节 |
| accountName | string | 登录名 |
| password | string | 密码（一般不出参） |
| needModifyPwd | boolean | 是否需要修改密码 |
| pwdUpdatetime | string (date-time) | 密码更新时间 |
| loginFailureCount | number | 失败登录次数 |
| invalidTime | string (date-time) | 密码有效时间 |
| unlockTime | string (date-time) | 锁定过期时间 |
| isEmail | string | 是否绑定邮箱 |
| emailId | string | 邮箱 |
| isPhone | string | 是否绑定手机号 |
| accountPhone | string | 手机号 |
| personUuid | string | 用户标识 |
| accountNo | string | 账号编码 |
| accountTypeCode | string | 账号类型编码 |
| jobName | string | 职位 |
| orgUuid | string | 隶属机构标识 |
| depUuid | string | 隶属部门标识 |
| dept | object | 隶属部门，**DepartmentDTO** |
| dictKey | string | 字典 key |
| dictName | string | 字典名称 |
| statusCode | string | 状态，**OrgStatusEnum** |
| defaultLanguage | string | 默认语言 |
| lastLoginDate | string (date-time) | 最后登录时间 |
| loginName | string | 主账号登录名 |
| mainAccountId | number | 主账号 ID |
| userTypes | array | 用户类型列表，**UserTypeDTO[]** |
| areas | array | 账号对应区域，**AreaDTO[]** |
| majors | array | 专业，**MajorEnum[]** |
| posts | array | 岗位类型，**TeamPostType[]** |
| postDetails | array | 岗位，**TeamPostDetailType[]** |
| roles | array | 角色，**RoleDTO[]** |
| sysApps | array | 应用管理员，**SysAppDTO[]** |
| orgApps | array | 应用实例，**OrgAppDTO[]** |
| totalPoints | number | 总积分 |
| lastPointsUpdateTime | string (date-time) | 积分最后更新时间 |
| rank | string | 排名 |
| secretsDegree | string | 密级 |
| gender | string | 主账号性别，**GenderTypeEnum** |
| phoneNumber | string | 主账号手机 |
| type | string | 人员类型，**PersonType** |
| tempPersonType | string | 临时人员类型，**TempPersonType** |
| entryDate | string (date-time) | 入职日期 |
| quitDate | string (date-time) | 离职日期 |
| bracelet | string | 手环串号 |
| jobStatusCode | string | 员工状态，**JobStatusEnum** |
| isSynced | boolean | 是否已同步 |

---

## 7. OrganizationDTO（AccountDTO.org）

- **类路径**：`com.dhc.leapower.business.user.dto.organization.OrganizationDTO`
- **继承**：`BaseDTO`（非 BaseBizDTO）。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| orgFullname | string | 机构全称 |
| orgName | string | 机构名称（简称） |
| orgShortName | string | 机构简称 |
| orgEnglish | string | 机构英文 |
| orgLevelCode | string | 机构级别编码 |
| orgNo | string | 机构编码 |
| parentOrgNo | string | 上级机构编码 |
| parentOrgName | string | 上级机构名称 |
| displayOrder | number | 显示顺序 |
| orgTypeCode | string | 机构类型编码 |
| registerAddr | string | 注册地址 |
| orgAddress | string | 详细地址 |
| latitude | string | 纬度 |
| longitude | string | 经度 |
| isPplOrg | boolean | 是否独立法人 |
| principleName | string | 法人代表 |
| actualController | string | 实际控制人 |
| operatingArea | string | 经营面积 |
| employeeCount | number | 员工数量 |
| openedDate | string (date-time) | 开业日期 |
| isDomestic | number | 是否境内 |
| regFund | string | 注册资本 |
| regNo | string | 注册登记号 |
| taxNo | string | 税务登记号 |
| phoneNumber | string | 电话 |
| faxNumber | string | 传真 |
| uuid | string | 唯一标识 |
| parentUuid | string | 上级组织标识 |
| level | string | 层级 |
| levelCode | string | 层级码 |
| type | string | 性质 |
| businessLicense | string | 生产/经营许可证号码 |
| creditCode | string | 统一社会信用代码 |
| clinker | number | 熟料年产能 |
| cement | number | 水泥年产能 |
| website | string | 网站 |
| remark | string | 备注 |
| parentId | string | 父 ID |
| children | array | 子节点，**OrganizationDTO[]** |
| isIntelligent | boolean | 是否智能工程 |
| organizationType | string | 组织类型，**OrganizationType** |
| orgCode | string | 机构代码 |

---

## 8. 关联实体与 Bean（简要）

### 8.1 MsgReceiverInfo（实体）

- **类路径**：`com.dhc.leapower.business.user.model.message.MsgReceiverInfo`
- **继承**：`BaseBizModel`。
- **表名**：`uc_message_receiver_info`。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| receiverId | Long | 接收者 ID |
| msg | Message | 关联消息实体 |
| isRead | Boolean | 是否已读 |
| readDate | Date | 已读时间 |
| clientType | MsgClientTypeEnum | 客户端类型 |
| msgLevel | MsgLevelEnum | 消息等级（接收维度） |
| （BaseBizModel） | - | id、createdBy、createdDate、lastModifiedBy、lastModifiedDate、orgId、tenantId、remark、sequenceTime、bizVariable 等 |

### 8.2 Message（实体）

- **类路径**：`com.dhc.leapower.business.user.model.message.Message`
- **继承**：`BaseBizModel`。
- **表名**：`uc_message`。

| 字段名 | 类型 | 描述 |
|--------|------|------|
| sender | Account | 发送方账号 |
| msgSource | MsgSourceEnum | 消息来源 |
| msgType | MsgTypeEnum | 消息类别 |
| msgLevel | MsgLevelEnum | 消息等级 |
| receiveDate | Date | 接收时间 |
| subjectCode | String | 主题国际化 code |
| contentCode | String | 内容国际化 code |
| subjectParams | List | 主题参数 |
| contentParams | List | 内容参数 |
| dataId | Long | 相关数据 ID |
| params | JSONObject | 扩展参数 |
| menuNo | String | 菜单编号 |
| link | String | 链接 |
| orgId | Long | 组织 ID |
| attachType | MsgAttachType | 附件类型 |
| attachContent | String | 附件内容 |
| msgAlarmLevel | MsgAlarmLevelEnum | 告警等级 |
| major | String | 专业 |
| bizLargeCategory | String | 业务大类 |
| areaList | List | 区域列表 |
| （BaseBizModel） | - | 同上 |

### 8.3 BaseBizDTO / BaseBizModel 常见字段

- **BaseBizDTO**：`com.dhc.leapower.base.web.dto.BaseBizDTO`
- **BaseBizModel**：`com.dhc.leapower.base.model.jpa.model.BaseBizModel`

常见字段（具体以 base 包为准）：**id**、**createdBy**、**createdDate**、**lastModifiedBy**、**lastModifiedDate**、**orgId**、**tenantId**、**remark**、**sequenceTime**、**bizVariable** 等。

---

## 9. 出参示例（结构说明）

```json
{
  "code": 0,
  "message": "success",
  "data": {
    "NOTICE": {
      "unreadCount": 2,
      "message": {
        "id": "xxx",
        "receiverId": 123,
        "msg": {
          "id": "xxx",
          "sender": { "id": "xxx", "uuid": "xxx", "personName": "张三", "org": { "orgName": "xx公司", "uuid": "xxx" } },
          "msgSource": "XXX",
          "msgType": "XXX",
          "msgLevel": "NOTICE",
          "receiveDate": "2024-01-01T00:00:00",
          "subject": "主题",
          "content": "内容",
          "link": "",
          "dataId": null,
          "params": {},
          "menuNo": ""
        },
        "isRead": false,
        "readDate": null,
        "clientType": "WEB_SOCKET"
      }
    },
    "TODO": {
      "unreadCount": 0,
      "message": null
    },
    "ALARM": {
      "unreadCount": 1,
      "message": { "..." }
    }
  }
}
```

**说明**：`data` 的 key 为 **MsgLevelEnum** 的枚举名（如 NOTICE、TODO、ALARM）；每个 key 对应一个对象，包含 **unreadCount** 和 **message**（最新一条 **MsgReceiverInfoDTO** 或 null）。

---

## 10. 备注

- **MsgSourceEnum**、**MsgTypeEnum**、**MsgLevelEnum**、**MsgAttachType**、**MsgAlarmLevelEnum** 定义在依赖 **com.dhc.leapower.business.datapush.sdk** 中，具体枚举值以 SDK 为准。
- 本接口仅统计并返回 **clientType = WEB_SOCKET** 的接收记录。
- 接口内部使用 `accountId = currentUserBean.getAccountId()`，需在已登录且终端类型为小程序时调用。
