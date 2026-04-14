# 工作流服务 (workflow) API 接口分类清单

## 基础路径
`/imom-business-workflow/w`

## WorkflowTaskController类

### 一、/w/wfTask - 工作流任务管理模块

#### 1.1 待办任务管理

##### 1.1.1 获取待办任务列表（分页）
- **接口路径**: `/imom-business-workflow/w/wfTask/getPageListToDoTaskByWebRequest`
- **请求方法**: POST
- **入参**: 
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | webRequest | WebRequest | 包含分页和查询参数的请求对象 |
- {
    **"page"**: {
      **"orders"**: [
        {
          **"property"**: **"startTime"**,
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
          **"property"**: **"processType"**,
          **"value"**: [
            **0**
          ],
          **"operator"**: **"IN"**,
          **"connect"**: **"SINGLE"**,
          **"children"**: **null**
        }
      ]
    },
    **"addition"**: **null**
  }
- value   0：待我处理：1 我已发起：2：我已处理  3：抄送我的
- **出参**: 
  
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | success | boolean | 请求是否成功 |
  | data | RestMybatisPageDTO<WorkflowTaskInfoDTO> | 分页的待办任务列表 |
  | message | string | 提示信息 |

{
  **"status"**: **"success"**,
  **"data"**: [
    {
      **"taskId"**: **"6906029"**,
      **"taskRev"**: **"1"**,
      **"processExecutionId"**: **"6906026"**,
      **"processInstanceId"**: **"6905913"**,
      **"processDefinitionId"**: **"FKjdsntcyxgs:3:6865923"**,
      **"processDefinitionKey"**: **null**,
      **"parentTaskId"**: **null**,
      **"taskName"**: **"审核"**,
      **"taskToTime"**: **1697766186016**,
      **"actualTime"**: **null**,
      **"taskDefinitionKey"**: **"sid-1F8B44A0-E201-4104-ABDE-4B7476AACEEE"**,
      **"pageKey"**: **"visitorAPPT"**,
      **"processName"**: **"访客管理"**,
      **"owner"**: **null**,
      **"delegationState"**: **null**,
      **"priority"**: **"50"**,
      **"createDate"**: **1697766186016**,
      **"dueDate"**: **null**,
      **"suspensionState"**: **1**,
      **"approveUserId"**: **"629325887908630528"**,
      **"approveUserName"**: **"kisen3"**,
      **"documentation"**: **null**,
      **"assignmentType"**: **null**,
      **"modelId"**: **null**,
      **"processCategoryId"**: **null**,
      **"processCategory"**: **"审批类"**,
      **"processVersion"**: **3**,
      **"startUserId"**: **"922060382208544769"**,
      **"startUser"**: **"许振校"**,
      **"startTime"**: **1697766185328**,
      **"endTime"**: **null**,
      **"processType"**: **"0"**,
      **"processStatus"**: **"0"**,
      **"currentBusinessStatus"**: **"待kisen3审核"**,
      **"buttonAction"**: **null**
    }
  ],
  **"pageable"**: {
    **"totalElements"**: **25**,
    **"numberOfElements"**: **10**,
    **"totalPages"**: **3**,
    **"number"**: **0**,
    **"first"**: **true**,
    **"last"**: **false**,
    **"size"**: **20**,
    **"fromNumber"**: **1**,
    **"toNumber"**: **10**
  }
}



## 实体类解析

