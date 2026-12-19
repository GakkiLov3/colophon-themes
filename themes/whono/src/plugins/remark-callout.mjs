import { visit } from 'unist-util-visit';

// Whono extra: `:::info` renders as Whono's handwritten callout. The standard
// note / tip / warning / caution / important directives are handled by the
// shared Colophon Markdown plugin so they keep the shared Admonition floor.
export default function remarkCallout() {
  return (tree) => {
    visit(tree, 'containerDirective', (node) => {
      if (node.name !== 'info') return;
      if (!node.data) node.data = {};
      node.data.hName = 'div';
      node.data.hProperties = {
        ...(node.data.hProperties || {}),
        className: ['callout', 'info'],
      };
      const labelIndex = (node.children || []).findIndex(
        (child) => child?.type === 'paragraph' && child?.data?.directiveLabel === true,
      );
      if (labelIndex === -1) return;
      const label = node.children[labelIndex];
      const text = (label.children || []).map((c) => c.value || '').join('').trim();
      if (!text) {
        node.children.splice(labelIndex, 1);
        return;
      }
      if (!label.data) label.data = {};
      label.data.hName = 'p';
      label.data.hProperties = { className: ['callout-title'] };
    });
  };
}
