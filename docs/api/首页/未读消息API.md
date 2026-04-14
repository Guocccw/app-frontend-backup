# 基础服务 (base) - /leapower-user API 文档

## 1.11 消息管理

### 消息列表（任务、报警、通知）

- **接口路径**: `/leapower-user/w/message`

- **请求方法**: POST

- **入参**:
  
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | condition | object | 查询条件 |
  | page | object | 分页信息 |
  | page.page | number | 页码 |
  | page.size | number | 每页大小 |
  
- 入参格式：

- {
    **"page"**: {
      **"orders"**: [
        {
          **"property"**: **"msg.receiveDate"**,
          **"direction"**: **"DESC"**
        }
      ],
      **"page"**: **0**,
      **"size"**: **10**
    },
    **"condition"**: {
      **"property"**: **null**,
      **"value"**: **null**,
      **"type"**: **null**,
      **"operator"**: **null**,
      **"connect"**: **"AND"**,
      **"children"**: [
        {
          **"property"**: **"orgId"**,
          **"value"**: [
            **"604034056782368769"**
          ],
          **"operator"**: **"EQ"**,
          **"connect"**: **"SINGLE"**,
          **"children"**: **null**
        },
        {
          **"property"**: **"idDelete"**,
          **"value"**: [
            **0**
          ],
          **"operator"**: **"EQ"**,
          **"connect"**: **"SINGLE"**,
          **"children"**: **null**
        },
        {
          **"property"**: **"receiverId"**,
          **"value"**: [
            **"1184874223496089601"**
          ],
          **"operator"**: **"EQ"**,
          **"connect"**: **"SINGLE"**,
          **"children"**: **null**
        },
        {
          **"property"**: **"clientType"**,
          **"value"**: [
            **"WEB_SOCKET"**
          ],
          **"operator"**: **"EQ"**,
          **"connect"**: **"SINGLE"**,
          **"children"**: **null**
        },
        {
          **"property"**: **"msgLevel"**,
          **"value"**: [
            **"TODO"**
          ],
          **"operator"**: **"IN"**,
          **"connect"**: **"SINGLE"**,
          **"children"**: **null**
        }
      ]
    },
    **"addition"**: {

    }
  }

  value： 任务：TODO  报警：ALARM   通知：NOTICE

- **出参**:
  
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | code | number | 响应状态码 |
  | message | string | 响应消息 |
  | data | array | 消息列表 |
  | data[].receiverId | string | 接受账号id |
  | data[].msg | object | 消息体 |
  | data[].msg.msgLevel | string | 消息级别 |
  | data[].msg.msgSource | string | 消息来源 |
  | data[].msg.msgType | string | 消息类型 |
  | data[].msg.contentCode | string | 内容编码 |
  | data[].msg.subjectCode | string | 主题编码 |
  | data[].msg.receiveDate | string | 接收日期 |
  | data[].isRead | boolean | 是否已读 |
  | data[].readDate | string | 已读日期 |
  | data[].clientType | string | 客户端类型 |
  | total | number | 总记录数 |
  | pageSize | number | 每页大小 |
  | pageNum | number | 当前页码 |
  
- 出参格式：

