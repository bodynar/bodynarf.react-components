/** DOM `id` of a node row: unique per tree instance and stable across re-renders */
export const getTreeNodeDomId = (idPrefix: string, nodeId: string): string => `${idPrefix}-${encodeURIComponent(nodeId)}`;
