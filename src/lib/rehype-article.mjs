/**
 * Two rules for every article, so authors do not have to remember them:
 * tables scroll inside their own box on small screens, and links that leave
 * the site open in a new tab. Italian articles live in src/content/it.
 */
export function rehypeArticle() {
  return (tree, file) => walk(tree, /[\\/]content[\\/]it[\\/]/.test(file.path ?? '') ? 'Tabella' : 'Table');
}

function walk(node, tableLabel) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    walk(child, tableLabel);
    if (child.type === 'element' && child.tagName === 'table') {
      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: tableLabel },
        children: [child],
      };
    }
    if (child.type === 'element' && child.tagName === 'a' && /^https?:/.test(child.properties?.href ?? '')) {
      child.properties.target = '_blank';
      child.properties.rel = ['noopener'];
    }
    return child;
  });
}
