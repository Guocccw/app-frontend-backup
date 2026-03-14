# API 封装与请求规则

## 适用范围

- 所有 API 相关代码：`src/api/**/*.js`
- 页面中调用接口的写法

---

## 请求入口

- 所有接口**仅通过** `uni.$API` 调用，例如：
  - `uni.$API.login.getLogin(params)`
  - `uni.$API.login.getUserInfo(params)`
  - `uni.$API.common.fileUpload(params)`
  - `uni.$API.common.trackerEvent(params)`（可传 `{ hideLoading: true }`）
- API 模块按业务放在 `src/api/modules/` 下，在 `src/api/index.js` 的 `API` 对象中挂载。

---

## 封装方法（src/api/service.js）

| 方法 | 用途 | 说明 |
|------|------|------|
| **GET** | GET 请求 | `GET(url, data, settings)`，`data` 为 query 参数，可选 |
| **POST** | POST 请求 | `POST(url, data, settings)`，`data` 为请求体 |
| **UPLOAD** | 文件上传 | `UPLOAD(url, data, settings)`，封装自 `uploadFile` |
| **uploadFile** | 原始上传 | `uploadFile({ url, data, settings })`，`data` 需包含 `filePath`，可选 `name`、`formData` |

### settings 可选字段

- `hideLoading`：不显示 loading
- `timeout`：超时时间（毫秒）
- `ContentType`：请求头 Content-Type
- `noContentType`：不设置 Content-Type
- `showBase64`：响应为 arraybuffer（如导出）

---

## 请求头与登录态

- `fetch` 已统一携带：`Authentication`（token）、`X-Tenant-Id`、`X-Solution-Id`（来自 `uni.getStorageSync`）。
- 上传接口 `uploadFile` 同样携带上述 header。
- **BASE_URL** 由环境区分：`VITE_PROXY_URL` / `VITE_PROXY_H5_API` / `VITE_PROXY_WX_API`，模块内只写**路径**，不写域名。

---

## 响应与错误处理

- 成功：`code === 200` 时 `resolve(data)`，业务拿到的就是 `data`。
- 未授权：`code` 为 401/201/202 时，service 内会执行：跳转登录页、清除 token/tenantId/solutionId；业务层无需再处理 401。
- 其他错误：`reject({ code, message })`，页面用 `.catch()` 处理提示或重试。
- 请求失败（网络等）：`uni.$toast('接口请求异常', 3000)` 并 `reject(err)`。

---

## 模块写法规范

### 新建模块步骤

1. 在 `src/api/modules/` 下新建 `xxx.js`。
2. 从 `../service.js` 按需引入 `POST`、`GET`、`UPLOAD`、`uploadFile`。
3. 导出异步方法，路径为相对 BASE_URL 的 path（以 `/` 开头）。

### 示例

```javascript
// src/api/modules/xxx.js
import { POST, GET, UPLOAD } from '../service.js'

// 路径常量（可选）
const BIZ_PATH = '/some-service/some-resource'

export const getList = async params => await GET(`${BIZ_PATH}/list`, params)
export const submit = async params => await POST(`${BIZ_PATH}/submit`, params)
export const upload = async params => await UPLOAD(`${BIZ_PATH}/upload`, params)
```

4. 在 `src/api/index.js` 中挂载：

```javascript
import * as xxx from './modules/xxx'

export const API = {
  login,
  common,
  xxx  // 新增
}
```

---

## 与登录页一致

- 401 跳转的登录页 path 必须与 `src/router/permission.js` 中一致，当前为 `/pages/index/index`；若 service 中写死 path，需与该处统一。
