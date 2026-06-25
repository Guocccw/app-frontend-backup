---
name: component-onboard-migrate
description: >-
  components/ 新增公共组件后：补组件 README、更新 components/README.md 索引与摘要、扫描业务页候选替换点、
  经用户确认映射后执行页面替换。在用户新增公共组件、要求补文档或迁移旧实现时使用。
---

# 公共组件入库与业务迁移

## 适用时机

`components/<组件目录名>/` 下**新增或刚完成**的公共组件（用户点名组件名，或对话中刚创建该目录）。

## 前提

- 组件已在 `components/` 落盘，**视为已认定的公共组件**。
- **不**判断「是否通用」「重复出现次数」。
- **唯一人工卡点**：Step 4 用户确认「页面片段 ↔ 公共组件」的替换关系是否正确。

## 关联文档

- 组件边界与 import 约定：`.cursor/rules/05-components-scope.mdc`、`.cursor/skills/uniapp-components/SKILL.md`
- 索引与摘要落盘：`components/README.md`
- Step 1 文档模板：[README-template.md](./README-template.md)

## 流程总览

```text
components/<name>/ 组件已存在
        ↓
[1] 补全 components/<name>/README.md
        ↓
[2] 更新 components/README.md（索引 + import 表? + 选用建议?）
        ↓
[3] 扫描 pages/** → 输出「候选替换映射表」（不改代码）
        ↓
[4] 用户确认映射 ──全部否──→ 结束（文档已齐）
        ↓ 有确认项
[5] 按确认项替换业务页面 + 回写 README「参考实现」
```

---

## Step 1 — 补全组件文档

**产出**：`components/<组件目录名>/README.md`（无则新建，有则按源码补全）。

**固定章节**（与现有组件一致，详见 [README-template.md](./README-template.md)）：

| 章节 | 要求 |
|------|------|
| 标题 | `# {PascalCase名} {中文名}` |
| 首段 | 一句话职责 |
| 适用场景 | 3～5 条 |
| 注册方式 | easycom 或显式 import（见下方判断规则） |
| 基本用法 | 可复制的最小 `vue` 示例 |
| Props / Events / Slots / Expose | 与 `.vue` 中定义一致 |
| 注意事项 | 父容器、i18n、与同类组件区别等 |
| 参考实现 | 已接入的 `pages/**` 路径；迁移前可写「待迁移」 |

**注册方式判断**（`pages.json` easycom）：

- 目录名匹配 `custom-*` → easycom，模板直接写 `<custom-xxx />`，**不必**在页面 import。
- 其余（如 `app-*`、`equipment-*`、`float-image`）→ 须显式 import：`@/components/<dir>/<dir>.vue`。

**规则**：

- 用户可见文案示例使用 `$t('...')`。
- 禁止写入与源码不符的 Props/Events。

**完成标准**：`README.md` 存在，且 API 与组件源码一致。

---

## Step 2 — 补全 `components/README.md` 摘要

**只改**仓库根 `components/README.md`，三处按需更新：

### 2.1 组件索引表（必做）

在「## 组件索引」表新增一行：

```markdown
| <目录名> | [<目录名>/README.md](./<目录名>/README.md) | {一句职责摘要，≤30字} |
```

摘要与 Step 1 首段一致。

### 2.2 须显式 import 表（条件）

仅当组件**不满足** `^custom-(.*)` easycom 时，在「以下组件不在上述规则内」表增加：

```markdown
| <目录名> | `@/components/<目录名>/<目录名>.vue` |
```

### 2.3 选用建议表（条件）

有明确业务场景时，在「## 选用建议」表增加：

```markdown
| {场景描述} | `<目录名>` |
```

**完成标准**：索引表必有新行；import 表与 easycom 规则一致。

---

## Step 3 — 扫描候选

**范围**：`pages/**` 下的页面 `.vue`（默认不含 `pages/**/components/` 业务子组件，除非用户要求纳入）。

**输入**：新组件 `README.md` + `<组件目录名>.vue` 源码。

**扫描手段**（多路并行，结果合并去重）：

1. **场景关键词**：README「适用场景」、组件内中文占位符、典型 class 名。
2. **技术指纹**：组件依赖的 API、子组件（如 `z-paging`、特定 `API.xxx`）。
3. **结构相似**：与 README「参考实现」或同类页面的 template 片段。

**产出**（仅输出，**不改代码**）：

```markdown
## 候选替换映射（待确认）

| # | 文件 | 建议替换片段 | 保留在页面的逻辑 | 置信 |
|---|------|--------------|------------------|------|
| 1 | pages/.../foo.vue | 约 L12–80 列表+搜索 | orgId、API.xxx、storage key | 高/中/低 |
```

**「保留在页面的逻辑」**必填：路由、`onLoad`、接口调用、storage、模块校验等**不得**迁入公共组件的部分。

**置信约定**：

- **高**：结构与契约明显一致，可直接替换 UI 层。
- **中/低**：仅部分相似；默认 Step 5 **不替换**，除非用户在 Step 4 点名。

**完成标准**：输出上表；无候选时写明「未发现候选，跳过 Step 4～5」。

---

## Step 4 — 用户确认映射

**必须停步**，向用户展示 Step 3 表格，并请求确认：

```text
请确认以下替换关系（回复要执行的序号，或说明调整）：
1. pages/a.vue → 使用 <equipment-select-list>  【建议：是/否】
2. pages/b.vue → 不替换（分页参数不同）
```

**规则**：

- **未得到用户明确确认前，禁止执行 Step 5。**
- 用户可：执行部分序号 / 全部否 / 修正映射范围。
- 中、低置信条目默认不执行，除非用户显式选择。

**完成标准**：用户明确哪些 `#` 需要替换。

---

## Step 5 — 替换

**仅**对用户确认的条目，逐文件修改。

**每个文件**：

1. 删除与公共组件重叠的 `template`、`style`、通用逻辑（如列表行 UI、搜索防抖等已下沉部分）。
2. 接入组件：easycom 标签 **或** `import`（与 Step 2 一致）。
3. **保留** Step 3 表中列出的页面侧业务逻辑。
4. 按组件 README 接 Props / Events；需要时接 `ref` 与 `defineExpose` 方法（如 `reload`、`complete`）。
5. 删除不再使用的 import 与变量。

**禁止**：

- 替换用户未确认的页面。
- 为迁就旧页面擅自修改公共组件对外契约（除非用户另提需求）。
- 顺带无关文件的大规模格式化。

**完成后**：

1. 将已迁移的 `pages/**` 路径写入该组件 `README.md` 的「参考实现」。
2. 交付说明：改了哪些文件、各文件保留了哪些业务逻辑。

---

## 交付清单

复制并勾选：

```text
- [ ] Step 1: components/<name>/README.md
- [ ] Step 2: components/README.md 索引（+ import? + 选用建议?）
- [ ] Step 3: 候选替换映射表已输出
- [ ] Step 4: 用户已确认映射
- [ ] Step 5: 已替换页面 + README 参考实现已更新
```

## 参考样本

`equipment-select-list` 入库与迁移模式：

- 组件：`components/equipment-select-list/`
- 页面保留业务：`pages/hidden-danger-manage/select-equitment.vue`（API、orgId、storage）
- 文档：`components/equipment-select-list/README.md` + `components/README.md` 索引行
