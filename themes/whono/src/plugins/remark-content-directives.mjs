import { visit } from 'unist-util-visit';

const DETAILS_DEFAULT_SUMMARY = () =>
  String(process.env.SITE_LANG || 'zh_CN').toLowerCase().startsWith('zh') ? '详情' : 'Details';

// remark-directive 会把 `10:30`、`a:b`、`localhost:4321` 解析成 textDirective，文字被吞掉、段落被拆开。
// 除 `:spoiler[...]` 外，行内指令一律按源文本原样还原。
const transformTextDirectives = (tree, source) => {
  visit(tree, 'textDirective', (node, index, parent) => {
    // :spoiler[...] is handled by the shared Colophon Markdown kit.
    if (node.name === 'spoiler') return;

    const start = node.position?.start?.offset;
    const end = node.position?.end?.offset;
    if (!parent || typeof index !== 'number' || typeof start !== 'number' || typeof end !== 'number') return;

    parent.children[index] = { type: 'text', value: source.slice(start, end) };
  });
};

const transformDetails = (node) => {
  node.data = {
    hName: 'details',
    hProperties: Object.hasOwn(node.attributes ?? {}, 'open') ? { open: true } : {}
  };

  const label = node.children[0];
  if (label?.type === 'paragraph' && label.data?.directiveLabel === true) {
    label.data.hName = 'summary';
    return;
  }

  node.children.unshift({
    type: 'paragraph',
    data: { hName: 'summary' },
    children: [{ type: 'text', value: DETAILS_DEFAULT_SUMMARY() }]
  });
};

export default function remarkContentDirectives() {
  return (tree, file) => {
    transformTextDirectives(tree, String(file.value));

    visit(tree, 'containerDirective', (node) => {
      if (node.name === 'details') {
        transformDetails(node);
        return;
      }
    });
  };
}
