# UniApp 开发规则

## 项目结构

- `pages/` - 页面目录（每个页面独立目录）
- `components/` - 组件目录
- `static/` - 静态资源目录
- `locale/` - 国际化文件目录
- `uni_modules/` - uni-app 模块目录

## 命名规范

- 页面/组件名：大驼峰命名法 `PascalCase`
- 文件名与组件名保持一致
- 组件 props：kebab-case 命名

## API 使用

- 网络请求：使用 `uni.request`，封装统一处理
- 本地存储：使用 `uni.setStorage`/`uni.getStorage`
- 页面跳转：使用 `uni.navigateTo`/`uni.redirectTo`/`uni.switchTab`/`uni.navigateBack`

## 国际化

- 语言文件放在 `locale/` 目录，使用 JSON 格式
- 脚本中统一从 `@/locale/index` 导入：`import { $t } from '@/locale/index'`
- 模板和脚本中使用 `$t('key')` 进行翻译
- pages.json 中的导航栏、标签栏等文本必须使用国际化配置
- 框架内置组件和 API 的国际化内容如需自定义，必须在 `locale` 目录创建 `uni-app.语言地区代码.json` 文件

## 组件开发

- 优先使用符合 easycom 规范的组件，目录结构为 `components/组件名称/组件名称.vue`
- 符合 easycom 规范的组件可直接使用，无需手动导入和注册
- 不符合 easycom 规范的组件必须手动导入和注册后才能使用
- uni_module 组件必须存放在 `uni_modules` 目录下，以插件 ID 为目录名

## 样式开发

- 使用 `uni.scss` 定义全局样式变量
- 组件样式使用 scoped 特性
- 使用 flex 布局，响应式设计

## 性能优化

- 减少不必要的计算和渲染
- 使用 `computed` 和 `watch` 处理数据
- 减少网络请求，使用缓存
- 及时销毁定时器和事件监听器

## 运行&发布

- 使用 hbuilder 开发者工具运行构建
- 遵循各平台审核规则

## 注意事项

- 遵循 uni-app 官方文档和最佳实践
- 保持代码风格一致
- 注意跨平台兼容性
- 确保应用性能和用户体验

