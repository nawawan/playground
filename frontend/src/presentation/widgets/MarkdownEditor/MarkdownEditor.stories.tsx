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

const gfmMarkdown = `# GFM

\`\`\`rust
fn main() {}
\`\`\`

\`\`\`
plain
\`\`\`

| a | b |
|:---|---:|
| 1 | 2 |

- [x] done
- [ ] todo

~~gone~~ text[^1]

[^1]: note

\`\`\`speech nawa
こんにちは
\`\`\`
`;

export const Gfm: Story = {
    args: {
        id: "test",
        tag: "TECH",
        markdown: gfmMarkdown,
        onSave: async () => {},
    },
    play: async ({ canvasElement }) => {
        const rust = canvasElement.querySelector('pre > code.language-rust');
        expect(rust).toHaveClass('hljs');
        expect(rust?.querySelector('span.hljs-keyword')).toHaveTextContent('fn');
        expect(canvasElement.querySelectorAll('pre > code.hljs')).toHaveLength(2);
        expect(canvasElement.querySelector('table td')).toHaveTextContent('1');
        // 列揃え (|:---|---:|) は sanitize 後も残る
        expect(canvasElement.querySelector('table th:nth-child(2)')).toHaveStyle({ textAlign: 'right' });
        expect(canvasElement.querySelectorAll('input[type="checkbox"]')).toHaveLength(2);
        expect(canvasElement.querySelector('input[type="checkbox"][checked]')).not.toBeNull();
        expect(canvasElement.querySelector('del')).toHaveTextContent('gone');
        expect(canvasElement.querySelector('.footnote-definition')).toHaveTextContent('note');
        // speech 吹き出しは backend と同じ HTML になり、レイアウト用の style が sanitize 後も残る
        const speech = canvasElement.querySelector<HTMLElement>('.speech');
        expect(speech).toHaveStyle({ display: 'flex' });
        expect(speech?.querySelector('img')).toHaveAttribute('src', 'https://image.nawawan.com/characters/nawa.png');
        expect(speech?.querySelector('img')).toHaveStyle({ width: '64px' });
        expect(speech?.querySelector('.speech-text')).toHaveTextContent('こんにちは');
    },
};
