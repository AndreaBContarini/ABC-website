/**
 * Two rules for every article, so authors do not have to remember them:
 * tables scroll inside their own box on small screens, and links that leave
 * the site open in a new tab.
 */
export function rehypeArticle() {
  return (tree) => walk(tree);
}

function walk(node) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    walk(child);
    if (child.type === 'element' && child.tagName === 'table') {
      return {
        type: 'element',
        tagName: 'div',
        properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Table' },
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
