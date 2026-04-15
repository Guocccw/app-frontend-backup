# 密码相关 API 文档

## 1. 账户管理

### 修改主账号密码

- **接口路径**: `/leapower-user/w/accountMains/modifyMainAccountPassword`
- **请求方法**: POST
- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | oldPassword | string | 旧密码 |
  | newPassword | string | 新密码 |
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | success | boolean | 操作是否成功 |
  | message | string | 操作提示信息 |
- **注释**: 用于修改主账户密码，通过当前登录用户信息获取账户ID

## 2. 系统参数管理

### 获取密码规则

- **接口路径**: `/leapower-user/w/systemParamss/getByOrgId`
- **请求方法**: POST
- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | orgId | number | 组织ID |
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | paramsDTO | array | 基本配置信息列表 |
  | paramsDTO[].uuid | string | uuid信息标识 |
  | paramsDTO[].category | string | 所在目录 |
  | paramsDTO[].paramKey | string | key值 |
  | paramsDTO[].paramValue | string | value值 |
  | paramsDTO[].status | string | 状态(假删除控制字段) |
  | paramsDTO[].tenantUuid | string | 租户ID信息 |
  | paramsDTO[].orgUuid | string | 组织标识信息 |
  | paramsDTO[].remark | string | 备注信息 |
  | accounts | array | 特殊用户列表 |
  | accounts[].uuid | string | uuid信息标识 |
  | accounts[].account | object | 账户信息 |
  | accounts[].account.id | number | 账户ID |
  | accounts[].account.accountName | string | 账户名称 |
- **注释**: 用于获取指定组织的密码规则配置

### 根据账号ID获取密码规则

- **接口路径**: `/leapower-user/w/systemParamss/{id}/getByAccountId`
- **请求方法**: GET
- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | id | number | 账号ID (路径参数) |
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | paramsDTO | array | 基本配置信息列表 |
  | paramsDTO[].uuid | string | uuid信息标识 |
  | paramsDTO[].category | string | 所在目录 |
  | paramsDTO[].paramKey | string | key值 |
  | paramsDTO[].paramValue | string | value值 |
  | paramsDTO[].status | string | 状态(假删除控制字段) |
  | paramsDTO[].tenantUuid | string | 租户ID信息 |
  | paramsDTO[].orgUuid | string | 组织标识信息 |
  | paramsDTO[].remark | string | 备注信息 |
  | accounts | array | 特殊用户列表 |
  | accounts[].uuid | string | uuid信息标识 |
  | accounts[].account | object | 账户信息 |
  | accounts[].account.id | number | 账户ID |
  | accounts[].account.accountName | string | 账户名称 |
- **注释**: 用于根据账号ID获取密码规则配置

### 获取可否修改密码

- **接口路径**: `/leapower-user/w/systemParamss/canModifyPswByGetminDate`
- **请求方法**: POST
- **入参**: 无（通过当前登录用户信息获取账户ID）
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | result | boolean | 是否可以修改密码（true-可以修改；false-不可以修改） |
- **注释**: 根据密码修改最短时间，判断是否能够修改密码