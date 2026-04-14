# Locale 迁移说明

- `locale/index.js` 已改为从 `locale/modules/zh-CN` 与 `locale/modules/en-US` 聚合读取业务文案。
- 根目录 `locale/zh-CN.json` 与 `locale/en-US.json` 仅保留给 `pages.json` 占位符（如 `%index.title%`）使用。
- 新增/修改业务文案时，请只改 `locale/modules/*`，不要再向根级 JSON 追加业务键。
