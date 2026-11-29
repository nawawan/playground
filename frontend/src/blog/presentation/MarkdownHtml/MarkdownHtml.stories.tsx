import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";

import MarkdownHtml from "./MarkdownHtml";

const meta = {
  title: "MarkdownHtml",
  component: MarkdownHtml,
} satisfies Meta<typeof MarkdownHtml>;

export default meta;
type Story = StoryObj<typeof meta>;

const sampleHtmlBody = `
<h1>記事タイトル</h1>
<p>これはMarkdownから生成されたHTMLのサンプルです。</p>

<h2>見出し2</h2>
<p>段落テキストです。<a href="#">リンク</a>も含まれます。</p>

<h3>見出し3</h3>
<ul>
  <li>リスト項目 1</li>
  <li>リスト項目 2</li>
  <li>リスト項目 3</li>
</ul>

<ol>
  <li>番号付きリスト 1</li>
  <li>番号付きリスト 2</li>
</ol>

<blockquote>
  <p>これは引用ブロックです。</p>
</blockquote>

<p>インラインコード: <code>const x = 1;</code></p>

<pre><code>// コードブロック
function hello(name: string): string {
  return \`Hello, \${name}!\`;
}
</code></pre>

<table>
  <thead>
    <tr><th>列1</th><th>列2</th></tr>
  </thead>
  <tbody>
    <tr><td>セル1</td><td>セル2</td></tr>
    <tr><td>セル3</td><td>セル4</td></tr>
  </tbody>
</table>

<hr />
<p>最後の段落です。</p>
`;

export const Default: Story = {
  args: {
    htmlBody: sampleHtmlBody,
  },
};

// バックエンド (pulldown-cmark) は ```mermaid を <pre><code class="language-mermaid"> として出力する。
const mermaidHtmlBody = `
<h2>Mermaid</h2>
<p>フローチャート:</p>
<pre><code class="language-mermaid">flowchart LR
  A[記事を書く] --&gt; B{公開する?}
  B -- Yes --&gt; C[ブログに表示]
  B -- No --&gt; D[下書き保存]
</code></pre>
<p>シーケンス図:</p>
<pre><code class="language-mermaid">sequenceDiagram
  participant U as User
  participant F as Frontend
  participant B as Backend
  U-&gt;&gt;F: 記事を開く
  F-&gt;&gt;B: GET /blogs/:id
  B--&gt;&gt;F: content_html
  F--&gt;&gt;U: 図を描画
</code></pre>
<p>構文エラーの図はコードブロックのまま残る:</p>
<pre><code class="language-mermaid">this is not mermaid
</code></pre>
<pre><code class="language-rust">fn main() {}
</code></pre>
`;

export const Mermaid: Story = {
  args: {
    htmlBody: mermaidHtmlBody,
  },
  play: async ({ canvasElement }) => {
    await waitFor(
      () => expect(canvasElement.querySelectorAll(".mermaid svg")).toHaveLength(2),
      { timeout: 10000 },
    );
    // 不正な図と mermaid 以外のコードブロックはそのまま
    expect(canvasElement.querySelectorAll("pre > code.language-mermaid")).toHaveLength(1);
    expect(canvasElement.querySelector("pre > code.language-rust")).not.toBeNull();
    expect(canvasElement.textContent).toContain("記事を書く");
    // mermaid 以外のコードブロックは highlight.js でハイライトされる
    const rust = canvasElement.querySelector("pre > code.language-rust");
    expect(rust).toHaveClass("hljs");
    expect(rust?.querySelector("span.hljs-keyword")).toHaveTextContent("fn");
    expect(canvasElement.querySelector("pre > code.language-mermaid")).not.toHaveClass("hljs");
    // 構文エラー時に mermaid のエラー表示 SVG がページに残らない
    expect(canvasElement.ownerDocument.body.textContent).not.toContain("Syntax error in text");
  },
};
