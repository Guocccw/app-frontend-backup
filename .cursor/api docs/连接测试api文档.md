# 基础服务 (base) - /leapower-user API 文档

## 1.1 用户管理

### 连接测试

- **接口路径**: `/leapower-user/w/accountMains/connectServerTesting`

- **请求方法**: POST

- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | accountId | string | 账户ID |
  | host | string | 主机地址 192.168.14.13 |
  | port | number | 端口  8080 |
  | username | string | 用户名 |
  | password | string | 密码 |
  
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | success | boolean | 测试结果 |
  | message | string | 提示信息 |
  
  {
  
    "status": "success",
  
    "data": {
  
  ​    "result": **true**,
  
  ​    "companyName": "泰安中联有限公司"
  
    }
  
  }
  
- **注释**: 用于测试连接