### 1. WorkflowTaskInfoDTO
- **任务信息DTO**
  | 字段名 | 类型 | 描述 |
  |--------|------|------|
  | taskId | string | 任务id |
  | taskRev | string | Task乐观锁 |
  | processExecutionId | string | 所属流程执行实例ID |
  | processInstanceId | string | 所属流程实例ID |
  | processDefinitionId | string | 所属流程定义ID |
  | processDefinitionKey | string | 所属流程定义Key |
  | parentTaskId | string | 父级任务ID |
  | taskName | string | 任务名称 |
  | taskToTime | Date | 任务到达时间 |
  | actualTime | Date | 当前人员最后一个实际处理时间 |
  | taskDefinitionKey | string | 任务节点定义key |
  | pageKey | string | 任务对应的节点页面Key |
  | processName | string | 所属流程名称 |
  | owner | string | 实际签收人 |
  | delegationState | string | 委托类型 |
  | priority | string | 优先级 |
  | createDate | Date | 创建时间 |
  | dueDate | Date | 到期时间 |
  | suspensionState | Integer | 是否挂起，1激活 2挂起 |
  | approveUserId | string | 当前任务操作人 |
  | approveUserName | string | 当前任务操作人姓名 |
  | documentation | string | 描述 |
  | assignmentType | string | 任务分配模式 |
  | modelId | string | 所属模型ID |
  | processCategoryId | string | 模型所属分类ID |
  | processCategory | string | 模型所属分类名称 |
  | processVersion | int | 模型版本号 |
  | startUserId | string | 流程发起人ID |
  | startUser | string | 流程发起人名称 |
  | startTime | Date | 流程启动时间 |
  | endTime | Date | 流程结束时间 |
  | processType | string | 流程类型（待我处理、我发起的、我已办理） |
  | processStatus | string | 流程状态（进行中、结束（依据工作流中实际情况）） |
  | currentBusinessStatus | string | 当前业务状态 |
  | buttonAction | string | 按钮操作事件动作 |
  | buttonCode | string | 按钮操作事件编码 |

### 2. ActTaskResultDTO
- **节点任务出参模板类**
  | 字段名 | 类型 | 描述 |
  |--------|------|------|
  | taskId | string | 用户节点Id |
  | processInstId | string | 流程实例Id |
  | processInstName | string | 流程实例Id |
  | processDefinitionId | string | 流程定义Id |
  | taskName | string | 用户节点名字 |
  | assigneeId | string | 办理人id |
  | assigneeName | string | 办理人名字 |
  | createTime | Date | 创建时间 |
  | startTime | Date | 开始时间 |
  | endTime | Date | 结束时间 |
  | duration | string | 持续时间 |
  | dueDate | Date | 任务到期时间 |
  | taskDefinitionKey | string | 任务节点Key |
  | statusCode | string | 节点的状态Code |
  | statusCodeName | string | 节点的状态Code注释 |
  | downComment | string | 同意，驳回意见 |
  | buttonAction | string | 按钮操作名称 |
  | buttonCode | string | 按钮操作编码 |
  | multiTaskType | string | 多实例任务类型 |

### 3. WorkflowProcessParamsDTO
- **流程办理整体入参对象**
  | 字段名 | 类型 | 描述 |
  |--------|------|------|
  | processDefinitionKey | string | 流程定义key |
  | userNo | string | 启动,审核人员账号ID |
  | businessKey | string | 流程对应业务key |
  | variables | Map<String, Object> | 流程参数变量 |
  | systemName | string | 系统名称 |
  | taskId | string | 当前任务ID |
  | comment | string | 评论内容 |
  | targetNodeKey | string | 跳转节点定义key |
  | userNos | List<String> | 审核人员集合(用于多实例) |
  | signCounterNextkey | string | 会签节点后流转节点key |
  | signCounterNextUserNo | string | 会签节点后流转节点审核人 |
  | localVariables | Map<String, Object> | 局部节点变量 |
  | activityId | string | 要驳回到的节点ID |

### 4. FormVariableParamsDTO
- **表单变量参数DTO**
  | 字段名 | 类型 | 描述 |
  |--------|------|------|
  | processInstId | string | 流程实例Id |
  | businessKey | string | 表单页面Key |
  | taskId | string | 任务ID |

### 5. WorkflowSearchParamsDTO
- **工作流搜索参数DTO**
  | 字段名 | 类型 | 描述 |
  |--------|------|------|
  | modelId | string | 流程所属模型ID |
  | modelName | string | 流程所属模型名称 |
  | modelCategory | string | 流程所属模型分类 |
  | modelCategoryName | string | 流程所属模型分类名称 |
  | startTime | string | 发起开始时间 |
  | endTime | string | 发起结束时间 |
  | startUserId | string | 发起人ID |
  | startUserName | string | 发起人名称 |
  | currentUserId | string | 当前审批人ID |
  | processStatus | Integer | 流程处理状态分类（0：待处理，1：已发起，2：已办理） |
  | workflowStatus | Integer | 工作流状态（0：进行中，1：已结束） |
  | tenantId | string | 租户ID |
  | page | Integer | 页码 |
  | size | Integer | 每页条数 |
