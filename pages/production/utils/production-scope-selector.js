function normalizeProductionNode(node) {
  if (!node) return null;
  const children = Array.isArray(node.children)
    ? node.children.map(normalizeProductionNode).filter(Boolean)
    : [];
  const id = node.id ?? node.data?.id;
  if (id === undefined || id === null) return null;
  return {
    id: String(id),
    name: node.name || node.data?.name || '',
    type: node.type || node.data?.type || 'AREA',
    description: node.description || '',
    selectable: children.length === 0,
    disabled: Boolean(node.disabled),
    root: Boolean(node.root),
    children,
    raw: node,
  };
}

/** 交接班和生产记事只允许选择最终工艺段，组织根节点不展示。 */
export function normalizeProductionScopeOptions(root) {
  const normalizedRoot = normalizeProductionNode(root);
  if (!normalizedRoot) return [];
  return normalizedRoot.children.length
    ? normalizedRoot.children
    : [normalizedRoot];
}
