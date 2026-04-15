# 登录相关接口文档

## 1. 主账号登录

- **接口路径**: `/leapower-user/w/accountMains/preLogin`
- **请求方法**: POST
- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | loginName | string | 登录用户名 |
  | passWord | string | 登录密码 |
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | id | string | 账号ID |
  | name | string | 账号名称 |
  | password | string | 密码（加密） |
  | person | object | 个人信息 |
  | person.id | string | 个人ID |
  | person.realName | string | 真实姓名 |
  | person.loginName | string | 登录名 |
  | person.org | object | 所属组织信息 |
  | person.org.id | string | 组织ID |
  | person.org.orgName | string | 组织名称 |
  | person.org.orgNo | string | 组织编号 |
  | person.dept | object | 所属部门信息 |
  | person.dept.id | string | 部门ID |
  | person.dept.depName | string | 部门名称 |
  | children | array | 子账号列表 |
  | children[].id | string | 子账号ID |
  | children[].accountName | string | 子账号名称 |
  | children[].personName | string | 子账号对应人员姓名 |
  | createdBy | string | 创建人 |
  | createdDate | number | 创建时间 |
  | lastModifiedBy | string | 最后修改人 |
  | lastModifiedDate | number | 最后修改时间 |
- **注释**: 主账号登录，获取主账号信息和子账号列表

## 2. 子账号登录

- **接口路径**: `/login`
- **请求方法**: POST
- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | accountName | string | 子账号名称 |
  | password | string | 子账号密码 |
  | force | boolean | 是否强制登录 |
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | token | string | 登录令牌 |
- **注释**: 子账号登录，获取登录令牌

## 3. 登出

- **接口路径**: `/logout`
- **请求方法**: GET
- **入参**: 无
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | result | string | 登出结果 |
- **注释**: 用户登出，清除登录状态
