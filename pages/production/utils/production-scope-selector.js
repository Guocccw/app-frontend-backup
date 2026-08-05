function normalizeProductionNode(node, selectableTypes = null) {
  if (!node) return null;
  const children = Array.isArray(node.children)
    ? node.children.map(child => normalizeProductionNode(child, selectableTypes)).filter(Boolean)
    : [];
  const id = node.id ?? node.data?.id;
  if (id === undefined || id === null) return null;
  // getShiftTree 的旧 Web 契约把节点类型放在 data.type；优先使用该字段，
  // 只有不存在时才读取兼容层的顶层 type。
  const type = node.data?.type || node.type || 'AREA';
  return {
    id: String(id),
    name: node.name || node.data?.name || '',
    type,
    description: node.description || '',
    selectable: Array.isArray(selectableTypes)
      ? selectableTypes.includes(type)
      : children.length === 0,
    disabled: Boolean(node.disabled),
    root: Boolean(node.root),
    children,
    raw: node,
  };
}
/**
 * 交接班和生产记事默认只允许选择最终工艺段；指标页可额外传入产线类型，
 * 这样同一棵组织树可以同时支持“选工艺段”和“选产线”两种指标查询范围。
 */
export function normalizeProductionScopeOptions(root, selectableTypes = null) {
  const normalizedRoot = normalizeProductionNode(root, selectableTypes);
  if (!normalizedRoot) return [];
  return normalizedRoot.children.length
    ? normalizedRoot.children
    : [normalizedRoot];
}