- {
      "status": "success",
      "data": [
          {
              "id": "1217437380747743234",
              "createdBy": null,
              "createdDate": null,
              "lastModifiedBy": null,
              "lastModifiedDate": 1768189327000,
              "orgId": "604034056782368769",
              "tenantId": null,
              "remark": null,
              "sequenceTime": null,
              "bizVariable": null,
              "receiverId": "1184874223496089601",
              "msg": {
                  "id": "1217437375915905025",
                  "createdBy": null,
                  "createdDate": 1768189289000,
                  "lastModifiedBy": null,
                  "lastModifiedDate": 1768189289000,
                  "orgId": "604034056782368769",
                  "tenantId": null,
                  "remark": null,
                  "sequenceTime": null,
                  "bizVariable": null,
                  "sender": {
                      "id": "1184874223496089601",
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
                      "personName": "测试001",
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
                      "uuid": "d17a1c61-c54c-4db4-bbb2-06e28520a447",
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
                  "msgSource": "QUALITY_MANAGE",
                  "msgType": "QUALITY_PROPORTION_NOTICE",
                  "msgLevel": "TODO",
                  "receiveDate": 1768189289000,
                  "subject": "请接收配比通知单[20260007-铁矿粉选矿废渣]",
                  "content": "您有一条新的配比通知单待接收：20260007<br/>料件名称：铁矿粉选矿废渣<br/>执行时间：2026-01-12 00:00:00<br/>操作员：测试001<br/>生产设备：3#水泥磨<br/>洗磨时长：0<br/>洗磨中库别：--<br/>洗磨后库别：2#水泥库",
                  "link": null,
                  "dataId": "1217437318265196544",
                  "params": null,
                  "menuNo": "qualityProportionRecord",
                  "attachType": null,
                  "attachContent": null,
                  "startTime": null,
                  "endTime": null,
                  "contentParams": [
                      "20260007",
                      "铁矿粉选矿废渣",
                      "2026-01-12 00:00:00",
                      "测试001",
                      "3#水泥磨",
                      "0",
                      "--",
                      "2#水泥库"
                  ]
              },
              "isRead": true,
              "readDate": 1768189327000,
              "clientType": "WEB_SOCKET"
          }
      ],
      "pageable": {
          "totalElements": 1016,
          "numberOfElements": 10,
          "totalPages": 102,
          "number": 0,
          "first": true,
          "last": false,
          "size": 10,
          "toNumber": 10,
          "fromNumber": 1
      }
  }

- **注释**: 获取消息列表，支持分页查询

### 消息数量统计

- **接口路径**: `/leapower-user/w/message/countOfMessage`

- **请求方法**: POST

- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | accId | number | 账号ID |
  | orgId | number | 组织ID |
  | clientType | string | 客户端类型 |
  | isRead | boolean | 是否已读 |
  | isToday | boolean | 是否今天（可选） |
  
- 入参格式：
  
- {
    **"orgId"**: **"604034056782368769"**,
    **"accId"**: **"1184874223496089601"**,
    **"clientType"**: **"WEB_SOCKET"**,
    **"isRead"**: **false**
  }
  
- **出参**:
  
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | code | number | 响应状态码 |
  | message | string | 响应消息 |
  | data | object | 消息数量统计 |
  | data.ALL | number | 所有未读消息数量 |
  | data.NOTICE | number | 通知类消息数量 |
  | data.WARNING | number | 警告类消息数量 |
  | data.ERROR | number | 错误类消息数量 |
  
- 出参格式：

- {
    **"status"**: **"success"**,
    **"data"**: {
      **"TODO"**: **0**,
      **"ALL"**: **6**,
      **"NOTICE"**: **0**,
      **"ALARM"**: **6**
    }
  }
  
- **注释**: 获取消息数量统计，按消息级别分类

  ### 消息已读

  - **接口路径**: `/leapower-user/w/message/markMsgInfoAsReadUnreadByIds`
  - **请求方法**: POST
  - **入参**:
    | 参数名 | 类型 | 描述 |
    |--------|------|------|
    | msgIds | array | 消息ID列表 |
    | isRead | boolean | 是否已读（true：已读） |
  - 入参格式：
  - {
      **"msgIds"**: [
        **"1217408159014998017"**
      ],
      **"isRead"**: **true**
    }
  - **出参**:
    
    | 参数名 | 类型 | 描述 |
    |--------|------|------|
    | code | number | 响应状态码 |
    | message | string | 响应消息 |
    | data | null | 无数据返回 |
  - 出参格式：
  - {
      **"status"**: **"success"**,
      **"data"**: **null**
    }
  - **注释**: 将消息标记为已读或未读
  
  ### 获取消息详情
  
  - **接口路径**: `/leapower-user/w/message/{id}/get`
  - **请求方法**: GET
  - **入参**:
    | 参数名 | 类型 | 描述 |
    |--------|------|------|
    | id | number | 消息ID |
  - **出参**:
    | 参数名 | 类型 | 描述 |
    |--------|------|------|
    | code | number | 响应状态码 |
    | message | string | 响应消息 |
    | data | object | 消息详情 |
    | data.receiverId | string | 接受账号id |
    | data.msg | object | 消息体 |
    | data.msg.msgLevel | string | 消息级别 |
    | data.msg.msgSource | string | 消息来源 |
    | data.msg.msgType | string | 消息类型 |
    | data.msg.contentCode | string | 内容编码 |
    | data.msg.subjectCode | string | 主题编码 |
    | data.msg.receiveDate | string | 接收日期 |
    | data.isRead | boolean | 是否已读 |
    | data.readDate | string | 已读日期 |
    | data.clientType | string | 客户端类型 |
  - **注释**: 获取消息详情
  
  ### 全部已读
  
  - **接口路径**: `/leapower-user/w/message/{userId}/UpdateAllUnReadInfor`
  - **请求方法**: GET
  - **入参**:
    | 参数名 | 类型 | 描述 |
    |--------|------|------|
    | userId | number | 用户ID |
  - **出参**:
    | 参数名 | 类型 | 描述 |
    |--------|------|------|
    | code | number | 响应状态码 |
    | message | string | 响应消息 |
    | data | null | 无数据返回 |
  - **注释**: 将所有消息标记为已读