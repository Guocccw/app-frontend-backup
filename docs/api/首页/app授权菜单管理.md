# 基础服务 (base) - /leapower-user API 文档

## 1.10 授权管理

### 获取授权菜单

- **接口路径**: `/leapower-user/w/authorizations/getAuthorizedMenus`
- **请求方法**: GET
- **入参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | menuType | string | 菜单类型（可选） |
  | asWeb | boolean | 是否作为Web端（可选，默认false） |
  | terminal-type | string | 终端类型（请求头） |
- **出参**:
  | 参数名 | 类型 | 描述 |
  |--------|------|------|
  | code | number | 响应状态码 |
  | message | string | 响应消息 |
  | data | array | 菜单列表 |
  | data[].menuNo | string | 菜单编码 |
  | data[].menuName | string | 菜单名称 |
  | data[].shortName | string | 菜单简称 |
  | data[].menuDescribe | string | 菜单描述 |
  | data[].displayOrder | number | 显示顺序 |
  | data[].sysAppUuid | string | 系统应用标识 |
  | data[].menuHref | string | 菜单路径 |
  | data[].parentUuid | string | 上级菜单编码 |
  | data[].menuType | string | 菜单类型 |
  | data[].uuid | string | 唯一标识 |
  | data[].menuIcon | string | 图标编码 |
  | data[].internationalKey | string | 国际化资源Key |
  | data[].isValid | boolean | 是否启用 |
  | data[].isStandards | boolean | 是否标准菜单 |
  | data[].isModuleHomePage | boolean | 是否设置为模板首页 |
  | data[].parentNo | string | 父菜单编号 |
  | data[].sysAppId | string | 所属应用ID |
  | data[].orgAppId | string | 所属实例ID |
  | data[].children | array | 当前菜单的子菜单 |
  | data[].isOnDesk | boolean | 是否是偏好 |
- **注释**: 获取当前登录用户可访问菜单列表，只有登录用户可以访问，数据用于前端页面根据权限定制用户界面