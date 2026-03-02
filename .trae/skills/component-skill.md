# 组件开发技能

## 技能说明
- 提供 UniApp 组件开发的完整方案
- 支持 easycom 自动注册和手动注册两种方式
- 适用于 UniApp + Vue 3 项目

## 组件类型
- **easycom 组件**：符合 easycom 规范，自动注册，直接使用
- **非 easycom 组件**：需要手动导入和注册
- **uni_module 组件**：存放在 uni_modules 目录下的组件

## easycom 组件规范

### 目录结构
```
components/
  └── 组件名称/
      └── 组件名称.vue 或 组件名称.uvue
```

### 命名规范
- 组件目录名和文件名必须一致
- 组件名称使用大驼峰命名法 `PascalCase` 或短横线命名法 `kebab-case`

### 使用方法
- 无需导入和注册，直接在模板中使用

```vue
<template>
  <view>
    <组件名称></组件名称>
  </view>
</template>
```

### 优势
- 自动按需打包，剔除未使用的组件
- 提升开发效率，降低使用门槛
- 支持批量安装组件库

### 自定义配置
在 `pages.json` 中可以自定义 easycom 匹配策略：

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^uni-(.*)": "@/components/uni-$1/uni-$1.vue"
    }
  }
}
```

## 非 easycom 组件

### 使用方法
1. **导入组件**
2. **注册组件**
3. **使用组件**

```vue
<template>
  <view>
    <组件名称></组件名称>
  </view>
</template>

<script setup>
import 组件名称 from '@/components/组件路径/组件名称.vue';
</script>
```

## uni_module 组件

### 目录结构
```
uni_modules/
  └── 插件ID/
      └── components/
          └── 组件名称/
              └── 组件名称.vue
```

### 使用方法
- 符合 easycom 规范的 uni_module 组件可以直接使用
- 不符合 easycom 规范的需要手动导入和注册

## 组件开发最佳实践

### 组件设计
- **单一职责**：每个组件只负责一个功能
- **可复用性**：设计通用的组件，避免业务逻辑耦合
- **可配置性**：通过 props 提供灵活的配置选项
- **事件通信**：使用 emit 事件与父组件通信

### 组件命名
- **组件名**：使用大驼峰命名法 `PascalCase`
- **文件名**：与组件名保持一致
- **props**：使用 kebab-case 命名

### 样式设计
- 使用 scoped 特性避免样式冲突
- 合理使用 CSS 变量，提高样式可维护性
- 响应式设计，适配不同屏幕尺寸

### 性能优化
- 使用 `defineAsyncComponent` 懒加载组件
- 避免在组件中进行复杂的计算
- 合理使用 `v-if` 和 `v-show`

## 注意事项
- 优先使用符合 easycom 规范的组件
- 组件库批量安装时，注意按需使用
- 自定义组件时，遵循 UniApp 组件开发规范
- 测试组件在不同平台的兼容性
