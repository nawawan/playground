import { useEffect, type RefObject } from "react";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import diff from "highlight.js/lib/languages/diff";
import dockerfile from "highlight.js/lib/languages/dockerfile";
import go from "highlight.js/lib/languages/go";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import python from "highlight.js/lib/languages/python";
import rust from "highlight.js/lib/languages/rust";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("css", css);
hljs.registerLanguage("diff", diff);
hljs.registerLanguage("dockerfile", dockerfile);
hljs.registerLanguage("go", go);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("python", python);
hljs.registerLanguage("rust", rust);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("yaml", yaml);

const LANGUAGE_CLASS = /(?:^|\s)language-(\S+)/;

/**
 * root 内の pulldown-cmark が出力したコードブロック (`<pre><code class="language-xxx">`) に highlight.js をかける。
 * - mermaid は useMermaid が textContent を読んで SVG に置き換えるので触らない。
 * - 未登録の言語・言語指定なしはハイライトせず、hljs の class だけ付けてスタイルを揃える。
 * - ハイライト済みのブロックに再度かけても結果は変わらない (textContent から作り直すため)。
 */
export const highlightCodeBlocks = (root: Element | DocumentFragment) => {
  for (const code of root.querySelectorAll<HTMLElement>("pre > code")) {
    const lang = code.className.match(LANGUAGE_CLASS)?.[1];
    if (lang === "mermaid") continue;

    if (lang && hljs.getLanguage(lang)) {
      code.innerHTML = hljs.highlight(code.textContent ?? "", { language: lang }).value;
    }
    code.classList.add("hljs");
  }
};

/**
 * container 内のコードブロックを highlight.js でハイライトする。
 * サーバーで描画された HTML (公開ページ) のように、ハイライト前の HTML を受け取る場合に使う。
 */
export const useHighlight = (containerRef: RefObject<HTMLElement | null>, html: string) => {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    highlightCodeBlocks(container);
  }, [containerRef, html]);
};
