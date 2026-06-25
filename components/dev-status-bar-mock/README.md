# DevStatusBarMock 开发态状态栏示意

H5 开发环境下，当系统无真实 `statusBarHeight` 时，在顶栏状态栏区域展示 **9:41、灵动岛、信号与电量** 等示意 UI，便于对齐真机布局。

## 适用场景

- **仅开发辅助**，不作为业务能力对外使用
- 由 `custom-nav-bar` 在检测到 H5 mock 场景时自动挂载

## 注册方式

**不要**在业务页面直接使用。由 `custom-nav-bar` 内部引用：

```vue
<dev-status-bar-mock v-if="showDevStatusBarMock" />
```

## Props / Events / Slots

无。纯展示组件，固定样式。

## 注意事项

1. 不拦截点击，仅装饰
2. 生产/App 真机有真实状态栏高度时不会显示
3. 勿在 `pages/` 业务代码中 import 本组件

## 相关组件

- [custom-nav-bar/README.md](../custom-nav-bar/README.md)
