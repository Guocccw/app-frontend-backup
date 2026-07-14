/** 将能源接口的平铺产线数据转换为统一选择节点。 */
export function normalizeEnergyLineOptions(list = []) {
  return (Array.isArray(list) ? list : [])
    .map(item => {
      const id =
        item?.id ?? item?.objId ?? item?.areaDTO?.id ?? item?.orgDTO?.id;
      const name =
        item?.name ||
        item?.objName ||
        item?.areaDTO?.name ||
        item?.orgDTO?.name ||
        '';
      if (id === undefined || id === null || !name) return null;
      return {
        id: String(id),
        name,
        type:
          item?.type ||
          item?.objType ||
          item?.areaDTO?.type ||
          item?.orgDTO?.type ||
          'AREA',
        description: item?.description || '',
        selectable: true,
        disabled: false,
        root: false,
        children: [],
        raw: item,
      };
    })
    .filter(Boolean);
}

/** 对标模板中的产线 ID 属于模板行本身，单独保留这一契约。 */
export function normalizeEnergyTemplateLineOptions(
  lines = [],
  fallbackName = ''
) {
  return (Array.isArray(lines) ? lines : [])
    .map(line => {
      if (line?.id === undefined || line?.id === null) return null;
      return {
        id: String(line.id),
        name: line.areaDTO?.name || line.orgDTO?.name || fallbackName,
        type: line.areaDTO ? 'AREA' : 'ORG',
        description: '',
        selectable: true,
        disabled: false,
        root: false,
        children: [],
        raw: line,
      };
    })
    .filter(item => item?.name);
}

function normalizeTreeNode(node, fallbackName, selectableMode) {
  if (!node) return null;
  const children = Array.isArray(node.children)
    ? node.children
        .map(child => normalizeTreeNode(child, fallbackName, selectableMode))
        .filter(Boolean)
    : [];
  const id = node.id ?? node.data?.id;
  if (id === undefined || id === null) return null;
  return {
    id: String(id),
    name: node.name || node.data?.name || fallbackName || '',
    type: node.type || node.data?.type || 'AREA',
    description: node.description || '',
    selectable: selectableMode === 'leaf' ? children.length === 0 : true,
    disabled: Boolean(node.disabled),
    root: Boolean(node.root),
    children,
    raw: node,
  };
}

/** 将组织/区域/设备树转换为统一选择节点，默认所有层级均可选择。 */
export function normalizeEnergyTreeOptions(
  root,
  { fallbackName = '', selectableMode = 'all', includeRoot = true } = {}
) {
  const normalizedRoot = normalizeTreeNode(root, fallbackName, selectableMode);
  if (!normalizedRoot) return [];
  return includeRoot ? [normalizedRoot] : normalizedRoot.children;
}
