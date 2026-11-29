import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import MarkdownEditor from './MarkdownEditor';

const meta = {
    title: 'MarkdownEditor',
    component: MarkdownEditor,
} satisfies Meta<typeof MarkdownEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        id: "test",
        tag: "TECH",
        onSave: async (markdown: string, id: string) => { alert(markdown + id); },
    },
};

export const Published: Story = {
    args: {
        id: "test",
        tag: "TECH",
        isPublished: true,
        onSave: async (markdown: string, id: string) => { alert(markdown + id); },
    },
};
const mermaidMarkdown = `# Mermaid

\`\`\`mermaid
flowchart LR
  A[記事を書く] --> B{公開する?}
  B -- Yes --> C[ブログに表示]
  B -- No --> D[下書き保存]
\`\`\`

構文エラーの図はコードブロックのまま:

\`\`\`mermaid
this is not mermaid
\`\`\`
`;

export const Mermaid: Story = {
    args: {
        id: "test",
        tag: "TECH",
        markdown: mermaidMarkdown,
        onSave: async () => {},
    },
    play: async ({ canvasElement }) => {
        await waitFor(
            () => expect(canvasElement.querySelectorAll('.mermaid svg')).toHaveLength(1),
            { timeout: 10000 },
        );
        expect(canvasElement.querySelectorAll('pre > code.language-mermaid')).toHaveLength(1);
        expect(canvasElement.ownerDocument.body.textContent).not.toContain('Syntax error in text');
    },
};
