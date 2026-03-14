# API 请求开发技能

## 技能说明

- 基于本项目 API 封装的接口编写与调用指引
- 适用于：新增/修改 API 模块、在页面中调接口、上传文件、处理错误与登录态
- 配合规则文件：`.trae/rules/api-rules.md`

---

## 何时使用本技能

- 在 `src/api/modules/` 新增或修改接口
- 在页面中调用 `uni.$API.xxx` 或处理接口错误
- 实现文件上传或自定义请求头/超时
- 统一 401 跳转路径与 permission 白名单

---

## 快速参考

### 调用方式

- 仅通过 **uni.$API** 调用，如 `uni.$API.login.getLogin(params)`、`uni.$API.common.fileUpload(params)`。

### 封装方法（service.js）

- **GET(url, data, settings)**：data 为 query。
- **POST(url, data, settings)**：data 为 body。
- **UPLOAD(url, data, settings)** / **uploadFile({ url, data, settings })**：data 需含 `filePath`，可选 `name`、`formData`。
- **settings**：`hideLoading`、`timeout`、`ContentType`、`noContentType` 等。

### 新增模块模板

```javascript
// src/api/modules/模块名.js
import { POST, GET } from '../service.js'

export const 方法名 = async params => await POST('/服务路径/动作', params)
export const 查询方法 = async params => await GET('/服务路径/动作', params)
```

- 路径仅为 path，不带 BASE_URL。
- 在 `src/api/index.js` 中 `import * as 模块名 from './modules/模块名'` 并加入 `API` 对象。

### 错误与登录态

- 401/201/202 在 service 内统一处理：跳转登录、清 token；业务层 `.catch()` 处理业务错误即可。
- 登录页 path 与 `src/router/permission.js` 一致：`/pages/index/index`。

---

## 检查清单

- [ ] 新接口通过 `uni.$API.模块.方法` 暴露，且已在 `api/index.js` 挂载
- [ ] 请求路径只写 path，不写 BASE_URL
- [ ] 上传接口的 data 包含 `filePath`
- [ ] 需静默请求时传 `settings: { hideLoading: true }`
- [ ] 401 跳转路径与 permission 中登录页一致
